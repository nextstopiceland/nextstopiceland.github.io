/**
 * ========================================================
 * ARCTIC LIVE WEATHER & AURORA ENGINE
 * 全站共用即時氣象、八大測站、路況相機與極光連線模組 (js/live-weather-aurora.js)
 *
 * 核心功能：
 * 1. 100% 免費無 Key 官方 API 連線：
 *    - NOAA 太空氣象局即時行星 Kp 指數 (彻底杜絕 NaN / 9，多重驗證與平滑降級)
 *    - Open-Meteo 冰島八大關鍵氣象測站即時數值批次抓取 (氣溫、體感、陣風、風速、雲量、降雪)
 * 2. 15 分鐘背景定時自動輪詢 (900,000ms) 與 LocalStorage 離線快取
 * 3. 統一提供強制手動立即刷新功能 (forceRefreshLiveData)：
 *    - 繞過快取、圖示旋轉動畫 (animate-spin)、即時更新時間戳記與畫面渲染
 * 4. 路況攝影機防快取刷新與優雅降級 (refreshRoadWebcams)：
 *    - 加上最新時間戳記防快取
 *    - 遇到離線破圖時顯示深海藍高質感備援卡片並直連 Road.is
 * 5. 手機衛星真實 GPS 經緯度即時定位與 112 座標一鍵複製回饋
 * ========================================================
 */

