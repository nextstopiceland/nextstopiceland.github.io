

/* ========================================================
 * ARCTIC LIVE ENGINE: Real-Time GPS Tracking & NOAA Aurora KP Index
 * 支援：手機衛星 GPS 即時定位、112 一鍵座標複製、NOAA SWPC 極光 KP 即時抓取與離線快取
 * ======================================================== */

const ARCTIC_LIVE_STATE = {
  gpsCoords: '64.1466° N, 21.9426° W (Reykjavík Hub)',
  gpsRaw: '64.1466, -21.9426',
  gpsStatus: 'idle', // 'active' | 'denied' | 'idle'
  kpValue: '3.2',
  kpStatus: 'Active',
  kpUpdated: ''
};

/**
 * 即時更新全站 GPS 相關 DOM 元素
 */
function updateGpsDom() {
  const isEn = typeof getActiveLang === 'function' ? getActiveLang() === 'en' : false;
  const isGpsActive = ARCTIC_LIVE_STATE.gpsStatus === 'active';

  // 1. 頁尾 (Footer) 座標與狀態
  const footerCoordsEl = document.getElementById('footer-gps-coords');
  if (footerCoordsEl) {
    footerCoordsEl.textContent = ARCTIC_LIVE_STATE.gpsCoords;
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
    modalCoordsEl.textContent = ARCTIC_LIVE_STATE.gpsCoords;
  }
  const modalBadgeEl = document.getElementById('modal-gps-status-badge');
  if (modalBadgeEl) {
    if (isGpsActive) {
      modalBadgeEl.textContent = isEn ? 'GPS Active' : 'GPS 已連線';
      modalBadgeEl.className = 'text-[10px] font-mono px-1.5 py-0.5 rounded-none bg-emerald-500/20 text-emerald-300 border border-emerald-500/30';
    } else {
      modalBadgeEl.textContent = isEn ? 'Click to authorize GPS' : '點擊授權即時 GPS';
      modalBadgeEl.className = 'text-[10px] font-mono px-1.5 py-0.5 rounded-none bg-amber-500/20 text-amber-300 border border-amber-500/30';
    }
  }
}

/**
 * 請求或重新取得瀏覽器/手機衛星 GPS 經緯度
 * @param {boolean} [forceUserTrigger=false] 是否由使用者點擊手動觸發
 */
function requestGpsPosition(forceUserTrigger = false) {
  if (!forceUserTrigger) {
    // 嚴格防止頁面載入時主動跳出定位確認
    return;
  }
  if (!navigator.geolocation) {
    ARCTIC_LIVE_STATE.gpsStatus = 'unsupported';
    updateGpsDom();
    return;
  }

  const options = {
    enableHighAccuracy: true,
    timeout: 8000,
    maximumAge: 15000
  };

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;
      const latDir = lat >= 0 ? 'N' : 'S';
      const lngDir = lng >= 0 ? 'E' : 'W';
      const formatted = ;
      
      ARCTIC_LIVE_STATE.gpsCoords = formatted;
      ARCTIC_LIVE_STATE.gpsRaw = ;
      ARCTIC_LIVE_STATE.gpsStatus = 'active';
      updateGpsDom();

      try {
        localStorage.setItem('arctic_last_gps', JSON.stringify({
          coords: formatted,
          raw: ARCTIC_LIVE_STATE.gpsRaw,
          timestamp: Date.now()
        }));
      } catch (e) {}
    },
    (err) => {
      console.warn('GPS position error or permission denied:', err.message);
      ARCTIC_LIVE_STATE.gpsStatus = 'denied';
      try {
        const cached = localStorage.getItem('arctic_last_gps');
        if (cached) {
          const parsed = JSON.parse(cached);
          ARCTIC_LIVE_STATE.gpsCoords = parsed.coords;
          ARCTIC_LIVE_STATE.gpsRaw = parsed.raw;
        }
      } catch (e) {}
      updateGpsDom();
    },
    options
  );
}

/**
 * 複製當前座標至剪貼簿，並給予即時回饋
 */
function copyCurrentGps() {
  const isEn = typeof getActiveLang === 'function' ? getActiveLang() === 'en' : false;
  const coordsToCopy = ARCTIC_LIVE_STATE.gpsCoords || '64.1466° N, 21.9426° W';
  const successText = isEn ? '✓ Coordinates copied for 112 dispatch' : '✓ 已複製座標，可直接通報 112';
  const defaultModalText = isEn ? 'Copy Current GPS Coordinates' : '一鍵複製當前 GPS 座標';
  const defaultBadgeText = isEn ? 'Copy' : '點擊複製';

  if (ARCTIC_LIVE_STATE.gpsStatus !== 'active' && navigator.geolocation) {
    requestGpsPosition(true);
  }

  const handleSuccess = () => {
    const modalBtnText = document.getElementById('modal-gps-text');
    if (modalBtnText) {
      modalBtnText.textContent = successText;
      setTimeout(() => { modalBtnText.textContent = defaultModalText; }, 2500);
    }
    const copyBadge = document.getElementById('copy-badge');
    if (copyBadge) {
      copyBadge.textContent = isEn ? '✓ Copied!' : '✓ 已複製！';
      setTimeout(() => { copyBadge.textContent = defaultBadgeText; }, 2500);
    }
  };

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(coordsToCopy).then(handleSuccess).catch(() => {
      prompt(isEn ? 'Copy GPS Coordinates:' : '請複製經緯度座標：', coordsToCopy);
    });
  } else {
    prompt(isEn ? 'Copy GPS Coordinates:' : '請複製經緯度座標：', coordsToCopy);
  }
}

