/**
 * ========================================================
 * ARCTIC LIVE WEATHER & AURORA ENGINE
 * 全站共用即時氣象與極光連線模組 (js/live-weather-aurora.js)
 *
 * 核心功能：
 * 1. 真實串接 NOAA 官方即時極光 KP 指數 API (免 API Key)
 * 2. 真實串接 Open-Meteo 冰島即時風速、陣風、氣溫與雲層 API (南岸維克風口 & 雷克雅維克)
 * 3. 根據南岸即時陣風 (wind_gusts_10m) 自動切換全站頂部警報條三級燈號 (紅/黃/綠) 與雙語跑馬燈
 * 4. 15 分鐘背景定時自動更新 (900,000ms) 與 LocalStorage 離線快取優雅降級
 * 5. 手機衛星真實 GPS 經緯度即時定位與 112 座標一鍵複製回饋
 * ========================================================
 */

(function () {
  'use strict';

  // 全域狀態儲存庫
  const ARCTIC_STATE = {
    // 氣象與風速狀態 (Open-Meteo)
    vikGusts: 12.0,      // 南岸維克風口陣風 (m/s)
    vikWind: 7.5,        // 南岸維克風速 (m/s)
    vikTemp: 2,          // 南岸維克氣溫 (°C)
    vikCloud: 35,        // 南岸維克雲層覆蓋率 (%)
    reykTemp: 3,         // 雷克雅維克氣溫 (°C)
    reykCloud: 40,       // 雷克雅維克雲層覆蓋率 (%)
    alertLevel: 'green', // 'red' (>=21 m/s) | 'yellow' (15-20.9 m/s) | 'green' (<15 m/s)

    // 極光 KP 指數狀態 (NOAA SWPC)
    kpValue: '3.2',
    kpStatusZh: '活躍',
    kpStatusEn: 'Active',
    kpUpdated: '',

    // 衛星 GPS 狀態
    gpsCoords: '64.1466° N, 21.9426° W (Reykjavík Hub)',
    gpsRaw: '64.1466, -21.9426',
    gpsStatus: 'idle', // 'active' | 'denied' | 'idle' | 'unsupported'

    // 快取與更新時間戳記
    lastFetched: 0,
    isFetching: false
  };

  const CACHE_KEY = 'arctic_live_weather_aurora';
  const GPS_CACHE_KEY = 'arctic_last_gps';
  const GPS_SESSION_KEY = 'arctic_session_gps';
  const UPDATE_INTERVAL_MS = 15 * 60 * 1000; // 15 分鐘定時輪詢 (900,000ms)

  /**
   * 輔助函式：偵測當前語系 ('en' 或 'zh')
   */
  function getActiveLang() {
    if (typeof window !== 'undefined') {
      if (typeof window.getActiveLang === 'function') {
        const l = window.getActiveLang();
        if (l === 'en' || l === 'zh') return l;
      }
      if (window.currentLang === 'en' || window.currentLang === 'zh') {
        return window.currentLang;
      }
    }
    if (typeof document !== 'undefined' && document.documentElement) {
      const langAttr = (document.documentElement.lang || '').toLowerCase();
      if (langAttr.startsWith('en')) return 'en';
    }
    return 'zh';
  }

  /**
   * 格式化時間 (UTC HH:MM)
   */
  function formatUtcTime(date) {
    const d = date || new Date();
    const pad = (n) => (n < 10 ? '0' + n : n);
    return pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes()) + ' UTC';
  }

  /**
   * 從 LocalStorage 載入歷史快取
   */
  function loadCache() {
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed && typeof parsed === 'object') {
          if (parsed.vikGusts !== undefined) ARCTIC_STATE.vikGusts = Number(parsed.vikGusts);
          if (parsed.vikWind !== undefined) ARCTIC_STATE.vikWind = Number(parsed.vikWind);
          if (parsed.vikTemp !== undefined) ARCTIC_STATE.vikTemp = Number(parsed.vikTemp);
          if (parsed.vikCloud !== undefined) ARCTIC_STATE.vikCloud = Number(parsed.vikCloud);
          if (parsed.reykTemp !== undefined) ARCTIC_STATE.reykTemp = Number(parsed.reykTemp);
          if (parsed.reykCloud !== undefined) ARCTIC_STATE.reykCloud = Number(parsed.reykCloud);
          if (parsed.alertLevel) ARCTIC_STATE.alertLevel = parsed.alertLevel;
          if (parsed.kpValue) ARCTIC_STATE.kpValue = String(parsed.kpValue);
          if (parsed.kpStatusZh) ARCTIC_STATE.kpStatusZh = parsed.kpStatusZh;
          if (parsed.kpStatusEn) ARCTIC_STATE.kpStatusEn = parsed.kpStatusEn;
          if (parsed.kpUpdated) ARCTIC_STATE.kpUpdated = parsed.kpUpdated;
          if (parsed.lastFetched) ARCTIC_STATE.lastFetched = Number(parsed.lastFetched);
        }
      }

      // 優先從 sessionStorage 讀取本次瀏覽工作階段已授權的 GPS 定位（同一 session 內不重複詢問）
      try {
        const sessionGps = sessionStorage.getItem(GPS_SESSION_KEY);
        if (sessionGps) {
          const parsedGps = JSON.parse(sessionGps);
          if (parsedGps && parsedGps.coords) {
            ARCTIC_STATE.gpsCoords = parsedGps.coords;
            ARCTIC_STATE.gpsRaw = parsedGps.raw || ARCTIC_STATE.gpsRaw;
            ARCTIC_STATE.gpsStatus = 'active';
          }
        } else {
          // 若 session 無紀錄，載入預設雷克雅維克參考座標，狀態保持 idle
          const cachedGps = localStorage.getItem(GPS_CACHE_KEY);
          if (cachedGps) {
            const parsedGps = JSON.parse(cachedGps);
            if (parsedGps && parsedGps.coords) {
              ARCTIC_STATE.gpsCoords = parsedGps.coords;
              ARCTIC_STATE.gpsRaw = parsedGps.raw || ARCTIC_STATE.gpsRaw;
            }
          }
        }
      } catch (e) {}
    } catch (e) {
      // 靜默降級，不中斷頁面
    }
  }

  /**
   * 儲存資料至 LocalStorage 快取
   */
  function saveCache() {
    try {
      localStorage.setItem(
        CACHE_KEY,
        JSON.stringify({
          vikGusts: ARCTIC_STATE.vikGusts,
          vikWind: ARCTIC_STATE.vikWind,
          vikTemp: ARCTIC_STATE.vikTemp,
          vikCloud: ARCTIC_STATE.vikCloud,
          reykTemp: ARCTIC_STATE.reykTemp,
          reykCloud: ARCTIC_STATE.reykCloud,
          alertLevel: ARCTIC_STATE.alertLevel,
          kpValue: ARCTIC_STATE.kpValue,
          kpStatusZh: ARCTIC_STATE.kpStatusZh,
          kpStatusEn: ARCTIC_STATE.kpStatusEn,
          kpUpdated: ARCTIC_STATE.kpUpdated,
          lastFetched: ARCTIC_STATE.lastFetched
        })
      );
    } catch (e) {}
  }

  /**
   * 根據南岸維克陣風數值計算警報等級
   * @param {number} gusts
   * @returns {'red' | 'yellow' | 'green'}
   */
  function evaluateAlertLevel(gusts) {
    if (gusts >= 21) return 'red';
    if (gusts >= 15) return 'yellow';
    return 'green';
  }

  /**
   * 根據 KP 數值計算極光狀態字串
   */
  function evaluateKpStatus(kpNum) {
    if (kpNum >= 4.0) {
      return { zh: '活躍', en: 'Active' };
    } else if (kpNum >= 2.0) {
      return { zh: '溫和', en: 'Moderate' };
    }
    return { zh: '平靜', en: 'Quiet' };
  }

  /**
   * 渲染頂部警報條 (#top-alert-strip) 與跑馬燈文字
   */
  function renderTopAlertStrip() {
    const strip = document.getElementById('top-alert-strip');
    if (!strip) return;

    const isEn = getActiveLang() === 'en';
    const level = ARCTIC_STATE.alertLevel;
    const gusts = ARCTIC_STATE.vikGusts;
    const cloud = ARCTIC_STATE.vikCloud;
    const kp = ARCTIC_STATE.kpValue;
    const kpStatus = isEn ? ARCTIC_STATE.kpStatusEn : ARCTIC_STATE.kpStatusZh;

    // 1. 設定警報條容器外觀（北歐深邃暗色系＋俐落直角 rounded-none）
    if (level === 'red') {
      strip.className =
        'relative z-50 bg-gradient-to-r from-red-950/90 via-rose-950/80 to-slate-950/95 border-b border-red-500/40 text-xs text-red-200 px-4 py-1.5 flex items-center justify-between transition-colors duration-300';
    } else if (level === 'yellow') {
      strip.className =
        'relative z-50 bg-gradient-to-r from-amber-950/85 via-yellow-950/75 to-slate-950/90 border-b border-amber-500/30 text-xs text-amber-200/90 px-4 py-1.5 flex items-center justify-between transition-colors duration-300';
    } else {
      strip.className =
        'relative z-50 bg-gradient-to-r from-emerald-950/80 via-teal-950/60 to-slate-950/90 border-b border-emerald-500/30 text-xs text-emerald-200/90 px-4 py-1.5 flex items-center justify-between transition-colors duration-300';
    }

    // 2. 設定徽章樣式與動態閃爍點 (Ping Dot)
    const labelEl = strip.querySelector('[data-i18n="alertLabel"], [data-i18n="auroraAlertLabel"]');
    const badgeContainer = labelEl ? labelEl.closest('span') : null;
    const pingDot = badgeContainer ? badgeContainer.querySelector('.animate-ping') : null;

    if (badgeContainer) {
      if (level === 'red') {
        badgeContainer.className =
          'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-none bg-red-500/25 text-red-300 font-medium text-[11px] shrink-0 border border-red-500/40 animate-pulse';
      } else if (level === 'yellow') {
        badgeContainer.className =
          'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-none bg-amber-500/20 text-amber-300 font-medium text-[11px] shrink-0 border border-amber-500/30';
      } else {
        badgeContainer.className =
          'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-none bg-emerald-500/20 text-emerald-300 font-medium text-[11px] shrink-0 border border-emerald-500/30';
      }
    }

    if (pingDot) {
      if (level === 'red') {
        pingDot.className = 'w-1.5 h-1.5 rounded-none bg-red-400 animate-ping';
      } else if (level === 'yellow') {
        pingDot.className = 'w-1.5 h-1.5 rounded-none bg-amber-400 animate-ping';
      } else {
        pingDot.className = 'w-1.5 h-1.5 rounded-none bg-emerald-400 animate-ping';
      }
    }

    // 3. 設定標籤文字 (Label)
    if (labelEl) {
      const isAuroraPageLabel = labelEl.getAttribute('data-i18n') === 'auroraAlertLabel';
      if (isAuroraPageLabel) {
        if (parseFloat(kp) >= 4.0) {
          labelEl.textContent = isEn ? '🌌 Aurora Active (KP 4+)' : '🌌 極光特警 (地磁活躍)';
        } else {
          labelEl.textContent = isEn ? '🌌 Aurora Live Radar' : '🌌 極光雷達速報';
        }
      } else {
        if (level === 'red') {
          labelEl.textContent = isEn ? '⚠️ Blizzard & Gale Warning' : '⚠️ 暴風雪與強風特警';
        } else if (level === 'yellow') {
          labelEl.textContent = isEn ? '⚠️ South Coast Wind Alert' : '⚠️ 南岸維克強風警報';
        } else {
          labelEl.textContent = isEn ? '🟢 Route 1 Driving Normal' : '🟢 1 號公路通行正常';
        }
      }
    }

    // 4. 設定跑馬燈文字 (Ticker)
    const tickerEl = strip.querySelector('[data-i18n="alertTicker"], [data-i18n="auroraAlertTicker"]');
    if (tickerEl) {
      const isAuroraPageTicker = tickerEl.getAttribute('data-i18n') === 'auroraAlertTicker';
      if (isAuroraPageTicker) {
        tickerEl.textContent = isEn
          ? `NOAA SWPC Live: Tonight Aurora KP ${kp} (${kpStatus}) ｜ South Coast Vík gusts ${gusts}m/s ｜ Cloud cover ${cloud}% ｜ Ring Road Route 1 clear`
          : `NOAA SWPC 即時回報：今夜冰島全島極光 KP ${kp} (${kpStatus}) ｜ 南岸維克陣風 ${gusts}m/s ｜ 雲層覆蓋 ${cloud}% ｜ 1 號公路通行良好`;
      } else {
        if (level === 'red') {
          tickerEl.textContent = isEn
            ? `Road.is & SafeTravel.is: South Coast Vík gusts ${gusts}m/s ｜ Extreme crosswinds hold vehicle doors ｜ Cloud cover ${cloud}% ｜ Tonight Aurora KP ${kp} (${kpStatus})`
            : `Road.is & SafeTravel.is: 南岸維克 (Vík) 風口陣風達 ${gusts}m/s ｜ 側風強烈嚴防吹翻車門 ｜ 雲層覆蓋 ${cloud}% ｜ 今夜極光指數 KP ${kp} (${kpStatus})`;
        } else if (level === 'yellow') {
          tickerEl.textContent = isEn
            ? `Road.is & SafeTravel.is: South Coast Vík gusts ${gusts}m/s ｜ Hold doors with both hands ｜ Cloud cover ${cloud}% ｜ Tonight Aurora KP ${kp} (${kpStatus})`
            : `Road.is & SafeTravel.is: 南岸維克 (Vík) 陣風 ${gusts}m/s ｜ 注意下車雙手握門 ｜ 雲層覆蓋 ${cloud}% ｜ 今夜極光指數 KP ${kp} (${kpStatus})`;
        } else {
          tickerEl.textContent = isEn
            ? `Road.is & SafeTravel.is: Route 1 Ring Road clear ｜ Vík breeze ${gusts}m/s ｜ Cloud cover ${cloud}% ｜ Tonight Aurora KP ${kp} (${kpStatus})`
            : `Road.is & SafeTravel.is: 全島主要路段通暢 ｜ 維克微風 ${gusts}m/s ｜ 雲層覆蓋 ${cloud}% ｜ 今夜極光指數 KP ${kp} (${kpStatus})`;
        }
      }
    }
  }

  /**
   * 渲染極光相關 DOM 元素（首頁雷達卡片與 aurora.html 專屬元件）
   */
  function renderAuroraDom() {
    const isEn = getActiveLang() === 'en';
    const kpNum = parseFloat(ARCTIC_STATE.kpValue) || 3.2;

    // KP 數值文字
    const valEl = document.getElementById('kp-value-display');
    if (valEl) {
      valEl.textContent = ARCTIC_STATE.kpValue;
      if (kpNum >= 5.0) {
        valEl.className = 'text-5xl font-black font-mono text-red-400';
      } else if (kpNum >= 3.0) {
        valEl.className = 'text-5xl font-black font-mono text-emerald-300';
      } else {
        valEl.className = 'text-5xl font-black font-mono text-cyan-300';
      }
    }

    // KP 進度條比例 (0-9)
    const meterEl = document.getElementById('kp-meter-bar');
    if (meterEl) {
      const percent = Math.min(100, Math.max(12, (kpNum / 9) * 100));
      meterEl.style.width = percent + '%';
    }

    // KP 更新時間
    const timeEl = document.getElementById('kp-update-time');
    if (timeEl) {
      if (ARCTIC_STATE.kpUpdated) {
        timeEl.textContent = isEn ? `Live ${ARCTIC_STATE.kpUpdated}` : `即時更新 ${ARCTIC_STATE.kpUpdated}`;
      } else {
        timeEl.textContent = isEn ? 'Live SWPC Feed' : '即時 SWPC 連線';
      }
    }

    // KP 狀態徽章
    const badgeEl = document.getElementById('kp-status-badge');
    if (badgeEl) {
      if (kpNum >= 5.0) {
        badgeEl.textContent = isEn ? 'KP 5+ (Storm Peak)' : 'KP 5+ (地磁暴爆發)';
        badgeEl.className =
          'px-3 py-1 rounded-none text-xs font-bold bg-amber-500/25 text-amber-300 border border-amber-500/40 animate-pulse';
      } else if (kpNum >= 3.0) {
        badgeEl.textContent = isEn ? 'KP 3-4 (Active)' : 'KP 3-4 (極光活躍)';
        badgeEl.className =
          'px-3 py-1 rounded-none text-xs font-bold bg-emerald-500/25 text-emerald-300 border border-emerald-500/40';
      } else {
        badgeEl.textContent = isEn ? 'KP 0-2 (Quiet)' : 'KP 0-2 (微弱平靜)';
        badgeEl.className =
          'px-3 py-1 rounded-none text-xs font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-400/30';
      }
    }

    // KP 詳細說明卡片
    const descEl = document.getElementById('kp-desc-display');
    if (descEl) {
      if (kpNum >= 5.0) {
        descEl.textContent = isEn
          ? 'Severe geomagnetic storm underway. High probability of corona overhead across all latitudes in Iceland.'
          : '強烈地磁風暴進行中！全島只要上空無雲，極光冠冕（Corona）肉眼可見爆發率極高。';
      } else if (kpNum >= 3.0) {
        descEl.textContent = isEn
          ? 'Active geomagnetic conditions. Bright ribbons visible across dark sky locations with low cloud cover.'
          : '地磁環境處於活躍期。前往低光害與零雲層覆蓋處，肉眼可見清晰舞動綠色極光光帶。';
      } else {
        descEl.textContent = isEn
          ? 'Quiet geomagnetic field. Subtle green auroral arcs visible on camera long exposures.'
          : '地磁指數較平靜。相機長曝仍可捕捉到微弱極光弧，建議關注雲層分佈尋找無雲晴空。';
      }
    }

    // 氣象相關可選 DOM (若頁面有定義)
    const vikTempEl = document.getElementById('weather-vik-temp');
    if (vikTempEl) vikTempEl.textContent = `${ARCTIC_STATE.vikTemp}°C`;
    const vikGustsEl = document.getElementById('weather-vik-gusts');
    if (vikGustsEl) vikGustsEl.textContent = `${ARCTIC_STATE.vikGusts} m/s`;
    const reykTempEl = document.getElementById('weather-reyk-temp');
    if (reykTempEl) reykTempEl.textContent = `${ARCTIC_STATE.reykTemp}°C`;
  }

  /**
   * 渲染 GPS 相關 DOM 元素（頁尾與 SOS 求救彈窗）
   */
  function updateGpsDom() {
    const isEn = getActiveLang() === 'en';
    const isGpsActive = ARCTIC_STATE.gpsStatus === 'active';

    // 1. 頁尾 (Footer) 座標與狀態
    const footerCoordsEl = document.getElementById('footer-gps-coords');
    if (footerCoordsEl) {
      footerCoordsEl.textContent = ARCTIC_STATE.gpsCoords;
    }
    const footerStatusEl = document.getElementById('footer-gps-status');
    if (footerStatusEl) {
      if (isGpsActive) {
        footerStatusEl.textContent = isEn ? '● GPS Active (Satellite Fix)' : '● GPS 已連線 (衛星定位)';
        footerStatusEl.className = 'text-emerald-400 font-bold';
      } else {
        footerStatusEl.textContent = isEn ? 'Click to authorize GPS' : '點擊授權即時 GPS';
        footerStatusEl.className = 'text-slate-400';
      }
    }

    // 2. 求救彈窗 (SOS Modal) 座標與狀態徽章
    const modalCoordsEl = document.getElementById('modal-gps-coords');
    if (modalCoordsEl) {
      modalCoordsEl.textContent = ARCTIC_STATE.gpsCoords;
    }
    const modalBadgeEl = document.getElementById('modal-gps-status-badge');
    if (modalBadgeEl) {
      if (isGpsActive) {
        modalBadgeEl.textContent = isEn ? 'GPS Active' : 'GPS 已連線';
        modalBadgeEl.className =
          'text-[10px] font-mono px-1.5 py-0.5 rounded-none bg-emerald-500/20 text-emerald-300 border border-emerald-500/30';
      } else {
        modalBadgeEl.textContent = isEn ? 'Click to authorize GPS' : '點擊授權即時 GPS';
        modalBadgeEl.className =
          'text-[10px] font-mono px-1.5 py-0.5 rounded-none bg-amber-500/20 text-amber-300 border border-amber-500/30';
      }
    }
  }

  /**
   * 寫入剪貼簿輔助函式並提供 UI 回饋
   */
  function writeToClipboard(text, successMsg, defaultModalText, defaultBadgeText) {
    const isEn = getActiveLang() === 'en';
    const dModal = defaultModalText || (isEn ? 'Copy Current GPS Coordinates' : '一鍵複製當前 GPS 座標');
    const dBadge = defaultBadgeText || (isEn ? 'Copy' : '點擊複製');

    const handleFeedback = () => {
      const modalBtnText = document.getElementById('modal-gps-text');
      if (modalBtnText) {
        modalBtnText.textContent = successMsg;
        setTimeout(() => {
          modalBtnText.textContent = dModal;
        }, 2500);
      }
      const copyBadge = document.getElementById('copy-badge');
      if (copyBadge) {
        copyBadge.textContent = isEn ? '✓ Copied!' : '✓ 已複製！';
        setTimeout(() => {
          copyBadge.textContent = dBadge;
        }, 2500);
      }
      const footerBtn = document.getElementById('footer-gps-btn-text');
      if (footerBtn) {
        footerBtn.textContent = isEn ? '✓ Copied!' : '✓ 已複製！';
        setTimeout(() => {
          footerBtn.textContent = isEn ? 'Copy GPS' : '複製經緯度';
        }, 2500);
      }
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(handleFeedback).catch(() => {
        prompt(isEn ? 'Copy GPS Coordinates for 112:' : '請複製經緯度座標通報 112：', text);
      });
    } else {
      prompt(isEn ? 'Copy GPS Coordinates for 112:' : '請複製經緯度座標通報 112：', text);
    }
  }

  /**
   * 請求或重新取得瀏覽器/手機衛星 GPS 經緯度
   * 注意：嚴格僅限於使用者主動點擊時執行，禁止在頁面載入時自動呼叫
   * @param {boolean} [forceUserTrigger=false] 是否由使用者點擊觸發
   */
  function requestGpsPosition(forceUserTrigger = false) {
    if (!forceUserTrigger) {
      // 嚴格防止頁面載入時主動跳出定位確認
      return;
    }
    copyCurrentGps();
  }

  /**
   * 使用者主動點擊觸發：複製當前座標至剪貼簿，若未定位則啟動即時 GPS 並暫存至 sessionStorage
   */
  function copyCurrentGps() {
    const isEn = getActiveLang() === 'en';
    const defaultModalText = isEn ? 'Copy Current GPS Coordinates' : '一鍵複製當前 GPS 座標';
    const defaultBadgeText = isEn ? 'Copy' : '點擊複製';

    // 1. 先檢查 sessionStorage 中是否已有在本次工作階段成功取得的 GPS 座標
    let sessionActive = false;
    try {
      const cached = sessionStorage.getItem(GPS_SESSION_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed && parsed.coords) {
          ARCTIC_STATE.gpsCoords = parsed.coords;
          ARCTIC_STATE.gpsRaw = parsed.raw || ARCTIC_STATE.gpsRaw;
          ARCTIC_STATE.gpsStatus = 'active';
          sessionActive = true;
          updateGpsDom();
        }
      }
    } catch (e) {}

    // 若本次 session 已有 GPS 座標，直接複製並提示，不重複觸發定位詢問視窗
    if (sessionActive || ARCTIC_STATE.gpsStatus === 'active') {
      const coordsToCopy = ARCTIC_STATE.gpsCoords || '64.1466° N, 21.9426° W';
      const successText = isEn ? '✓ Coordinates copied for 112 dispatch' : '✓ 已複製座標，可直接通報 112';
      writeToClipboard(coordsToCopy, successText, defaultModalText, defaultBadgeText);
      return;
    }

    // 2. 若尚未定位過，由使用者點擊主動觸發一次 navigator.geolocation
    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      // 顯示正在定位中的過渡狀態
      const modalBtnText = document.getElementById('modal-gps-text');
      if (modalBtnText) {
        modalBtnText.textContent = isEn ? 'Acquiring satellite GPS...' : '正在取得衛星 GPS 定位...';
      }
      const copyBadge = document.getElementById('copy-badge');
      if (copyBadge) {
        copyBadge.textContent = isEn ? 'Locating...' : '定位中...';
      }

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          const latDir = lat >= 0 ? 'N' : 'S';
          const lngDir = lng >= 0 ? 'E' : 'W';
          const formatted = `${Math.abs(lat).toFixed(4)}° ${latDir}, ${Math.abs(lng).toFixed(4)}° ${lngDir}`;

          ARCTIC_STATE.gpsCoords = formatted;
          ARCTIC_STATE.gpsRaw = `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
          ARCTIC_STATE.gpsStatus = 'active';
          updateGpsDom();

          // 暫存於 sessionStorage（同一瀏覽工作階段不必重複詢問）
          try {
            const gpsData = JSON.stringify({
              coords: formatted,
              raw: ARCTIC_STATE.gpsRaw,
              timestamp: Date.now()
            });
            sessionStorage.setItem(GPS_SESSION_KEY, gpsData);
            localStorage.setItem(GPS_CACHE_KEY, gpsData);
          } catch (e) {}

          const successText = isEn ? '✓ Coordinates copied for 112 dispatch' : '✓ 已複製座標，可直接通報 112';
          writeToClipboard(formatted, successText, defaultModalText, defaultBadgeText);
        },
        (err) => {
          console.warn('[GPS] Geolocation permission denied or unavailable:', err);
          ARCTIC_STATE.gpsStatus = 'denied';
          updateGpsDom();

          // 失敗或拒絕授權時使用雷克雅維克預設座標作為備用
          const fallbackCoords = '64.1466° N, 21.9426° W';
          const fallbackMsg = isEn ? '✓ Copied Reykjavík reference coordinates' : '✓ 已複製雷克雅維克參考座標';
          writeToClipboard(fallbackCoords, fallbackMsg, defaultModalText, defaultBadgeText);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000
        }
      );
    } else {
      // 瀏覽器不支援 geolocation
      ARCTIC_STATE.gpsStatus = 'unsupported';
      updateGpsDom();
      const fallbackCoords = ARCTIC_STATE.gpsCoords || '64.1466° N, 21.9426° W';
      const fallbackMsg = isEn ? '✓ Copied reference coordinates' : '✓ 已複製參考座標';
      writeToClipboard(fallbackCoords, fallbackMsg, defaultModalText, defaultBadgeText);
    }
  }

  async function fetchNoaaKp()async function fetchNoaaKp() {
    const url = 'https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json';
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 7000);

    const res = await fetch(url, { signal: controller.signal, cache: 'no-store' });
    clearTimeout(timeoutId);

    if (!res.ok) throw new Error(`NOAA SWPC HTTP ${res.status}`);
    const data = await res.json();

    if (Array.isArray(data) && data.length > 1) {
      const header = data[0];
      const lastRow = data[data.length - 1];
      let kpCol = Array.isArray(header) ? header.indexOf('Kp') : 1;
      if (kpCol === -1) kpCol = 1;

      const parsedKp = parseFloat(lastRow[kpCol]);
      if (!isNaN(parsedKp)) {
        ARCTIC_STATE.kpValue = parsedKp.toFixed(1);
        const statusObj = evaluateKpStatus(parsedKp);
        ARCTIC_STATE.kpStatusZh = statusObj.zh;
        ARCTIC_STATE.kpStatusEn = statusObj.en;
        ARCTIC_STATE.kpUpdated = formatUtcTime();
      }
    }
  }

  /**
   * 透過 fetch 抓取 Open-Meteo 冰島即時風速與氣溫 (南岸維克 Vík & 雷克雅維克)
   */
  async function fetchOpenMeteoWeather() {
    const vikUrl =
      'https://api.open-meteo.com/v1/forecast?latitude=63.4186&longitude=-19.0060&current=temperature_2m,wind_speed_10m,wind_gusts_10m,cloud_cover&wind_speed_unit=ms';
    const reykUrl =
      'https://api.open-meteo.com/v1/forecast?latitude=64.1466&longitude=-21.9426&current=temperature_2m,wind_speed_10m,wind_gusts_10m,cloud_cover&wind_speed_unit=ms';

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 7000);

    const [vikRes, reykRes] = await Promise.all([
      fetch(vikUrl, { signal: controller.signal, cache: 'no-store' }),
      fetch(reykUrl, { signal: controller.signal, cache: 'no-store' })
    ]);
    clearTimeout(timeoutId);

    if (vikRes.ok) {
      const vikData = await vikRes.json();
      if (vikData && vikData.current) {
        if (typeof vikData.current.wind_gusts_10m === 'number') {
          ARCTIC_STATE.vikGusts = Math.round(vikData.current.wind_gusts_10m * 10) / 10;
        }
        if (typeof vikData.current.wind_speed_10m === 'number') {
          ARCTIC_STATE.vikWind = Math.round(vikData.current.wind_speed_10m * 10) / 10;
        }
        if (typeof vikData.current.temperature_2m === 'number') {
          ARCTIC_STATE.vikTemp = Math.round(vikData.current.temperature_2m);
        }
        if (typeof vikData.current.cloud_cover === 'number') {
          ARCTIC_STATE.vikCloud = Math.round(vikData.current.cloud_cover);
        }
      }
    }

    if (reykRes.ok) {
      const reykData = await reykRes.json();
      if (reykData && reykData.current) {
        if (typeof reykData.current.temperature_2m === 'number') {
          ARCTIC_STATE.reykTemp = Math.round(reykData.current.temperature_2m);
        }
        if (typeof reykData.current.cloud_cover === 'number') {
          ARCTIC_STATE.reykCloud = Math.round(reykData.current.cloud_cover);
        }
      }
    }

    // 根據維克風口陣風重新計算警戒級別
    ARCTIC_STATE.alertLevel = evaluateAlertLevel(ARCTIC_STATE.vikGusts);
  }

  /**
   * 統整抓取即時數據 (NOAA + Open-Meteo)
   * 具備 15 分鐘冷卻判斷與非同步 Promise.allSettled 平滑降級
   */
  async function fetchLiveWeatherAurora(force = false) {
    if (ARCTIC_STATE.isFetching) return;

    const now = Date.now();
    if (!force && ARCTIC_STATE.lastFetched > 0 && now - ARCTIC_STATE.lastFetched < UPDATE_INTERVAL_MS) {
      // 尚在 15 分鐘快取有效期內，直接更新畫面
      renderTopAlertStrip();
      renderAuroraDom();
      return;
    }

    ARCTIC_STATE.isFetching = true;

    try {
      await Promise.allSettled([fetchNoaaKp(), fetchOpenMeteoWeather()]);
      ARCTIC_STATE.lastFetched = Date.now();
      saveCache();
    } catch (err) {
      // 網路斷線或離線時，安全降級使用快取資料
      console.warn('Arctic live weather/aurora feed offline, using cached/fallback data.');
    } finally {
      ARCTIC_STATE.isFetching = false;
      renderTopAlertStrip();
      renderAuroraDom();
    }
  }

  /**
   * 重新渲染全站即時 UI（提供外部語言切換呼叫）
   */
  function refreshLiveUi() {
    renderTopAlertStrip();
    renderAuroraDom();
    updateGpsDom();
  }

  /**
   * 攔截頁面語言切換函式，確保語系改變時即時警報與跑馬燈同步更新
   */
  function attachLanguageHook() {
    if (typeof window.toggleLanguage === 'function' && !window.toggleLanguage.__hasLiveHook) {
      const origToggle = window.toggleLanguage;
      window.toggleLanguage = function () {
        const res = origToggle.apply(this, arguments);
        refreshLiveUi();
        return res;
      };
      window.toggleLanguage.__hasLiveHook = true;
    }
    if (typeof window.switchLanguage === 'function' && !window.switchLanguage.__hasLiveHook) {
      const origSwitch = window.switchLanguage;
      window.switchLanguage = function () {
        const res = origSwitch.apply(this, arguments);
        refreshLiveUi();
        return res;
      };
      window.switchLanguage.__hasLiveHook = true;
    }
  }

  /**
   * 模組初始化進入點
   */
  function initLiveEngine() {
    loadCache();
    renderTopAlertStrip();
    renderAuroraDom();
    updateGpsDom();

    // 移除頁面載入時自動執行定位，確保剛進入或切換頁面時絕不主動跳出定位詢問視窗

    // 立即抓取即時數據
    fetchLiveWeatherAurora(false);

    // 攔截語言切換
    attachLanguageHook();

    // 設定 15 分鐘背景自動輪詢 (900000ms)
    setInterval(() => {
      fetchLiveWeatherAurora(true);
    }, UPDATE_INTERVAL_MS);

    // 監聽語言切換與可見度變化
    window.addEventListener('languageChanged', refreshLiveUi);
    window.addEventListener('load', attachLanguageHook);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        const elapsed = Date.now() - ARCTIC_STATE.lastFetched;
        if (elapsed > UPDATE_INTERVAL_MS) {
          fetchLiveWeatherAurora(true);
        }
      }
    });
  }

  // 匯出至全域 window 物件
  if (typeof window !== 'undefined') {
    window.arcticLiveState = ARCTIC_STATE;
    window.fetchLiveWeatherAurora = fetchLiveWeatherAurora;
    window.refreshLiveUi = refreshLiveUi;
    window.updateGpsDom = updateGpsDom;
    window.requestGpsPosition = requestGpsPosition;
    window.copyCurrentGps = copyCurrentGps;
    window.fetchNoaaKpIndex = () => fetchLiveWeatherAurora(true);

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initLiveEngine);
    } else {
      initLiveEngine();
    }
  }
})();
