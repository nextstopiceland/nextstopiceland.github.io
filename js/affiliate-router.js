/**
 * 全站共用分潤自動分流與超連結渲染模組
 * All-in-One Global Affiliate Router & In-Text Link Engine
 * 專為歐美與全球高端探險客群配置
 * 核心合作夥伴：GetYourGuide (Partner ID: OP5GPUI) / Booking.com / DiscoverCars / Google Flights
 */

// 1. 全域分潤設定檔（來源標記 Sub ID: iceland）
// 全域分潤直連對照表 (AFFILIATE_LINKS)
const AFFILIATE_LINKS = {
  booking: "https://booking.tpk.lu/qRvIBvba",
  trip: "https://trip.tpk.lu/RWP6CDNv",
  tripFlights: "https://trip.tpk.lu/MNHzbzCf",
  tripAuroraCruise: "https://www.trip.com/things-to-do/list?pagetype=city&keyword=%E9%9B%B7%E5%85%8B%E9%9B%85%E7%B6%AD%E5%85%8B%E6%A5%B5%E5%85%89%E9%81%8A%E8%88%B9&Allianceid=15214&sid=1209576",
  viator: "https://viator.tpk.lu/KrJ8bIUq",
  expedia: "https://expedia.tpk.lu/PTbOX3Xd",
  getyourguide: "https://www.getyourguide.com/s/?q=Iceland&partner_id=OP5GPUI&utm_medium=online_publisher",
  klook: "https://klook.tpk.lu/EkxDQluo",
  yesim: "https://yesim.tpk.lu/uxKeJN2v",
  discovercars: "https://discovercars.tpk.lu/4aAHhYDx",
  airalo: "https://airalo.tpk.lu/PPPaQvcZ",
  tripEsim: "https://trip.tpk.lu/DryyaJzj",
  klookEsim: "https://klook.tpk.lu/4PYLPC8Z",
  wegotrip: "https://wegotrip.tpk.lu/E7qXXs9u",
  saily: "https://saily.tpk.lu/3CCy5L7C",
  goCampers: "https://www.gocampers.is/?ref=himydream",
  goCarRental: "https://www.gocarrental.is/?ref=himydream",
  goRentals: "https://www.gorentals.is/?ref=himydream",
  campervanPlanet: "https://www.campervanplanet.com/iceland-rv-rental",
  // 向後相容別名
  discoverCars: "https://discovercars.tpk.lu/4aAHhYDx",
  hotels: "https://booking.tpk.lu/qRvIBvba",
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

// Trip.com 冰島冰川與冰洞體驗專屬分潤連結（Sub ID: iceland）
const TRIP_GLACIER_LINKS = {
  skaftafell: "https://trip.tpk.lu/RWP6CDNv",
  detail114372473: "https://trip.tpk.lu/RWP6CDNv",
  solheimajokull: "https://trip.tpk.lu/RWP6CDNv",
  langjokull: "https://trip.tpk.lu/RWP6CDNv",
  katlaIceCave: "https://trip.tpk.lu/RWP6CDNv",
  snaefellsjokull: "https://trip.tpk.lu/RWP6CDNv"
};

// Trip.com 冰島全區飯店搜尋分潤總覽頁（Sub ID: iceland）
const TRIP_ICELAND_ALL_URL = "https://trip.tpk.lu/RWP6CDNv";

// 冰島極地探索 8 大自然奇觀專屬分潤直達連結（Sub ID: iceland）
const ARCTIC_EXPEDITION_LINKS = {
  gullfossGeysir: {
    tour: "https://www.getyourguide.com/s/?q=Iceland+Golden+Circle+Day+Tour&partner_id=OP5GPUI&utm_medium=online_publisher",
    charter: "https://trip.tpk.lu/RWP6CDNv"
  },
  seljalandsfossWaterfall: {
    tour: "https://www.getyourguide.com/s/?q=Iceland+South+Coast+Waterfalls+Day+Tour&partner_id=OP5GPUI&utm_medium=online_publisher",
    charter: "https://trip.tpk.lu/RWP6CDNv"
  },
  skogafossWaterfall: {
    tour: "https://trip.tpk.lu/RWP6CDNv",
    hotel: "https://booking.tpk.lu/qRvIBvba"
  },
  reynisfjaraBlackBeach: {
    tour: "https://trip.tpk.lu/RWP6CDNv",
    hotel: "https://booking.tpk.lu/qRvIBvba"
  },
  jokulsarlonDiamondBeach: {
    tour: "https://trip.tpk.lu/RWP6CDNv",
    charter: "https://trip.tpk.lu/RWP6CDNv"
  },
  fagradalsfjallVolcano: {
    tour: "https://www.getyourguide.com/s/?q=Fagradalsfjall+Volcano+Hike+Tour&partner_id=OP5GPUI&utm_medium=online_publisher",
    charter: "https://trip.tpk.lu/RWP6CDNv"
  },
  vestmannaeyjarVolcanoIsland: {
    tour: "https://www.getyourguide.com/s/?q=Westman+Islands+Vestmannaeyjar+Tour&partner_id=OP5GPUI&utm_medium=online_publisher",
    hotel: "https://booking.tpk.lu/qRvIBvba"
  },
  dettifossDiamondCircle: {
    tour: "https://www.getyourguide.com/s/?q=Diamond+Circle+Dettifoss+Tour+Akureyri&partner_id=OP5GPUI&utm_medium=online_publisher",
    charter: "https://trip.tpk.lu/RWP6CDNv"
  }
};

// Booking.com 4 大極光旅宿專屬直達分潤搜尋連結（Sub ID: iceland）
const BOOKING_AURORA_LODGE_LINKS = {
  panoramaGlassLodge: "https://booking.tpk.lu/qRvIBvba",
  theRetreatBlueLagoon: "https://booking.tpk.lu/qRvIBvba",
  torfhusRetreat: "https://booking.tpk.lu/qRvIBvba",
  bubble5MillionStar: "https://booking.tpk.lu/qRvIBvba"
};

// Trip.com 冰島「亞洲精選」4 大熱門行程專屬分潤連結（Allianceid=15214&sid=1209576）
const TRIP_ASIA_TOUR_LINKS = {
  southCoastWaterfallsBlackBeach: "https://tw.trip.com/global-search/searchlist/search/?keyword=%E5%86%B0%E5%B3%B6%E5%8D%97%E5%B2%B8%E7%80%91%E5%B8%83%E8%88%87%E9%BB%91%E6%B2%99%E7%81%98%E4%B8%80%E6%97%A5%E9%81%8A&Allianceid=15214&sid=1209576",
  skaftafellGlacierHike: "https://tw.trip.com/global-search/searchlist/search/?keyword=%E6%96%AF%E5%8D%A1%E5%A4%AB%E5%A1%94%E5%B1%B1%E5%86%B0%E5%B7%9D%E5%81%A5%E8%A1%8C&Allianceid=15214&sid=1209576",
  goldenCircleDayTour: "https://tw.trip.com/things-to-do/detail/106090753?Allianceid=15214&sid=1209576",
  winterSouthCoast3DayIceCaveAurora: "https://tw.trip.com/global-search/searchlist/search/?keyword=%E8%97%8D%E5%86%B0%E6%B4%9E%EF%BC%8B%E5%86%B0%E6%B2%B3%E6%B9%96%EF%BC%8B%E6%A5%B5%E5%85%89&Allianceid=15214&sid=1209576"
};

// Trip.com 8 大頂級極光小屋專屬直達分潤連結（無日期、鎖定冰島/繁中/台幣，Allianceid=15214&sid=1209576）
const TRIP_AURORA_LODGE_LINKS = {
  panoramaGlassLodge: "https://tw.trip.com/hotels/list?keyword=Panorama%20Glass%20Lodge%20Iceland&curr=TWD&locale=zh-TW&Allianceid=15214&sid=1209576",
  theRetreatBlueLagoon: "https://tw.trip.com/hotels/list?keyword=The%20Retreat%20at%20Blue%20Lagoon%20Iceland&curr=TWD&locale=zh-TW&Allianceid=15214&sid=1209576",
  torfhusRetreat: "https://tw.trip.com/hotels/list?flexType=1&fixedDate=0&cityId=104111&provinceId=10552&districtId=0&countryId=22&cityName=Blaskogabyggd&destName=Torfh%C3%BAs%20Retreat%2C%20Blaskogabyggd%2C%20Southern%20Region%2C%20Iceland&searchWord=Torfh%C3%BAs%20Retreat&searchType=H&optionId=78191490&searchValue=31%7C78191490*31*78191490*1&crn=1&adult=2&listFilters=29~1*29*1~2*2&curr=TWD&locale=zh-TW&Allianceid=15214&sid=1209576",
  bubble5MillionStar: "https://tw.trip.com/hotels/list?keyword=5%20Million%20Star%20Hotel%20Iceland&curr=TWD&locale=zh-TW&Allianceid=15214&sid=1209576",
  ionAdventureHotel: "https://tw.trip.com/hotels/list?flexType=1&fixedDate=0&cityId=711323&provinceId=10552&districtId=0&countryId=22&cityName=Grimsnes-%20og%20Grafningshreppur&destName=Ion%20Adventure%20Hotel%2C%20Grimsnes-%20og%20Grafningshreppur%2C%20Southern%20Region%2C%20Iceland&searchWord=Ion%20Adventure%20Hotel&searchType=H&optionId=2548531&searchValue=31%7C2548531*31*2548531*1&crn=1&adult=2&listFilters=29~1*29*1~2*2&curr=TWD&locale=zh-TW&Allianceid=15214&sid=1209576",
  hotelRanga: "https://tw.trip.com/hotels/list?flexType=1&fixedDate=0&cityId=9704&provinceId=10552&districtId=0&countryId=22&cityName=Hella&destName=Hotel%20Ranga%2C%20Hella%2C%20Southern%20Region%2C%20Iceland&searchWord=Hotel%20Ranga&searchType=H&optionId=3643752&searchValue=31%7C3643752*31*3643752*1&crn=1&adult=2&listFilters=29~1*29*1~2*2&curr=TWD&locale=zh-TW&Allianceid=15214&sid=1209576",
  fosshotelGlacierLagoon: "https://tw.trip.com/hotels/list?flexType=1&fixedDate=0&cityId=684257&provinceId=10552&districtId=0&countryId=22&cityName=Hornafjordur&destName=Fosshotel%20Glacier%20Lagoon%2C%20Hornafjordur%2C%20Southern%20Region%2C%20Iceland&searchWord=Fosshotel%20Glacier%20Lagoon&searchType=H&optionId=6652578&searchValue=31%7C6652578*31*6652578*1&crn=1&adult=2&listFilters=29~1*29*1~2*2&curr=TWD&locale=zh-TW&Allianceid=15214&sid=1209576",
  hotelHusafell: "https://tw.trip.com/hotels/list?flexType=1&fixedDate=0&cityId=711261&provinceId=10554&districtId=0&countryId=22&cityName=Borgarbyggd&destName=H%C3%B3tel%20H%C3%BAsafell%2C%20Borgarbyggd%2C%20Western%20Region%2C%20Iceland&searchWord=H%C3%B3tel%20H%C3%BAsafell&searchType=H&optionId=22645784&searchValue=31%7C22645784*31*22645784*1&crn=1&adult=2&listFilters=29~1*29*1~2*2&curr=TWD&locale=zh-TW&Allianceid=15214&sid=1209576"
};

/**
 * 取得 Trip.com 冰島飯店專屬追蹤分潤 URL（Sub ID: iceland）
 * @param {string} hotelNameEn - 飯店英文或正式官方名稱
 * @returns {string} Trip.com 專屬追蹤 URL
 */
function getTripHotelUrl(hotelNameEn) {
  return AFFILIATE_LINKS.trip;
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

  if (isArticleSurface()) {
    if (['hotel', 'stay', 'cabin', 'cottage', 'accommodation', 'booking'].includes(t)) return 'https://hotels.tpk.lu/uK6ia0Jf';
    if (['car', 'rental', '4x4', 'drive', 'discovercars', 'campervan', 'motorhome', 'camper', 'gocampers'].includes(t)) return 'https://discovercars.tpk.lu/sUldB222';
    if (['flight', 'airline', 'airfare', 'expedia'].includes(t)) return 'https://expedia.tpk.lu/64QomGwo';
    if (['yesim', 'esim', 'sim'].includes(t)) return 'https://yesim.tpk.lu/uMFlbh7Z';
    if (['charter', 'private-tour', 'viator'].includes(t)) return 'https://viator.tpk.lu/j9gLhFjQ';
    if (['transfer', 'private-transfer', 'chauffeur', 'activity', 'tour', 'spa', 'glacier', 'aurora', 'getyourguide'].includes(t)) {
      return buildGygSearchUrl(kwEn || 'Iceland tours and experiences', options.gygSpecificUrl || options.directUrl);
    }
  }

  // 若外部 options 直接傳入官方直連網址（如 Guide to Iceland / Arctic Adventures / GetYourGuide 直連）
  if (options.directUrl || options.operatorUrl || options.guideToIcelandUrl || options.arcticAdventuresUrl) {
    const direct = options.directUrl || options.operatorUrl || options.guideToIcelandUrl || options.arcticAdventuresUrl;
    if (direct.includes('getyourguide.com')) {
      return appendQueryParams(direct, `partner_id=${AFFILIATE_CONFIG.gygPartnerId}&utm_medium=${AFFILIATE_CONFIG.gygMedium}`);
    }
    return direct;
  }

  // 1. 【住宿、極光木屋與自炊公寓 (hotel / stay / cabin / cottage / booking)】
  // 統一導向 Booking 冰島專屬追蹤短鏈（Sub ID: iceland）
  if (['hotel', 'stay', 'cabin', 'cottage', 'accommodation', 'booking'].includes(t)) {
    return AFFILIATE_LINKS.booking;
  }

  // 1.5 【Trip.com 住宿與交通專屬追蹤 (trip / trip-aurora-cruise)】
  if (['trip-aurora-cruise', 'aurora-cruise'].includes(t)) {
    return AFFILIATE_LINKS.tripAuroraCruise;
  }
  if (t === 'trip') {
    return AFFILIATE_LINKS.trip;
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
        return AFFILIATE_LINKS.trip;
      }
      return AFFILIATE_LINKS.discovercars;
    }
    const gygQuery = kwEn || 'KEF Airport Private Transfer';
    return `https://www.getyourguide.com/s/?q=${encodeURIComponent(gygQuery).replace(/%20/g, '+')}&partner_id=${AFFILIATE_CONFIG.gygPartnerId}&utm_medium=${AFFILIATE_CONFIG.gygMedium}`;
  }

  // 3. 【自駕租車與 4x4 越野車 (car / rental / 4x4 / drive / discovercars)】
  if (['car', 'rental', '4x4', 'drive', 'discovercars'].includes(t)) {
    return AFFILIATE_LINKS.discovercars;
  }

  // 3.1 【機票與中停航線 (flight / airline / airfare / expedia)】
  // 統一導向 Expedia 冰島專屬追蹤短鏈（Sub ID: iceland）
  if (['flight', 'airline', 'airfare', 'expedia'].includes(t)) {
    return AFFILIATE_LINKS.expedia;
  }

  // 3.2 【歐美包車 / 多日團 (charter / private-tour / viator)】
  if (['charter', 'private-tour', 'viator'].includes(t)) {
    return AFFILIATE_LINKS.viator;
  }

  // 3.3 【國際 eSIM 網卡 (trip-esim / klook-esim / airalo / saily / yesim / esim / sim)】
  if (['trip-esim', 'tripesim'].includes(t)) {
    return AFFILIATE_LINKS.tripEsim;
  }
  if (['klook-esim', 'klookesim'].includes(t)) {
    return AFFILIATE_LINKS.klookEsim;
  }
  if (t === 'airalo') {
    return AFFILIATE_LINKS.airalo;
  }
  if (t === 'saily') {
    return AFFILIATE_LINKS.saily;
  }
  if (t === 'yesim') {
    return AFFILIATE_LINKS.yesim;
  }
  if (['esim', 'sim'].includes(t)) {
    if (options.provider && AFFILIATE_LINKS[options.provider]) {
      return AFFILIATE_LINKS[options.provider];
    }
    return AFFILIATE_LINKS.tripEsim;
  }

  // 3.4 【點對點交通 / 渡輪 (transit / ferry / 12go)】
  if (['transit', 'ferry', '12go'].includes(t)) {
    return 'https://12go.tpk.lu/HJqlAUCV';
  }

  // 3.5 【全球評價比價 (review / tripadvisor)】
  if (['review', 'tripadvisor'].includes(t)) {
    return 'https://tripadvisor.tpk.lu/EaPQmZiF';
  }

  // 3.6 【亞洲體驗 / 票券 (kkday / klook)】
  if (t === 'kkday') {
    return AFFILIATE_LINKS.kkday;
  }
  if (t === 'klook') {
    return AFFILIATE_LINKS.klook;
  }

  // 3.7 【語音導覽與特色體驗 (wegotrip / audio-guide / audio-tour)】
  if (['wegotrip', 'audio-guide', 'audio-tour'].includes(t)) {
    return AFFILIATE_LINKS.wegotrip;
  }

  // 3.8 【GetYourGuide 冰島體驗直連 (getyourguide / gyg)】
  if (t === 'getyourguide' || t === 'gyg') {
    return buildGygSearchUrl(kwEn || kwZh || 'Iceland', options.gygSpecificUrl || options.directUrl);
  }

  // 4. 【體驗與探險行程 (activity / tour / spa / aurora / glacier / expedition - 預設)】
  const gygQuery = kwEn || kwZh || 'Iceland';
  return buildGygSearchUrl(gygQuery, options.gygSpecificUrl || options.directUrl);
}

