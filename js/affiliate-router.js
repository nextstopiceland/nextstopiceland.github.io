/**
 * 全站共用分潤自動分流與超連結渲染模組
 * All-in-One Global Affiliate Router & In-Text Link Engine
 * 專為歐美與全球高端探險客群配置
 * 核心合作夥伴：GetYourGuide (Partner ID: OP5GPUI) / Booking.com / DiscoverCars / Skyscanner / Google Flights
 */

// 1. 全域分潤設定檔
// 全域分潤直連對照表 (AFFILIATE_LINKS)
const AFFILIATE_LINKS = {
  airalo: "https://airalo.tpk.lu/PPPaQvcZ",
  saily: "https://saily.tpk.lu/3CCy5L7C",
  yesim: "https://yesim.tpk.lu/uMFlbh7Z",
  goCampers: "https://www.gocampers.is/?ref=himydream",
  goCarRental: "https://www.gocarrental.is/?ref=himydream",
  goRentals: "https://www.gorentals.is/?ref=himydream",
  campervanPlanet: "https://www.campervanplanet.com/iceland-rv-rental",
  discoverCars: "https://discovercars.tpk.lu/sUldB222",
  hotels: "https://www.booking.com/searchresults.html?ss=Iceland&label=iceland_travel",
  expedia: "https://expedia.tpk.lu/64QomGwo",
  viator: "https://www.getyourguide.com/s/?q=Iceland+Tours&partner_id=OP5GPUI&utm_medium=online_publisher",
  tripadvisor: "https://tripadvisor.tpk.lu/EaPQmZiF",
  kkday: "https://kkday.tpk.lu/SZ7kd8Gl"
};

const AFFILIATE_CONFIG = {
  // 1. GetYourGuide 官方合作夥伴 ID（已開通分潤追蹤碼）
  gygPartnerId: "OP5GPUI",
  gygMedium: "online_publisher",

  // 2. Booking.com 官方聯盟合作變數（預留填入例如 "aid=XXXXXXX" 或 "XXXXXXX"）
  bookingAid: "",

  // 3. DiscoverCars 官方租車與露營車聯盟變數（預留填入例如 "aff_id=XXXXXXX" 或 "a_aid=XXXXXXX"）
  discoverCarsAffId: "",

  // 4. 露營車與租車專屬聯盟變數 (Go Campers / Go Car Rental / Go Rentals)
  goCampers: "https://www.gocampers.is/?ref=himydream",
  goCarRental: "https://www.gocarrental.is/?ref=himydream",
  goRentals: "https://www.gorentals.is/?ref=himydream",
  campervanAffParams: "ref=himydream",
  campervanPlanet: "https://www.gocampers.is/?ref=himydream",

  // 5. RentalCover / 車險聯盟變數（預留填入 RentalCover Affiliate ID 或參數，例如 "aff_id=XXXXXXX"）
  rentalCoverAffParams: "",
  insuranceAffParams: "",

  // 6. Skyscanner / Google Flights 機票搜尋與比價追蹤參數（預留）
  skyscannerParams: "",
  googleFlightsParams: "",

  // 5. 其他平台（向後相容）
  tripParams: ""
};

// Trip.com 飯店分潤專屬參數（已帶入專屬聯盟參數 Allianceid=15214&sid=1209576）
let TRIP_AFFILIATE_QUERY = 'Allianceid=15214&sid=1209576';

// Trip.com 冰島冰川與冰洞體驗專屬分潤連結（Allianceid=15214&sid=1209576）
const TRIP_GLACIER_LINKS = {
  skaftafell: "https://tw.trip.com/global-search/searchlist/search/?keyword=%E7%93%A6%E7%89%B9%E7%B4%8D%E5%86%B0%E5%8E%9F%20Skaftafell&Allianceid=15214&sid=1209576",
  detail114372473: "https://tw.trip.com/things-to-do/detail/114372473?Allianceid=15214&sid=1209576",
  solheimajokull: "https://tw.trip.com/global-search/searchlist/search/?keyword=%E7%B4%A2%E7%88%BE%E9%BB%91%E9%A6%AC%E5%86%B0%E5%B7%9D&Allianceid=15214&sid=1209576",
  langjokull: "https://tw.trip.com/global-search/searchlist/search/?keyword=%E6%9C%97%E6%A0%BC%E5%86%B0%E5%B7%9D&Allianceid=15214&sid=1209576",
  katlaIceCave: "https://tw.trip.com/global-search/searchlist/search/?keyword=%E5%8D%A1%E7%89%B9%E6%8B%89%E7%81%AB%E5%B1%B1%E5%86%B0%E6%B4%9E&Allianceid=15214&sid=1209576",
  snaefellsjokull: "https://tw.trip.com/global-search/searchlist/search/?keyword=%E6%96%AF%E5%A5%88%E5%B1%B1%E5%86%B0%E5%B7%9D&Allianceid=15214&sid=1209576"
};

