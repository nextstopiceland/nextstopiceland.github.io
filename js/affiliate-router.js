/**
 * 全站共用分潤自動分流與超連結渲染模組
 * All-in-One Global Affiliate Router & In-Text Link Engine
 * 專為歐美與全球高端探險客群配置
 * 核心合作夥伴：GetYourGuide (Partner ID: OP5GPUI) / Booking.com / DiscoverCars / Skyscanner / Google Flights
 */

// 1. 全域分潤設定檔
const AFFILIATE_CONFIG = {
  // 1. GetYourGuide 官方合作夥伴 ID（已開通分潤追蹤碼）
  gygPartnerId: "OP5GPUI",
  gygMedium: "online_publisher",

  // 2. Booking.com 官方聯盟合作變數（預留填入例如 "aid=XXXXXXX" 或 "XXXXXXX"）
  bookingAid: "",

  // 3. DiscoverCars 官方租車與露營車聯盟變數（預留填入例如 "aff_id=XXXXXXX" 或 "a_aid=XXXXXXX"）
  discoverCarsAffId: "",

  // 4. 露營車專屬歐美比價聯盟變數（預留填入 DiscoverCars 或 Motorhome Republic 專屬參數，例如 "aff_id=XXXXXXX"）
  campervanAffParams: "",

  // 5. RentalCover / 車險聯盟變數（預留填入 RentalCover Affiliate ID 或參數，例如 "aff_id=XXXXXXX"）
  rentalCoverAffParams: "",
  insuranceAffParams: "",

  // 6. Skyscanner / Google Flights 機票搜尋與比價追蹤參數（預留）
  skyscannerParams: "",
  googleFlightsParams: "",

  // 5. 其他平台（向後相容）
  tripParams: ""
};

// Trip.com 飯店分潤專屬參數（預留空間方便填入 Trip.com 聯盟參數，例如 Allianceid=你的ID&SID=你的SID）
let TRIP_AFFILIATE_QUERY = '';

/**
 * 取得 Trip.com 飯店精準分潤搜尋與預訂 URL
 * @param {string} hotelNameEn - 飯店英文或正式官方名稱
 * @returns {string} 完整的 Trip.com 直達訂房 URL
 */
function getTripHotelUrl(hotelNameEn) {
  const kw = (hotelNameEn || '').trim();
  const queryParam = TRIP_AFFILIATE_QUERY ? `&${TRIP_AFFILIATE_QUERY.replace(/^[?&]/, '')}` : '';
  return `https://tw.trip.com/hotels/list?keyword=${encodeURIComponent(kw)}${queryParam}`;
}

/**
 * 輔助函式：判斷當前頁面語系
 * @returns {'en' | 'zh'}
 */
function getActiveLang() {
  if (typeof currentLang !== 'undefined' && (currentLang === 'en' || currentLang === 'zh')) {
    return currentLang;
  }
  if (typeof window !== 'undefined' && window.currentLang) {
    return window.currentLang;
  }
  if (typeof document !== 'undefined' && document.documentElement) {
    const langAttr = (document.documentElement.lang || '').toLowerCase();
    if (langAttr.startsWith('en')) return 'en';
  }
  return 'zh';
}

/**
 * 輔助函式：將參數附加至 URL
 * @param {string} baseUrl
 * @param {string} paramsStr
 * @returns {string}
 */
function appendQueryParams(baseUrl, paramsStr) {
  if (!paramsStr) return baseUrl;
  const cleanParams = paramsStr.replace(/^[?&]/, '');
  const sep = baseUrl.includes('?') ? '&' : '?';
  return `${baseUrl}${sep}${cleanParams}`;
}

/**
 * 核心分流函式：依照分類輸出對應平台的搜尋直達與分潤連結
 * 全站中英文雙語統一導向歐美與冰島權威平台
 * 
 * @param {'activity' | 'tour' | 'spa' | 'aurora' | 'glacier' | 'hotel' | 'stay' | 'car' | 'campervan' | 'flight'} type - 類別
 * @param {string} keywordEn - 英文搜尋關鍵字（例如 "Solheimajokull Glacier Hike"、"Vik"、"TPE"）
 * @param {string} keywordZh - 繁體中文搜尋關鍵字（例如 "索爾黑馬冰川健行"、"維克"、"台北"）
 * @param {object} [options] - 可選擴充設定（例如指定 directUrl, engine, lang 等）
 * @returns {string} 完整的直達搜尋與分潤 URL
 */