/**
 * GetYourGuide 動態搜尋深連結產生器 (Partner ID: OP5GPUI)
 * @param {string} keyword - 英文搜尋關鍵字
 * @param {string} [gygSpecificUrl] - 若已有明確設定的專屬 GetYourGuide 網址則優先使用
 * @returns {string}
 */
function buildGygSearchUrl(keyword, gygSpecificUrl) {
  if (gygSpecificUrl && typeof gygSpecificUrl === 'string' && gygSpecificUrl.trim()) {
    return gygSpecificUrl.trim().replace(/([?&]partner_id=)0P5GPUI(?=&|$)/, '$1OP5GPUI');
  }
  const q = (keyword && typeof keyword === 'string' && keyword.trim()) ? keyword.trim() : 'Iceland';
  return `https://www.getyourguide.com/s/?q=${encodeURIComponent(q)}&partner_id=${AFFILIATE_CONFIG.gygPartnerId}&utm_medium=${AFFILIATE_CONFIG.gygMedium}`;
}

function isArticleSurface() {
  return typeof window !== 'undefined' && /\/(?:articles|article-[^/]+)\.html$/i.test(window.location.pathname);
}

if (typeof window !== 'undefined') {
  window.buildGygSearchUrl = buildGygSearchUrl;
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
/**
 * 文章內文重點景點與體驗自動連結（以 GetYourGuide partner_id=OP5GPUI 為主）
 * 每篇文章對每個關鍵景點僅自動轉換首次出現的純文字，避免過度干擾閱讀
 */
const ARTICLE_LANDMARK_GYG_MAP = [
  { term: '傑古沙龍冰河湖', kw: 'Jokulsarlon Glacier Lagoon Tour Iceland' },
  { term: '水晶藍冰洞', kw: 'Vatnajokull Crystal Blue Ice Cave Tour Iceland' },
  { term: '藍冰洞', kw: 'Iceland Blue Ice Cave Tour' },
  { term: '冰川健行', kw: 'Iceland Glacier Hike Tour' },
  { term: '索爾黑馬冰川', kw: 'Solheimajokull Glacier Hike Iceland' },
  { term: '斯卡夫塔山', kw: 'Skaftafell Glacier Hike Vatnajokull' },
  { term: '黃金圈', kw: 'Iceland Golden Circle Day Tour' },
  { term: '南岸瀑布', kw: 'Iceland South Coast Waterfalls Day Tour' },
  { term: '黑沙灘', kw: 'Reynisfjara Black Sand Beach South Coast Tour' },
  { term: '冰河湖', kw: 'Jokulsarlon Glacier Lagoon Tour Iceland' },
  { term: '藍湖溫泉', kw: 'Blue Lagoon Iceland Admission Transfer' },
  { term: '天空之湖', kw: 'Sky Lagoon Iceland Admission' },
  { term: '米湖溫泉', kw: 'Myvatn Nature Baths Iceland' },
  { term: '秘密溫泉', kw: 'Secret Lagoon Iceland admission' },
  { term: '克勞馬溫泉', kw: 'Krauma Iceland admission' },
  { term: '直升機', kw: 'Iceland helicopter tour' },
  { term: '自然風光', url: 'expeditions.html' },
  { term: '自駕路線', url: 'routes-drive.html' },
  { term: '天氣路況', url: 'routes-drive.html' },
  { term: '極光預報', url: 'aurora.html' },
  { term: '冰川與溫泉', url: 'glaciers-spas.html' },
  { term: '超市', url: 'dining.html' },
  { term: '歷史文化', url: 'articles.html' },
  { term: '露營車', type: 'campervan' },
  { term: '租車比價', type: 'car' },
  { term: '機票比價', type: 'flight' },
  { term: '極光木屋', type: 'hotel' },
  { term: 'eSIM 網卡', type: 'esim' }
];

function autoLinkArticleLandmarks() {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const path = (window.location && window.location.pathname) ? window.location.pathname : '';
  if (!/article-[^/]+\.html$/i.test(path)) return;

  const containers = document.querySelectorAll('body > section p, article p, main p');
  if (!containers.length) return;

  const linkedTerms = new Set();
  containers.forEach((p) => {
    if (p.closest('header, footer, nav, #article-travel-resources, #article-faq, #article-geo-checklist, #article-bottom-esim-banner')) return;
    if (p.closest('[data-i18n], [data-en], [data-zh]')) return;
    const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT, null);
    const textNodes = [];
    let node;
    while ((node = walker.nextNode())) {
      if (node.parentElement && node.parentElement.closest('a, button, script, style, code')) continue;
      if (node.nodeValue && node.nodeValue.trim().length > 1) textNodes.push(node);
    }

    textNodes.forEach((textNode) => {
      let text = textNode.nodeValue;
      for (let i = 0; i < ARTICLE_LANDMARK_GYG_MAP.length; i++) {
        const entry = ARTICLE_LANDMARK_GYG_MAP[i];
        if (linkedTerms.has(entry.term)) continue;
        const idx = text.indexOf(entry.term);
        if (idx === -1) continue;

        linkedTerms.add(entry.term);
        const before = text.slice(0, idx);
        const after = text.slice(idx + entry.term.length);
        const frag = document.createDocumentFragment();
        if (before) frag.appendChild(document.createTextNode(before));

        const a = document.createElement('a');
        a.href = entry.url || (entry.type ? getAffiliateUrl(entry.type) : buildGygSearchUrl(entry.kw));
        if (!entry.url) {
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
        }
        a.className = 'text-cyan-300 underline underline-offset-4 decoration-cyan-400/50 hover:text-white hover:decoration-white transition-colors';
        a.textContent = entry.term;
        frag.appendChild(a);

        if (after) frag.appendChild(document.createTextNode(after));
        textNode.parentNode.replaceChild(frag, textNode);
        break;
      }
    });
  });
}