// Trip.com 冰島全區飯店搜尋分潤總覽頁（Allianceid=15214&sid=1209576）
const TRIP_ICELAND_ALL_URL = "https://tw.trip.com/hotels/list?countryId=22&destName=%E5%86%B0%E5%B3%B6&searchWord=%E5%86%B0%E5%B3%B6&searchType=C&optionId=22&curr=TWD&locale=zh-TW&Allianceid=15214&sid=1209576";

// Trip.com 8 大頂級極光小屋專屬直達分潤連結（Allianceid=15214&sid=1209576）
// 冰島極地探索 8 大自然奇觀專屬分潤直達連結（無日期、帶入專屬分潤參數）
const ARCTIC_EXPEDITION_LINKS = {
  gullfossGeysir: {
    tour: "https://www.getyourguide.com/s/?q=Iceland+Golden+Circle+Day+Tour&partner_id=OP5GPUI&utm_medium=online_publisher",
    charter: "https://tw.trip.com/global-search/searchlist/search/?keyword=%E5%86%B0%E5%B3%B6%E9%BB%83%E9%87%91%E5%9C%88%E5%8C%85%E8%BB%8A&Allianceid=15214&sid=1209576"
  },
  seljalandsfossWaterfall: {
    tour: "https://www.getyourguide.com/s/?q=Iceland+South+Coast+Waterfalls+Day+Tour&partner_id=OP5GPUI&utm_medium=online_publisher",
    charter: "https://tw.trip.com/global-search/searchlist/search/?keyword=%E5%86%B0%E5%B3%B6%E5%8D%97%E5%B2%B8%E5%8C%85%E8%BB%8A&Allianceid=15214&sid=1209576"
  },
  skogafossWaterfall: {
    tour: "https://tw.trip.com/global-search/searchlist/search/?keyword=%E7%93%A6%E7%89%B9%E7%B4%8D%E5%86%B0%E5%8E%9F%20Skaftafell&Allianceid=15214&sid=1209576",
    hotel: "https://www.booking.com/searchresults.html?ss=Skogar%2C+Iceland&label=iceland_travel"
  },
  reynisfjaraBlackBeach: {
    tour: "https://tw.trip.com/global-search/searchlist/search/?keyword=%E7%B6%AD%E5%85%8B%E9%BB%91%E6%B2%99%E7%81%98&Allianceid=15214&sid=1209576",
    hotel: "https://www.booking.com/searchresults.html?ss=Vik%2C+Iceland&label=iceland_travel"
  },
  jokulsarlonDiamondBeach: {
    tour: "https://tw.trip.com/global-search/searchlist/search/?keyword=%E5%82%91%E5%8F%A4%E6%B2%99%E9%BE%8D%E5%86%B0%E6%B2%B3%E6%B9%96&Allianceid=15214&sid=1209576",
    charter: "https://tw.trip.com/global-search/searchlist/search/?keyword=%E5%82%91%E5%8F%A4%E6%B2%99%E9%BE%8D%E5%86%B0%E6%B2%B3%E6%B9%96%E5%8C%85%E8%BB%8A&Allianceid=15214&sid=1209576"
  },
  fagradalsfjallVolcano: {
    tour: "https://www.getyourguide.com/s/?q=Fagradalsfjall+Volcano+Hike+Tour&partner_id=OP5GPUI&utm_medium=online_publisher",
    charter: "https://tw.trip.com/global-search/searchlist/search/?keyword=%E9%9B%B7%E5%85%8B%E9%9B%85%E7%B6%AD%E5%85%8B%E5%8C%85%E8%BB%8A&Allianceid=15214&sid=1209576"
  },
  vestmannaeyjarVolcanoIsland: {
    tour: "https://www.getyourguide.com/s/?q=Westman+Islands+Vestmannaeyjar+Tour&partner_id=OP5GPUI&utm_medium=online_publisher",
    hotel: "https://www.booking.com/searchresults.html?ss=Hella%2C+Iceland&label=iceland_travel"
  },
  dettifossDiamondCircle: {
    tour: "https://www.getyourguide.com/s/?q=Diamond+Circle+Dettifoss+Tour+Akureyri&partner_id=OP5GPUI&utm_medium=online_publisher",
    charter: "https://tw.trip.com/global-search/searchlist/search/?keyword=%E9%98%BF%E5%85%8B%E9%9B%B7%E9%87%8C%E5%8C%85%E8%BB%8A&Allianceid=15214&sid=1209576"
  }
};