function getAffiliateUrl(type, keywordEn, keywordZh, options = {}) {
  const lang = options.lang || getActiveLang();
  const kwEn = (keywordEn || '').trim();
  const kwZh = (keywordZh || '').trim() || kwEn;
  const t = (type || 'activity').toLowerCase();

  // 若外部 options 直接傳入官方直連網址（如 Guide to Iceland / Arctic Adventures / GetYourGuide 直連）
  if (options.directUrl || options.operatorUrl || options.guideToIcelandUrl || options.arcticAdventuresUrl) {
    const direct = options.directUrl || options.operatorUrl || options.guideToIcelandUrl || options.arcticAdventuresUrl;
    if (direct.includes('getyourguide.com')) {
      return appendQueryParams(direct, `partner_id=${AFFILIATE_CONFIG.gygPartnerId}&utm_medium=${AFFILIATE_CONFIG.gygMedium}`);
    }
    return direct;
  }

  // 1. 【住宿、極光木屋與自炊公寓 (hotel / stay / cabin / cottage)】
  // 統一導向 Booking.com 冰島對應城鎮與旅宿搜尋頁（預留 Booking Partner Affiliate ID 變數）
  if (['hotel', 'stay', 'cabin', 'cottage', 'accommodation'].includes(t)) {
    const hotelLocation = kwEn ? `${kwEn}, Iceland` : (kwZh ? `${kwZh}, 冰島` : 'Iceland');
    let bookingUrl = `https://www.booking.com/searchresults.html?ss=${encodeURIComponent(hotelLocation).replace(/%20/g, '+')}`;
    if (AFFILIATE_CONFIG.bookingAid) {
      const aidParam = AFFILIATE_CONFIG.bookingAid.includes('=')
        ? AFFILIATE_CONFIG.bookingAid
        : `aid=${AFFILIATE_CONFIG.bookingAid}`;
      bookingUrl = appendQueryParams(bookingUrl, aidParam);
    }
    return bookingUrl;
  }

  // 2. 【露營車自駕與比價 (campervan / motorhome)】
  // 統一導向 DiscoverCars 冰島露營車專屬比價頁（預留 campervanAffParams / discoverCarsAffId 變數）
  if (['campervan', 'motorhome'].includes(t)) {
    let camperUrl = 'https://www.discovercars.com/iceland/campervan';
    if (options.drive === '4wd' || (kwEn && kwEn.toLowerCase().includes('4x4')) || (kwZh && kwZh.includes('4x4'))) {
      camperUrl = 'https://www.discovercars.com/iceland/campervan?drive=4wd';
    } else if (options.vehicleType === 'campervan' || (kwEn && kwEn.toLowerCase().includes('2wd')) || (kwZh && kwZh.includes('2wd'))) {
      camperUrl = 'https://www.discovercars.com/iceland/campervan?vehicleType=campervan';
    }
    const affParam = AFFILIATE_CONFIG.campervanAffParams || AFFILIATE_CONFIG.discoverCarsAffId;
    if (affParam) {
      const p = affParam.includes('=') ? affParam : `a_aid=${affParam}`;
      camperUrl = appendQueryParams(camperUrl, p);
    }
    return camperUrl;
  }

  // 3.5. 【車險與零自負額全險 (insurance / car-insurance / rentalcover)】
  // 統一導向 RentalCover 冰島租車全險或指定保險頁面（預留 rentalCoverAffParams 變數）
  if (['insurance', 'car-insurance', 'rentalcover'].includes(t)) {
    let insuranceUrl = 'https://www.rentalcover.com/';
    const affParam = AFFILIATE_CONFIG.rentalCoverAffParams || AFFILIATE_CONFIG.insuranceAffParams;
    if (affParam) {
      const p = affParam.includes('=') ? affParam : `aff_id=${affParam}`;
      insuranceUrl = appendQueryParams(insuranceUrl, p);
    }
    return insuranceUrl;
  }

  // 3.6. 【專車接送與包車 (transfer / private-transfer / chauffeur)】
  // 繁中跳轉 Klook / Trip.com，英文跳轉 GetYourGuide 帶入專屬分潤參數
  if (['transfer', 'private-transfer', 'chauffeur'].includes(t)) {
    if (lang === 'zh') {
      if (options.platform === 'trip') {
        const tripKw = kwZh || '冰島機場接送';
        let tripUrl = `https://tw.trip.com/things-to-do/detail/search?keyword=${encodeURIComponent(tripKw)}`;
        if (AFFILIATE_CONFIG.tripParams) {
          tripUrl = appendQueryParams(tripUrl, AFFILIATE_CONFIG.tripParams);
        }
        return tripUrl;
      }
      const klookKw = kwZh || '冰島包車';
      return `https://www.klook.com/zh-TW/search/result/?query=${encodeURIComponent(klookKw)}`;
    }
    const gygQuery = kwEn || 'KEF Airport Private Transfer';
    return `https://www.getyourguide.com/s/?q=${encodeURIComponent(gygQuery).replace(/%20/g, '+')}&partner_id=${AFFILIATE_CONFIG.gygPartnerId}&utm_medium=${AFFILIATE_CONFIG.gygMedium}`;
  }

  // 3. 【自駕租車與 4x4 越野車 (car / rental / 4x4 / drive)】
  // 統一導向 DiscoverCars 冰島雷克雅維克 / KEF 機場比價頁（預留 DiscoverCars Affiliate ID 變數）
  if (['car', 'campervan', 'rental', '4x4', 'drive'].includes(t)) {
    let carUrl = 'https://www.discovercars.com/iceland/reykjavik';
    if (AFFILIATE_CONFIG.discoverCarsAffId) {
      const affParam = AFFILIATE_CONFIG.discoverCarsAffId.includes('=')
        ? AFFILIATE_CONFIG.discoverCarsAffId
        : `a_aid=${AFFILIATE_CONFIG.discoverCarsAffId}`;
      carUrl = appendQueryParams(carUrl, affParam);
    }
    return carUrl;
  }

  // 3. 【機票與中停航線 (flight / airline / airfare)】
  // 統一導向 Skyscanner 或 Google Flights 雷克雅維克（KEF）航線比價
  if (['flight', 'airline', 'airfare'].includes(t)) {
    if (options.engine === 'google') {
      let gUrl = 'https://www.google.com/travel/flights?q=flights+to+KEF';
      if (AFFILIATE_CONFIG.googleFlightsParams) {
        gUrl = appendQueryParams(gUrl, AFFILIATE_CONFIG.googleFlightsParams);
      }
      return gUrl;
    }
    let skyscannerUrl = 'https://www.skyscanner.com/transport/flights/to/kef/';
    if (kwEn && kwEn.length === 3 && /^[A-Za-z]{3}$/.test(kwEn)) {
      skyscannerUrl = `https://www.skyscanner.com/transport/flights/${encodeURIComponent(kwEn.toLowerCase())}/kef/`;
    }
    if (AFFILIATE_CONFIG.skyscannerParams) {
      skyscannerUrl = appendQueryParams(skyscannerUrl, AFFILIATE_CONFIG.skyscannerParams);
    }
    return skyscannerUrl;
  }

  // 4. 【體驗與探險行程 (activity / tour / spa / aurora / glacier / expedition - 預設)】
  // 統一導向 GetYourGuide 官方搜尋或直連商品頁，全面綁定已開通的專屬分潤參數
  const gygQuery = kwEn || kwZh || 'Iceland Tours';
  const gygHost = (lang === 'zh') ? 'https://www.getyourguide.com/zh-tw/s/' : 'https://www.getyourguide.com/s/';
  const gygParams = `partner_id=${AFFILIATE_CONFIG.gygPartnerId}&utm_medium=${AFFILIATE_CONFIG.gygMedium}`;
  return `${gygHost}?q=${encodeURIComponent(gygQuery).replace(/%20/g, '+')}&${gygParams}`;
}