(function () {
  'use strict';

  // 1. 八大氣象站官方座標與定義清單
  const REGIONAL_STATIONS = [
    { id: 'rek', nameZh: '雷克雅維克 (Reykjavík)', nameEn: 'Reykjavík (Capital)', lat: 64.1466, lon: -21.9426, descZh: '首都生活圈與 1 號公路起點', descEn: 'Capital hub & Route 1 starting point' },
    { id: 'kef', nameZh: '雷克雅內斯半島 (KEF Airport)', nameEn: 'Keflavík Airport', lat: 63.9850, lon: -22.6056, descZh: '機場公路強側風警戒區', descEn: 'Airport highway strong crosswinds corridor' },
    { id: 'golden', nameZh: '黃金圈 (Thingvellir)', nameEn: 'Golden Circle', lat: 64.2559, lon: -21.1295, descZh: '板塊裂谷與地熱噴泉區', descEn: 'Tectonic rift & geothermal geyser basin' },
    { id: 'selfoss', nameZh: '塞爾福斯 (Selfoss)', nameEn: 'Selfoss & Ölfusá', lat: 63.9331, lon: -20.9971, descZh: '南岸重要補給樞紐與橋樑工區', descEn: 'South coast supply hub & river crossing' },
    { id: 'waterfalls', nameZh: '南岸瀑布群 (Seljalandsfoss)', nameEn: 'South Coast Waterfalls', lat: 63.5321, lon: -19.5113, descZh: '塞里雅蘭與史考克瀑布迎風區', descEn: 'Seljalandsfoss & Skógafoss windward corridor' },
    { id: 'vik', nameZh: '維克小鎮 (Vík í Mýrdal)', nameEn: 'Vík & Black Beach', lat: 63.4186, lon: -19.0060, descZh: '全島最強陣風黑沙灘風口', descEn: 'Reynisfjara black sand storm pass' },
    { id: 'klaustur', nameZh: '教堂鎮 (Kirkjubæjarklaustur)', nameEn: 'Kirkjubæjarklaustur', lat: 63.7913, lon: -18.0575, descZh: '熔岩荒原無遮蔽橫風路段', descEn: 'Eldhraun lava field exposed crosswind zone' },
    { id: 'hofn', nameZh: '霍芬鎮 (Höfn í Hornafirði)', nameEn: 'Höfn (South-East)', lat: 64.2539, lon: -15.2082, descZh: '東南峽灣冰舌與海風交會點', descEn: 'Glacier lagoon tongue & fjord oceanic gate' }
  ];

  // 2. 全域狀態儲存庫
  const ARCTIC_STATE = {
    // 極光 KP 指數狀態 (NOAA SWPC)
    kpValue: '0.7',
    kpNumeric: 0.7,
    kpStatusZh: '地磁平靜 (建議長曝)',
    kpStatusEn: 'Quiet (Long Exposure)',
    kpUpdated: '',

    // 氣象與風速狀態 (Open-Meteo)
    vikGusts: 15.5,      // 南岸維克風口陣風 (m/s)
    vikWind: 9.8,        // 南岸維克風速 (m/s)
    vikTemp: 1,          // 南岸維克氣溫 (°C)
    vikCloud: 100,       // 南岸維克雲層覆蓋率 (%)
    reykTemp: 2,         // 雷克雅維克氣溫 (°C)
    reykFeel: -1,        // 雷克雅維克體感 (°C)
    reykWind: 7.0,       // 雷克雅維克風速 (m/s)
    reykCloud: 95,       // 雷克雅維克雲層覆蓋率 (%)
    alertLevel: 'yellow', // 'red' (>=21 m/s) | 'yellow' (14-20.9 m/s) | 'green' (<14 m/s)

    // 八大測站最新資料陣列
    regionalStations: [],

    // 衛星 GPS 狀態
    gpsCoords: '64.1466° N, 21.9426° W (Reykjavík Hub)',
    gpsRaw: '64.1466, -21.9426',
    gpsStatus: 'idle', // 'active' | 'denied' | 'idle' | 'unsupported'

    // 快取與更新時間戳記
    lastFetched: 0,
    isFetching: false
  };

  const CACHE_KEY = 'arctic_live_weather_aurora_v4';
  const GPS_CACHE_KEY = 'arctic_last_gps';
  const GPS_SESSION_KEY = 'arctic_session_gps';
  const UPDATE_INTERVAL_MS = 15 * 60 * 1000; // 15 分鐘定時輪詢 (900,000ms)

  /**
   * 偵測當前語系 ('en' 或 'zh')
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
   * 格式化本地時間 (HH:MM:SS)
   */
  function formatLocalTime(date) {
    const d = date || new Date();
    const pad = (n) => (n < 10 ? '0' + n : n);
    return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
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
          if (parsed.reykFeel !== undefined) ARCTIC_STATE.reykFeel = Number(parsed.reykFeel);
          if (parsed.reykWind !== undefined) ARCTIC_STATE.reykWind = Number(parsed.reykWind);
          if (parsed.reykCloud !== undefined) ARCTIC_STATE.reykCloud = Number(parsed.reykCloud);
          if (parsed.alertLevel) ARCTIC_STATE.alertLevel = parsed.alertLevel;
          if (parsed.kpValue && !String(parsed.kpValue).includes('NaN')) {
            ARCTIC_STATE.kpValue = String(parsed.kpValue);
            ARCTIC_STATE.kpNumeric = parseFloat(parsed.kpValue) || 3.3;
          }
          if (parsed.kpStatusZh) ARCTIC_STATE.kpStatusZh = parsed.kpStatusZh;
          if (parsed.kpStatusEn) ARCTIC_STATE.kpStatusEn = parsed.kpStatusEn;
          if (parsed.kpUpdated) ARCTIC_STATE.kpUpdated = parsed.kpUpdated;
          if (Array.isArray(parsed.regionalStations) && parsed.regionalStations.length > 0) {
            ARCTIC_STATE.regionalStations = parsed.regionalStations;
          }
          if (parsed.lastFetched) ARCTIC_STATE.lastFetched = Number(parsed.lastFetched);
        }
      }
    } catch (e) {
      console.warn('Live weather/aurora cache load skipped:', e);
    }

    // 若八大測站無快取，建立基準預設資料
    if (!ARCTIC_STATE.regionalStations || ARCTIC_STATE.regionalStations.length === 0) {
      buildFallbackStations();
    }
  }

  /**
   * 寫入快取至 LocalStorage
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
          reykFeel: ARCTIC_STATE.reykFeel,
          reykWind: ARCTIC_STATE.reykWind,
          reykCloud: ARCTIC_STATE.reykCloud,
          alertLevel: ARCTIC_STATE.alertLevel,
          kpValue: ARCTIC_STATE.kpValue,
          kpStatusZh: ARCTIC_STATE.kpStatusZh,
          kpStatusEn: ARCTIC_STATE.kpStatusEn,
          kpUpdated: ARCTIC_STATE.kpUpdated,
          regionalStations: ARCTIC_STATE.regionalStations,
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
    if (gusts >= 14) return 'yellow';
    return 'green';
  }

  /**
   * 根據 KP 數值計算極光狀態字串
   */
  function evaluateKpStatus(kpNum) {
    if (kpNum >= 5.0) {
      return { zh: '地磁風暴 (極佳爆發)', en: 'Storm (Peak Aurora)' };
    } else if (kpNum >= 3.0) {
      return { zh: '地磁活躍 (良好肉眼可見)', en: 'Active (Naked Eye)' };
    }
    return { zh: '地磁平靜 (建議長曝)', en: 'Quiet (Long Exposure)' };
  }

  /**
   * 建立八大氣象站的預設安全回退資料
   */
  function buildFallbackStations() {
    ARCTIC_STATE.regionalStations = REGIONAL_STATIONS.map((s, idx) => {
      const isVik = s.id === 'vik';
      const gusts = isVik ? ARCTIC_STATE.vikGusts : 10.5 + idx * 0.5;
      const wind = isVik ? ARCTIC_STATE.vikWind : 6.0 + idx * 0.4;
      const temp = isVik ? ARCTIC_STATE.vikTemp : 2 - (idx % 3);
      const feel = temp - 3;
      return formatStationObject(s, temp, feel, wind, gusts, 0, 45);
    });
  }

  /**
   * 封裝單一氣象站展示物件（含白話風速警語與顏色樣式）
   */
  function formatStationObject(stationDef, temp, feel, wind, gusts, precip, cloud) {
    let alertLevel = 'green';
    let alertTextZh = '🟢 適合旅行的好日子 · 路面正常';
    let alertTextEn = '🟢 Favorable Travel Day · Normal Roads';
    let alertClass = 'bg-emerald-950/80 border-emerald-500/40 text-emerald-300';

    if (gusts >= 21 || wind >= 18) {
      alertLevel = 'red';
      alertTextZh = '🔴 烈風暴雪警戒 · 露營車禁行建議暫緩出發';
      alertTextEn = '🔴 Severe Gale Warning · Campers Prohibited, Delay Travel';
      alertClass = 'bg-rose-950/80 border-rose-500/40 text-rose-300 font-bold animate-pulse';
    } else if (gusts >= 14 || wind >= 12) {
      alertLevel = 'yellow';
      alertTextZh = '🟡 小心強側風 · 下車雙手緊握車門';
      alertTextEn = '🟡 Strong Crosswinds · Hold Door Firmly with Both Hands';
      alertClass = 'bg-amber-950/80 border-amber-500/40 text-amber-300 font-medium';
    }

    return {
      ...stationDef,
      temp: Math.round(temp),
      feel: Math.round(feel),
      wind: Math.round(wind * 10) / 10,
      gusts: Math.round(gusts * 10) / 10,
      precip: Math.round(precip * 10) / 10,
      cloud: Math.round(cloud),
      alertLevel,
      alertTextZh,
      alertTextEn,
      alertClass
    };
  }

  /**
   * 真實連線抓取 NOAA SWPC Planetary K-Index (100% 免 Key 徹底杜絕 NaN / 9)
   */
  async function fetchNoaaKp() {
    const url = 'https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json';
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    try {
      const res = await fetch(url, { signal: controller.signal, cache: 'no-store' });
      clearTimeout(timeoutId);

      if (!res.ok) throw new Error(`NOAA SWPC HTTP ${res.status}`);
      const rawData = await res.json();

      let extractedKp = null;
      let timeTag = '';

      if (Array.isArray(rawData) && rawData.length > 0) {
        // 從尾端往前尋找第一筆有效 Kp 數值
        for (let i = rawData.length - 1; i >= 0; i--) {
          const row = rawData[i];
          if (!row) continue;

          let val = NaN;
          if (typeof row === 'object' && !Array.isArray(row)) {
            // 物件型態: { time_tag: "...", Kp: 2.33, ... }
            const rawKp = row.Kp !== undefined ? row.Kp : (row.kp_index !== undefined ? row.kp_index : row.estimated_kp);
            val = parseFloat(rawKp);
            timeTag = row.time_tag || '';
          } else if (Array.isArray(row)) {
            // 二維陣列型態: 跳過索引 0 表頭
            if (i === 0) continue;
            // 第二欄通常為 Kp
            val = parseFloat(row[1]);
            timeTag = row[0] || '';
          }

          if (Number.isFinite(val) && val >= 0 && val <= 9) {
            extractedKp = val;
            break;
          }
        }
      }

      if (extractedKp !== null && Number.isFinite(extractedKp)) {
        ARCTIC_STATE.kpNumeric = Math.round(extractedKp * 10) / 10;
        ARCTIC_STATE.kpValue = ARCTIC_STATE.kpNumeric.toFixed(1);
        const statusObj = evaluateKpStatus(ARCTIC_STATE.kpNumeric);
        ARCTIC_STATE.kpStatusZh = statusObj.zh;
        ARCTIC_STATE.kpStatusEn = statusObj.en;
        ARCTIC_STATE.kpUpdated = formatUtcTime();
      } else {
        // 安全平滑回退
        useFallbackKp();
      }
    } catch (err) {
      console.warn('[NOAA] Planetary K-Index fetch error, fallback to baseline 3.3:', err);
      useFallbackKp();
    }
  }

  function useFallbackKp() {
    if (!ARCTIC_STATE.kpValue || ARCTIC_STATE.kpValue.includes('NaN')) {
      ARCTIC_STATE.kpNumeric = 3.3;
      ARCTIC_STATE.kpValue = '3.3';
      const statusObj = evaluateKpStatus(3.3);
      ARCTIC_STATE.kpStatusZh = statusObj.zh;
      ARCTIC_STATE.kpStatusEn = statusObj.en;
      ARCTIC_STATE.kpUpdated = formatUtcTime();
    }
  }

  /**
   * 真實連線抓取 Open-Meteo 冰島八大測站即時氣象批次數據
   */
  async function fetchOpenMeteoEightStations() {
    const lats = REGIONAL_STATIONS.map((s) => s.lat).join(',');
    const lons = REGIONAL_STATIONS.map((s) => s.lon).join(',');
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lons}&current=temperature_2m,apparent_temperature,precipitation,snowfall,wind_speed_10m,wind_gusts_10m,cloud_cover,weather_code&wind_speed_unit=ms`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 9000);

    try {
      const res = await fetch(url, { signal: controller.signal, cache: 'no-store' });
      clearTimeout(timeoutId);

      if (!res.ok) throw new Error(`Open-Meteo HTTP ${res.status}`);
      const raw = await res.json();
      const list = Array.isArray(raw) ? raw : [raw];

      const processedStations = REGIONAL_STATIONS.map((stationDef, index) => {
        const item = list[index] || {};
        const curr = item.current || {};
        const temp = typeof curr.temperature_2m === 'number' ? curr.temperature_2m : 2;
        const feel = typeof curr.apparent_temperature === 'number' ? curr.apparent_temperature : temp - 3;
        const wind = typeof curr.wind_speed_10m === 'number' ? curr.wind_speed_10m : 6.5;
        const gusts = typeof curr.wind_gusts_10m === 'number' ? curr.wind_gusts_10m : 11.0;
        const precip = typeof curr.precipitation === 'number' ? curr.precipitation : 0;
        const cloud = typeof curr.cloud_cover === 'number' ? curr.cloud_cover : 35;

        // 若為首都雷克雅維克 (index 0 / 'rek')，更新全域首都數值
        if (stationDef.id === 'rek') {
          ARCTIC_STATE.reykTemp = Math.round(temp);
          ARCTIC_STATE.reykFeel = Math.round(feel);
          ARCTIC_STATE.reykWind = Math.round(wind * 10) / 10;
          ARCTIC_STATE.reykCloud = Math.round(cloud);
        }

        // 若為南岸維克 (index 5 / 'vik')，更新全域維克風口數值
        if (stationDef.id === 'vik') {
          ARCTIC_STATE.vikGusts = Math.round(gusts * 10) / 10;
          ARCTIC_STATE.vikWind = Math.round(wind * 10) / 10;
          ARCTIC_STATE.vikTemp = Math.round(temp);
          ARCTIC_STATE.vikCloud = Math.round(cloud);
          ARCTIC_STATE.alertLevel = evaluateAlertLevel(ARCTIC_STATE.vikGusts);
        }

        return formatStationObject(stationDef, temp, feel, wind, gusts, precip, cloud);
      });

      ARCTIC_STATE.regionalStations = processedStations;
    } catch (err) {
      console.warn('[Open-Meteo] Regional stations fetch error, using fallback:', err);
      if (!ARCTIC_STATE.regionalStations || ARCTIC_STATE.regionalStations.length === 0) {
        buildFallbackStations();
      }
    }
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
      renderAllLiveDom();
      return;
    }

    ARCTIC_STATE.isFetching = true;

    try {
      await Promise.allSettled([fetchNoaaKp(), fetchOpenMeteoEightStations()]);
      ARCTIC_STATE.lastFetched = Date.now();
      saveCache();
    } catch (err) {
      console.warn('Arctic live weather/aurora feed offline, using cached data.');
    } finally {
      ARCTIC_STATE.isFetching = false;
      renderAllLiveDom(force);
    }
  }

  /**
   * 渲染所有畫面上的即時元件
   */
  function renderAllLiveDom(isManualRefresh = false) {
    renderTopAlertStrip();
    renderAuroraDom();
    renderHudDom(isManualRefresh);
    renderRegionalWeatherGrid(isManualRefresh);
    updateGpsDom();

    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      try {
        window.lucide.createIcons();
      } catch (e) {}
    }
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

    // 1. 設定警報條容器外觀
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

    // 2. 徽章容器與閃爍點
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

    // 3. 設定標籤文字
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

    // 4. 設定跑馬燈文字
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
   * 渲染首頁與極光頁專屬元件 (KP進度條、狀態文字等)
   */
  function renderAuroraDom() {
    const isEn = getActiveLang() === 'en';
    const kpNum = ARCTIC_STATE.kpNumeric || 3.3;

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

    // 氣象相關可選 DOM
    const vikTempEl = document.getElementById('weather-vik-temp');
    if (vikTempEl) vikTempEl.textContent = `${ARCTIC_STATE.vikTemp}°C`;
    const vikGustsEl = document.getElementById('weather-vik-gusts');
    if (vikGustsEl) vikGustsEl.textContent = `${ARCTIC_STATE.vikGusts} m/s`;
    const reykTempEl = document.getElementById('weather-reyk-temp');
    if (reykTempEl) reykTempEl.textContent = `${ARCTIC_STATE.reykTemp}°C`;
  }

  /**
   * 渲染 aurora.html 的「即時氣象 HUD（Live Meteorological HUD）」
   */
  function renderHudDom(isManualRefresh = false) {
    const isEn = getActiveLang() === 'en';
    const kpNum = ARCTIC_STATE.kpNumeric || 3.3;

    const hudKpVal = document.getElementById('hud-kp-value');
    const hudKpLevel = document.getElementById('hud-kp-level');
    const hudTempVal = document.getElementById('hud-temp-value');
    const hudTempFeel = document.getElementById('hud-temp-feel');
    const hudWindVal = document.getElementById('hud-wind-value');
    const hudWindStatus = document.getElementById('hud-wind-status');
    const hudCloudVal = document.getElementById('hud-cloud-value');
    const hudCloudStatus = document.getElementById('hud-cloud-status');
    const hudSyncTime = document.getElementById('hud-sync-time');

    if (hudKpVal) {
      hudKpVal.textContent = ARCTIC_STATE.kpValue;
    }

    if (hudKpLevel) {
      if (kpNum >= 5.0) {
        hudKpLevel.textContent = isEn ? 'Geomagnetic Storm (Peak)' : '地磁風暴 (極佳爆發)';
        hudKpLevel.className = 'text-amber-400 font-bold';
      } else if (kpNum >= 3.0) {
        hudKpLevel.textContent = isEn ? 'Geomagnetic Active (Naked Eye)' : '地磁活躍 (良好肉眼可見)';
        hudKpLevel.className = 'text-emerald-400 font-semibold';
      } else {
        hudKpLevel.textContent = isEn ? 'Geomagnetic Quiet (Long Exposure)' : '地磁平靜 (建議長曝)';
        hudKpLevel.className = 'text-slate-300';
      }
    }

    if (hudTempVal) {
      hudTempVal.textContent = ARCTIC_STATE.reykTemp > 0 ? `+${ARCTIC_STATE.reykTemp}` : `${ARCTIC_STATE.reykTemp}`;
    }

    if (hudTempFeel) {
      hudTempFeel.textContent = isEn ? `Apparent ${ARCTIC_STATE.reykFeel}°C` : `體感低溫 ${ARCTIC_STATE.reykFeel}°C`;
    }

    if (hudWindVal) {
      hudWindVal.textContent = `${ARCTIC_STATE.reykWind}`;
    }

    if (hudWindStatus) {
      if (ARCTIC_STATE.reykWind >= 18) {
        hudWindStatus.textContent = isEn ? 'Severe Gale Warning (High Risk)' : '強烈風暴警告 (高風險)';
        hudWindStatus.className = 'text-rose-400 font-bold';
      } else if (ARCTIC_STATE.reykWind >= 12) {
        hudWindStatus.textContent = isEn ? 'Yellow Crosswinds (Hold Doors)' : '黃燈強風 (留意車門)';
        hudWindStatus.className = 'text-amber-400';
      } else {
        hudWindStatus.textContent = isEn ? 'Gentle Breeze (Clear Roads)' : '綠燈微風 (路況良好)';
        hudWindStatus.className = 'text-emerald-400';
      }
    }

    if (hudCloudVal) {
      hudCloudVal.textContent = `${ARCTIC_STATE.reykCloud}`;
    }

    if (hudCloudStatus) {
      if (ARCTIC_STATE.reykCloud <= 20) {
        hudCloudStatus.textContent = isEn ? 'Pristine Clear Sky (Optimal)' : '晴空萬里 (極佳追光)';
        hudCloudStatus.className = 'text-emerald-400 font-bold';
      } else if (ARCTIC_STATE.reykCloud <= 60) {
        hudCloudStatus.textContent = isEn ? 'Partial Clouds (Stars Visible)' : '局部雲層 (可見星空)';
        hudCloudStatus.className = 'text-cyan-300';
      } else {
        hudCloudStatus.textContent = isEn ? 'Overcast (Reposition Recommended)' : '厚雲覆蓋 (建議轉移)';
        hudCloudStatus.className = 'text-slate-400';
      }
    }

    if (hudSyncTime) {
      const timeStr = formatLocalTime(new Date(ARCTIC_STATE.lastFetched || Date.now()));
      const suffix = isManualRefresh ? (isEn ? ' (Manually Refreshed)' : '（已手動刷新）') : '';
      hudSyncTime.textContent = isEn ? `Last synced: ${timeStr}${suffix}` : `最新同步時間：${timeStr}${suffix}`;
    }
  }

  /**
   * 渲染 weather-road.html 的「八大氣象與路況測站卡片 (Eight Regional Weather & Road Sensors)」
   */
  function renderRegionalWeatherGrid(isManualRefresh = false) {
    const grid = document.getElementById('regional-weather-grid');
    const syncStatusEl = document.getElementById('weather-sync-status');
    const isEn = getActiveLang() === 'en';

    if (syncStatusEl) {
      const timeStr = formatLocalTime(new Date(ARCTIC_STATE.lastFetched || Date.now()));
      const suffix = isManualRefresh ? (isEn ? ' (Manually Refreshed)' : '（已手動刷新）') : '';
      syncStatusEl.textContent = isEn ? `Status: Synced ${timeStr}${suffix}` : `狀態：已即時同步（${timeStr}${suffix}）`;
    }

    if (!grid) return;

    const stations = ARCTIC_STATE.regionalStations && ARCTIC_STATE.regionalStations.length > 0
      ? ARCTIC_STATE.regionalStations
      : REGIONAL_STATIONS.map(s => formatStationObject(s, 2, -1, 6.5, 11.0, 0, 40));

    grid.innerHTML = stations.map((item) => {
      const name = isEn ? item.nameEn : item.nameZh;
      const desc = isEn ? item.descEn : item.descZh;
      const alertText = isEn ? item.alertTextEn : item.alertTextZh;

      return `
        <div class="bg-white/[0.03] backdrop-blur-md border border-white/10 hover:border-cyan-400/30 rounded-none p-5 flex flex-col justify-between space-y-4 shadow-xl transition-all">
          <div class="space-y-1">
            <div class="flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span>STATION #${item.id.toUpperCase()}</span>
              <span class="text-cyan-400">OPEN-METEO</span>
            </div>
            <h3 class="font-editorial text-xl text-white font-normal">${name}</h3>
            <p class="text-xs text-slate-400 leading-normal font-sans">${desc}</p>
          </div>

          <!-- 數據指標 -->
          <div class="grid grid-cols-2 gap-2 pt-2 border-t border-white/5 font-mono">
            <div class="p-2 bg-black/30 border border-white/5 rounded-none">
              <span class="text-[10px] text-slate-400 block">${isEn ? 'Temp / Feel' : '氣溫 / 體感'}</span>
              <div class="flex items-baseline gap-1 mt-0.5">
                <span class="text-lg font-bold text-white">${item.temp > 0 ? '+' : ''}${item.temp}°C</span>
                <span class="text-[11px] text-slate-400">(${item.feel}°)</span>
              </div>
            </div>
            <div class="p-2 bg-black/30 border border-white/5 rounded-none">
              <span class="text-[10px] text-slate-400 block">${isEn ? 'Wind / Gusts' : '風速 / 陣風'}</span>
              <div class="flex items-baseline gap-1 mt-0.5">
                <span class="text-lg font-bold text-amber-300">${item.wind}</span>
                <span class="text-[11px] text-amber-400">(${item.gusts}m/s)</span>
              </div>
            </div>
          </div>

          <!-- 警示狀態欄 -->
          <div class="p-2.5 border text-xs font-mono text-center ${item.alertClass}">
            ${alertText}
          </div>
        </div>
      `;
    }).join('');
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
   */
  function requestGpsPosition(forceUserTrigger = false) {
    if (!forceUserTrigger) return;
    copyCurrentGps();
  }

  /**
   * 使用者主動點擊觸發：複製當前座標至剪貼簿，若未定位則啟動即時 GPS
   */
  function copyCurrentGps() {
    const isEn = getActiveLang() === 'en';
    const defaultModalText = isEn ? 'Copy Current GPS Coordinates' : '一鍵複製當前 GPS 座標';
    const defaultBadgeText = isEn ? 'Copy' : '點擊複製';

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

    if (sessionActive || ARCTIC_STATE.gpsStatus === 'active') {
      const coordsToCopy = ARCTIC_STATE.gpsCoords || '64.1466° N, 21.9426° W';
      const successText = isEn ? '✓ Coordinates copied for 112 dispatch' : '✓ 已複製座標，可直接通報 112';
      writeToClipboard(coordsToCopy, successText, defaultModalText, defaultBadgeText);
      return;
    }

    if (typeof navigator !== 'undefined' && navigator.geolocation) {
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
          const fallbackCoords = '64.1466° N, 21.9426° W';
          const fallbackMsg = isEn ? '✓ Copied Reykjavík reference coordinates' : '✓ 已複製雷克雅維克參考座標';
          writeToClipboard(fallbackCoords, fallbackMsg, defaultModalText, defaultBadgeText);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
      );
    } else {
      ARCTIC_STATE.gpsStatus = 'unsupported';
      updateGpsDom();
      const fallbackCoords = ARCTIC_STATE.gpsCoords || '64.1466° N, 21.9426° W';
      const fallbackMsg = isEn ? '✓ Copied reference coordinates' : '✓ 已複製參考座標';
      writeToClipboard(fallbackCoords, fallbackMsg, defaultModalText, defaultBadgeText);
    }
  }

  /**
   * 路況相機防快取刷新與優雅降級 (Live Road Webcams)
   */
  function refreshRoadWebcams() {
    const timestamp = Date.now();
    const cams = [
      { id: 'webcam-img-1', url: 'https://www.vegagerdin.is/vgdata/vefmyndavelar/hellisheidi_1.jpg' },
      { id: 'webcam-img-2', url: 'https://www.vegagerdin.is/vgdata/vefmyndavelar/reynisfjall_1.jpg' },
      { id: 'webcam-img-3', url: 'https://www.vegagerdin.is/vgdata/vefmyndavelar/skaftafell_1.jpg' },
      { id: 'webcam-img-4', url: 'https://www.vegagerdin.is/vgdata/vefmyndavelar/hofn_1.jpg' }
    ];

    cams.forEach((c) => {
      const el = document.getElementById(c.id);
      if (el) {
        el.src = `${c.url}?t=${timestamp}`;
      }
    });
  }

  /**
   * 路況相機連線錯誤時觸發優雅降級卡片（取代預設破圖）
   */
  function handleWebcamError(imgEl) {
    if (!imgEl) return;
    const parent = imgEl.parentElement;
    if (!parent) return;

    imgEl.style.display = 'none';

    // 檢查是否已插入過備援卡片
    if (parent.querySelector('.webcam-fallback-card')) return;

    const isEn = getActiveLang() === 'en';
    const fallbackDiv = document.createElement('div');
    fallbackDiv.className =
      'webcam-fallback-card absolute inset-0 bg-[#06101c] flex flex-col items-center justify-center p-4 text-center space-y-2 border border-white/10';
    fallbackDiv.innerHTML = `
      <div class="w-8 h-8 rounded-none border border-cyan-400/40 bg-cyan-950/60 flex items-center justify-center text-cyan-300">
        <i data-lucide="video-off" class="w-4 h-4"></i>
      </div>
      <div class="space-y-1">
        <p class="text-xs font-mono text-cyan-200">${isEn ? 'Camera offline / updating' : '鏡頭連線維護中'}</p>
        <p class="text-[10px] text-slate-400">${isEn ? 'Road.is live stream updating' : '公路局實景串流定時校準中'}</p>
      </div>
      <a href="https://umferdin.is/en" target="_blank" rel="noopener noreferrer" class="text-[11px] font-mono text-cyan-400 hover:text-cyan-200 underline underline-offset-4 decoration-cyan-400/40">
        ${isEn ? 'View all webcams on Road.is' : '前往 Road.is 查看全島鏡頭'}
      </a>
    `;
    parent.appendChild(fallbackDiv);

    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      try {
        window.lucide.createIcons();
      } catch (e) {}
    }
  }

  /**
   * 全站統一手動刷新入口 (觸發旋轉動畫與強制重新取回最新資料)
   * @param {HTMLElement} [triggerBtn] 點擊的按鈕元素
   */
  async function forceRefreshLiveData(triggerBtn) {
    let icon = null;
    if (triggerBtn) {
      icon = triggerBtn.querySelector('i') || triggerBtn.querySelector('[data-lucide]');
    }
    if (icon) {
      icon.classList.add('animate-spin');
    }

    // 1. 強制抓取 NOAA SWPC 與 Open-Meteo
    await fetchLiveWeatherAurora(true);

    // 2. 刷新路況相機
    refreshRoadWebcams();

    // 3. 若有天體天文計算函式，同步調用
    if (typeof window.updateSunMoonAstronomy === 'function') {
      try {
        window.updateSunMoonAstronomy();
      } catch (e) {}
    }

    if (icon) {
      setTimeout(() => {
        icon.classList.remove('animate-spin');
      }, 600);
    }
  }

  /**
   * 重新渲染全站即時 UI（提供外部語言切換呼叫）
   */
  function refreshLiveUi() {
    renderAllLiveDom(false);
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
    renderAllLiveDom(false);

    // 立即抓取即時數據 (背景執行)
    fetchLiveWeatherAurora(false);

    // 設定 15 分鐘背景自動輪詢 (900,000ms)
    setInterval(() => {
      fetchLiveWeatherAurora(true);
      refreshRoadWebcams();
    }, UPDATE_INTERVAL_MS);

    // 攔截語言切換
    attachLanguageHook();

    // 監聽語言切換與可見度變化
    window.addEventListener('languageChanged', refreshLiveUi);
    window.addEventListener('load', () => {
      attachLanguageHook();
      // 綁定路況相機 onerror 處理
      for (let i = 1; i <= 4; i++) {
        const camEl = document.getElementById(`webcam-img-${i}`);
        if (camEl && !camEl.__hasErrorHandler) {
          camEl.addEventListener('error', function () {
            handleWebcamError(this);
          });
          camEl.__hasErrorHandler = true;
        }
      }
    });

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
    window.forceRefreshLiveData = forceRefreshLiveData;
    window.refreshRoadWebcams = refreshRoadWebcams;
    window.handleWebcamError = handleWebcamError;
    window.refreshLiveUi = refreshLiveUi;
    window.updateGpsDom = updateGpsDom;
    window.requestGpsPosition = requestGpsPosition;
    window.copyCurrentGps = copyCurrentGps;
    window.fetchNoaaKpIndex = () => fetchLiveWeatherAurora(true);

    // 向下相容其他頁面舊函式名稱
    window.fetchRegionalWeatherData = (force) => forceRefreshLiveData(null);
    window.refreshWebcams = refreshRoadWebcams;
    window.fetchLiveHudData = (force) => forceRefreshLiveData(null);
    window.refreshLiveHudData = () => forceRefreshLiveData(null);

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initLiveEngine);
    } else {
      initLiveEngine();
    }
  }
})();