// Booking.com 4 大極光旅宿專屬直達分潤搜尋連結
const BOOKING_AURORA_LODGE_LINKS = {
  panoramaGlassLodge: "https://www.booking.com/searchresults.html?ss=Panorama+Glass+Lodge%2C+Hella%2C+Iceland&label=iceland_travel",
  theRetreatBlueLagoon: "https://www.booking.com/searchresults.html?ss=The+Retreat+at+Blue+Lagoon+Iceland&label=iceland_travel",
  torfhusRetreat: "https://www.booking.com/searchresults.html?ss=Torfhus+Retreat%2C+Selfoss%2C+Iceland&label=iceland_travel",
  bubble5MillionStar: "https://www.booking.com/searchresults.html?ss=Buubble+Hotel&label=iceland_travel"
};

// Trip.com 8 大頂級極光小屋專屬直達分潤連結（Allianceid=15214&sid=1209576）
const TRIP_AURORA_LODGE_LINKS = {
  panoramaGlassLodge: "https://tw.trip.com/hotels/list?keyword=Panorama%20Glass%20Lodge%20Iceland&curr=TWD&locale=zh-TW&Allianceid=15214&sid=1209576",
  theRetreatBlueLagoon: "https://tw.trip.com/hotels/list/searchresults?Allianceid=15214&sid=1209576&hotelid=3643752&city=9704&locale=zh_tw&curr=TWD",
  torfhusRetreat: "https://tw.trip.com/hotels/detail/?cityId=711323&hotelId=136243451&curr=TWD&locale=zh-TW&Allianceid=15214&sid=1209576",
  bubble5MillionStar: "https://tw.trip.com/hotels/list?keyword=5%20Million%20Star%20Hotel%20Iceland&curr=TWD&locale=zh-TW&Allianceid=15214&sid=1209576",
  ionAdventureHotel: "https://tw.trip.com/hotels/detail/?cityId=711323&hotelId=2548531&curr=TWD&locale=zh-TW&Allianceid=15214&sid=1209576",
  hotelRanga: "https://tw.trip.com/hotels/detail/?cityId=711331&hotelId=133349616&curr=TWD&locale=zh-TW&Allianceid=15214&sid=1209576",
  fosshotelGlacierLagoon: TRIP_ICELAND_ALL_URL,
  hotelHusafell: "https://tw.trip.com/hotels/detail/?cityId=711261&hotelId=9712235&curr=TWD&locale=zh-TW&Allianceid=15214&sid=1209576"
};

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
  // 統一導向 Hotels.com 專屬分潤短鏈
  if (['hotel', 'stay', 'cabin', 'cottage', 'accommodation'].includes(t)) {
    return 'https://www.booking.com/searchresults.html?ss=Iceland&label=iceland_travel';
  }

  // 2. 【露營車自駕與專屬方案 (campervan / motorhome / camper / gocampers)】
  if (['campervan', 'motorhome', 'camper', 'gocampers'].includes(t)) {
    return 'https://www.gocampers.is/?ref=himydream';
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
  // 導向冰島權威租車與專車比價（DiscoverCars / Trip.com），英文跳轉 GetYourGuide 帶入專屬分潤參數
  if (['transfer', 'private-transfer', 'chauffeur'].includes(t)) {
    if (lang === 'zh') {
      if (options.platform === 'trip') {
        const tripKw = kwZh || '冰島機場接送';
        let tripUrl = `https://tw.trip.com/global-search/searchlist/search/?keyword=${encodeURIComponent(tripKw)}&Allianceid=15214&sid=1209576`;
        if (AFFILIATE_CONFIG.tripParams) {
          tripUrl = appendQueryParams(tripUrl, AFFILIATE_CONFIG.tripParams);
        }
        return tripUrl;
      }
      return 'https://discovercars.tpk.lu/sUldB222';
    }
    const gygQuery = kwEn || 'KEF Airport Private Transfer';
    return `https://www.getyourguide.com/s/?q=${encodeURIComponent(gygQuery).replace(/%20/g, '+')}&partner_id=${AFFILIATE_CONFIG.gygPartnerId}&utm_medium=${AFFILIATE_CONFIG.gygMedium}`;
  }

  // 3. 【自駕租車與 4x4 越野車 (car / rental / 4x4 / drive)】
  if (['car', 'rental', '4x4', 'drive'].includes(t)) {
    return 'https://discovercars.tpk.lu/sUldB222';
  }

  // 3.1 【機票與中停航線 (flight / airline / airfare)】
  // 統一導向 Expedia 專屬分潤短鏈（替代 Skyscanner）
  if (['flight', 'airline', 'airfare'].includes(t)) {
    return 'https://expedia.tpk.lu/64QomGwo';
  }

  // 3.2 【歐美包車 / 多日團 (charter / private-tour / viator)】
  if (['charter', 'private-tour', 'viator'].includes(t)) {
    return 'https://www.getyourguide.com/s/?q=Iceland+Tours&partner_id=OP5GPUI&utm_medium=online_publisher';
  }

  // 3.3 【國際 eSIM 網卡 (airalo / saily / yesim / esim / sim)】
  if (t === 'airalo') {
    return (typeof resolveIcelandPartnerUrl === 'function' && resolveIcelandPartnerUrl('airalo')) || AFFILIATE_LINKS.airalo;
  }
  if (t === 'saily') {
    return (typeof resolveIcelandPartnerUrl === 'function' && resolveIcelandPartnerUrl('saily')) || AFFILIATE_LINKS.saily;
  }
  if (t === 'yesim') {
    return (typeof resolveIcelandPartnerUrl === 'function' && resolveIcelandPartnerUrl('yesim')) || AFFILIATE_LINKS.yesim;
  }
  if (['esim', 'sim'].includes(t)) {
    if (options.provider && AFFILIATE_LINKS[options.provider]) {
      return AFFILIATE_LINKS[options.provider];
    }
    return (typeof resolveIcelandPartnerUrl === 'function' && resolveIcelandPartnerUrl('airalo')) || AFFILIATE_LINKS.airalo;
  }

  // 3.4 【點對點交通 / 渡輪 (transit / ferry / 12go)】
  if (['transit', 'ferry', '12go'].includes(t)) {
    return 'https://12go.tpk.lu/HJqlAUCV';
  }

  // 3.5 【全球評價比價 (review / tripadvisor)】
  if (['review', 'tripadvisor'].includes(t)) {
    return 'https://tripadvisor.tpk.lu/EaPQmZiF';
  }

  // 3.6 【亞洲體驗 / 票券 (kkday)】
  if (['kkday'].includes(t)) {
    return 'https://kkday.tpk.lu/SZ7kd8Gl';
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
  window.TRIP_GLACIER_LINKS = TRIP_GLACIER_LINKS;
  window.TRIP_ICELAND_ALL_URL = TRIP_ICELAND_ALL_URL;
  window.ARCTIC_EXPEDITION_LINKS = ARCTIC_EXPEDITION_LINKS;
  window.BOOKING_AURORA_LODGE_LINKS = BOOKING_AURORA_LODGE_LINKS;
  window.TRIP_AURORA_LODGE_LINKS = TRIP_AURORA_LODGE_LINKS;
  window.getAffiliateUrl = getAffiliateUrl;
  window.getTripHotelUrl = getTripHotelUrl;
  window.renderInlineLink = renderInlineLink;
  window.bindAffiliateTextLinks = bindAffiliateTextLinks;
  window.AffiliateRouter = {
    CONFIG: AFFILIATE_CONFIG,
    TRIP_GLACIER_LINKS: TRIP_GLACIER_LINKS,
    TRIP_ICELAND_ALL_URL: TRIP_ICELAND_ALL_URL,
    ARCTIC_EXPEDITION_LINKS: ARCTIC_EXPEDITION_LINKS,
    BOOKING_AURORA_LODGE_LINKS: BOOKING_AURORA_LODGE_LINKS,
    TRIP_AURORA_LODGE_LINKS: TRIP_AURORA_LODGE_LINKS,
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
    TRIP_GLACIER_LINKS,
    TRIP_ICELAND_ALL_URL,
    ARCTIC_EXPEDITION_LINKS,
    BOOKING_AURORA_LODGE_LINKS,
    TRIP_AURORA_LODGE_LINKS,
    getAffiliateUrl,
    getTripHotelUrl,
    renderInlineLink,
    bindAffiliateTextLinks
  };
}