/**
 * 輔助函式：輸出乾淨無外框的北歐極簡文內文字超連結 HTML
 * @param {string} label - 顯示文字標籤（例如 "索爾黑馬冰川健行"、"維克鎮景觀飯店"）
 * @param {'activity' | 'tour' | 'spa' | 'hotel' | 'car' | 'flight'} type - 類別
 * @param {string} keywordEn - 英文關鍵字
 * @param {string} keywordZh - 中文關鍵字
 * @param {object} [options] - 包含自訂 class、title、theme ('dark'|'light') 或 lang
 * @returns {string} HTML <a> 標籤字串
 */
function renderInlineLink(label, type, keywordEn, keywordZh, options = {}) {
  const url = getAffiliateUrl(type, keywordEn, keywordZh, options);
  const titleAttr = options.title ? ` title="${options.title}"` : '';
  const customClass = options.className || '';
  
  // 支援深色主題 (如 glass-dark) 或預設北歐極簡文字底線樣式
  const baseClass = options.theme === 'dark'
    ? "inline-flex items-center gap-0.5 font-medium text-cyan-300 underline decoration-cyan-400/50 underline-offset-4 hover:text-cyan-100 hover:decoration-cyan-300 transition-colors"
    : "inline-flex items-center gap-0.5 font-medium text-[#0e2439] underline decoration-sky-600/50 underline-offset-4 hover:text-sky-700 hover:decoration-sky-700 transition-colors";
  
  const finalClass = customClass ? `${baseClass} ${customClass}` : baseClass;
  const cleanLabel = (label || '').replace(/[\s\u2197\u2192]+$/, '');

  return `<a href="${url}" target="_blank" rel="noopener noreferrer"${titleAttr} class="${finalClass}">${cleanLabel}</a>`;
}