if (typeof window !== 'undefined') {
  window.AFFILIATE_LINKS = AFFILIATE_LINKS;
  window.AFFILIATE_CONFIG = AFFILIATE_CONFIG;
  window.TRIP_AFFILIATE_QUERY = TRIP_AFFILIATE_QUERY;
  window.TRIP_GLACIER_LINKS = TRIP_GLACIER_LINKS;
  window.TRIP_ICELAND_ALL_URL = TRIP_ICELAND_ALL_URL;
  window.ARCTIC_EXPEDITION_LINKS = ARCTIC_EXPEDITION_LINKS;
  window.BOOKING_AURORA_LODGE_LINKS = BOOKING_AURORA_LODGE_LINKS;
  window.TRIP_AURORA_LODGE_LINKS = TRIP_AURORA_LODGE_LINKS;
  window.TRIP_ASIA_TOUR_LINKS = TRIP_ASIA_TOUR_LINKS;
  window.getAffiliateUrl = getAffiliateUrl;
  window.getTripHotelUrl = getTripHotelUrl;
  window.renderInlineLink = renderInlineLink;
  window.bindAffiliateTextLinks = bindAffiliateTextLinks;
  window.autoLinkArticleLandmarks = autoLinkArticleLandmarks;
  window.AffiliateRouter = {
    LINKS: AFFILIATE_LINKS,
    CONFIG: AFFILIATE_CONFIG,
    TRIP_GLACIER_LINKS: TRIP_GLACIER_LINKS,
    TRIP_ICELAND_ALL_URL: TRIP_ICELAND_ALL_URL,
    ARCTIC_EXPEDITION_LINKS: ARCTIC_EXPEDITION_LINKS,
    BOOKING_AURORA_LODGE_LINKS: BOOKING_AURORA_LODGE_LINKS,
    TRIP_AURORA_LODGE_LINKS: TRIP_AURORA_LODGE_LINKS,
    getUrl: getAffiliateUrl,
    getTripHotelUrl: getTripHotelUrl,
    renderInlineLink: renderInlineLink,
    bindAll: bindAffiliateTextLinks,
    autoLinkArticleLandmarks: autoLinkArticleLandmarks
  };

  if (typeof document !== 'undefined') {
    const runInit = () => {
      bindAffiliateTextLinks();
      autoLinkArticleLandmarks();
    };
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', runInit);
    } else {
      runInit();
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