/**
 * 串接免費 NOAA 官方即時極光 KP 指數 API
 * https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json
 */
async function fetchNoaaKpIndex() {
  const isEn = typeof getActiveLang === 'function' ? getActiveLang() === 'en' : false;
  let kpVal = 3.2;
  let timeStr = '';
  let isOffline = false;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 7000);
    const res = await fetch('https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json', {
      signal: controller.signal,
      cache: 'no-store'
    });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 1) {
        const header = data[0];
        const lastRow = data[data.length - 1];
        let kpCol = Array.isArray(header) ? header.indexOf('Kp') : 1;
        if (kpCol === -1) kpCol = 1;
        const parsed = parseFloat(lastRow[kpCol]);
        if (!isNaN(parsed)) {
          kpVal = parsed;
        }
      }
      const now = new Date();
      timeStr = ;
      
      try {
        localStorage.setItem('noaa_kp_cache', JSON.stringify({
          kp: kpVal.toFixed(1),
          timeStr,
          timestamp: Date.now()
        }));
      } catch (e) {}
    } else {
      isOffline = true;
    }
  } catch (err) {
    isOffline = true;
  }

  if (isOffline) {
    try {
      const cached = localStorage.getItem('noaa_kp_cache');
      if (cached) {
        const parsed = JSON.parse(cached);
        kpVal = parseFloat(parsed.kp) || 3.2;
        timeStr = parsed.timeStr || '';
      }
    } catch (e) {}
  }

  ARCTIC_LIVE_STATE.kpValue = kpVal.toFixed(1);
  ARCTIC_LIVE_STATE.kpUpdated = timeStr;

  const valEl = document.getElementById('kp-value-display');
  if (valEl) {
    valEl.textContent = ARCTIC_LIVE_STATE.kpValue;
  }

  const timeEl = document.getElementById('kp-update-time');
  if (timeEl) {
    if (isOffline && !timeStr) {
      timeEl.textContent = isEn ? 'Cached Baseline' : '離線安全備份';
    } else {
      timeEl.textContent = isEn ?  : ;
    }
  }

  const badgeEl = document.getElementById('kp-status-badge');
  if (badgeEl) {
    const kpNum = parseFloat(ARCTIC_LIVE_STATE.kpValue);
    if (kpNum >= 5.0) {
      badgeEl.textContent = isEn ? 'KP 5+ (Storm Peak)' : 'KP 5+ (地磁暴爆發)';
      badgeEl.className = 'px-3 py-1 rounded-none text-xs font-bold bg-amber-500/25 text-amber-300 border border-amber-500/40 animate-pulse';
    } else if (kpNum >= 3.0) {
      badgeEl.textContent = isEn ? 'KP 3-4 (Active)' : 'KP 3-4 (極光活躍)';
      badgeEl.className = 'px-3 py-1 rounded-none text-xs font-bold bg-emerald-500/25 text-emerald-300 border border-emerald-500/40';
    } else {
      badgeEl.textContent = isEn ? 'KP 0-2 (Quiet)' : 'KP 0-2 (微弱平靜)';
      badgeEl.className = 'px-3 py-1 rounded-none text-xs font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-400/30';
    }
  }

  const descEl = document.getElementById('kp-desc-display');
  if (descEl) {
    const kpNum = parseFloat(ARCTIC_LIVE_STATE.kpValue);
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

  const tickerEl = document.querySelector('[data-i18n="alertTicker"]');
  if (tickerEl && tickerEl.textContent.includes('KP')) {
    tickerEl.textContent = tickerEl.textContent.replace(/KP\s*[\d.]+/g, );
  }
}

if (typeof window !== 'undefined') {
  window.arcticLiveState = ARCTIC_LIVE_STATE;
  window.updateGpsDom = updateGpsDom;
  window.requestGpsPosition = requestGpsPosition;
  window.copyCurrentGps = copyCurrentGps;
  window.fetchNoaaKpIndex = fetchNoaaKpIndex;

  const initLiveEngines = () => {
    // 移除頁面載入時自動執行定位
    fetchNoaaKpIndex();
    setInterval(fetchNoaaKpIndex, 10 * 60 * 1000);
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLiveEngines);
  } else {
    initLiveEngines();
  }
}