/**
 * 自動掃描與文內文字連結綁定函式 (bindAffiliateTextLinks)
 * 掃描頁面內帶有 data-aff-type 的元素，自動綁定分流網址與乾淨底線樣式
 * @param {HTMLElement|Document} [root=document] - 掃描根節點
 */
function bindAffiliateTextLinks(root = document) {
  if (!root || typeof root.querySelectorAll !== 'function') return;

  const elements = root.querySelectorAll('[data-aff-type]');
  const isEn = getActiveLang() === 'en';

  elements.forEach(el => {
    const type = el.getAttribute('data-aff-type') || 'activity';
    const kwEn = el.getAttribute('data-aff-en') || '';
    const kwZh = el.getAttribute('data-aff-zh') || '';
    const labelEn = el.getAttribute('data-aff-label-en') || kwEn;
    const labelZh = el.getAttribute('data-aff-label-zh') || kwZh;

    const url = getAffiliateUrl(type, kwEn, kwZh);
    const targetLabel = isEn ? (labelEn || el.textContent.trim()) : (labelZh || el.textContent.trim());
    const cleanLabel = (targetLabel || '').replace(/[\s\u2197\u2192]+$/, '');

    if (el.tagName.toLowerCase() === 'a') {
      el.setAttribute('href', url);
      el.setAttribute('target', '_blank');
      el.setAttribute('rel', 'noopener noreferrer');
      
      const isDark = el.classList.contains('theme-dark') || el.closest('.glass-dark') !== null || el.closest('#hot-springs-section') !== null;
      if (!el.classList.contains('inline-flex')) {
        el.classList.add('inline-flex', 'items-center', 'gap-0.5', 'font-medium', 'underline', 'underline-offset-4', 'transition-colors');
        if (isDark) {
          el.classList.add('text-cyan-300', 'decoration-cyan-400/50', 'hover:text-cyan-100', 'hover:decoration-cyan-300');
        } else {
          el.classList.add('text-[#0e2439]', 'decoration-sky-600/50', 'hover:text-sky-700', 'hover:decoration-sky-700');
        }
      }
      
      if (!el.getAttribute('data-aff-keep-content')) {
        el.textContent = cleanLabel;
      }
    } else {
      const isDark = el.classList.contains('theme-dark') || el.closest('.glass-dark') !== null || el.closest('#hot-springs-section') !== null;
      const theme = isDark ? 'dark' : 'light';
      el.innerHTML = renderInlineLink(targetLabel, type, kwEn, kwZh, { theme });
    }
  });
}

// 支援全域掛載與自動監聽
if (typeof window !== 'undefined') {
  window.AFFILIATE_CONFIG = AFFILIATE_CONFIG;
  window.TRIP_AFFILIATE_QUERY = TRIP_AFFILIATE_QUERY;
  window.getAffiliateUrl = getAffiliateUrl;
  window.getTripHotelUrl = getTripHotelUrl;
  window.renderInlineLink = renderInlineLink;
  window.bindAffiliateTextLinks = bindAffiliateTextLinks;
  window.AffiliateRouter = {
    CONFIG: AFFILIATE_CONFIG,
    getUrl: getAffiliateUrl,
    getTripHotelUrl: getTripHotelUrl,
    renderInlineLink: renderInlineLink,
    bindAll: bindAffiliateTextLinks
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => bindAffiliateTextLinks());
    } else {
      bindAffiliateTextLinks();
    }
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    AFFILIATE_CONFIG,
    TRIP_AFFILIATE_QUERY,
    getAffiliateUrl,
    getTripHotelUrl,
    renderInlineLink,
    bindAffiliateTextLinks
  };
}
