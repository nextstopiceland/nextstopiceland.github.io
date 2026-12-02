/**
 * NEXT STOP: ICELAND — Standalone Brand Partnerships Link Configuration
 * 獨立合作品牌連結設定檔（冰島全站共用）
 *
 * 使用說明：
 * - 各品牌皆具備獨立欄位：trackingUrl（專屬追蹤網址）與 fallbackUrl（安全備援官網網址）。
 * - 解析連結時優先採用 trackingUrl；若 trackingUrl 為空字串，系統自動安全降級至 fallbackUrl。
 * - 後續開通新追蹤網址時，只需更新對應品牌的 trackingUrl 欄位即可全站同步生效。
 */
(function (globalScope) {
  'use strict';

  const ICELAND_PARTNER_CATEGORIES = [
    {
      id: 'all',
      labelZh: '全部合作品牌',
      labelEn: 'All Partners'
    },
    {
      id: 'esim',
      labelZh: '行動上網 eSIM',
      labelEn: 'Iceland eSIM'
    },
    {
      id: 'tours',
      labelZh: '行程與體驗',
      labelEn: 'Tours & Experiences'
    },
    {
      id: 'mobility',
      labelZh: '自駕與租車',
      labelEn: 'Car Rental'
    },
    {
      id: 'stays-flights',
      labelZh: '住宿與機票',
      labelEn: 'Stays & Flights'
    }
  ];

  const ICELAND_PARTNERS_CONFIG = {
    // =========================================================================
    // 1. 行動上網 eSIM（已確認專屬追蹤網址）
    // =========================================================================
    airalo: {
      id: 'airalo',
      name: 'Airalo',
      category: 'esim',
      featured: true,
      trackingUrl: 'https://airalo.tpk.lu/PPPaQvcZ',
      fallbackUrl: 'https://www.airalo.com/iceland-esim',
      badgeZh: '全球主流 eSIM',
      badgeEn: 'Global eSIM Store',
      taglineZh: '冰島單國與歐洲多國彈性流量方案',
      taglineEn: 'Flexible Iceland & Europe Data Plans',
      summaryZh: '出發前透過 App 掃描安裝，抵達凱夫拉維克機場落地即連線。提供冰島單國（Ísland）與歐洲跨國多天期流量包，方便查詢 Road.is 路況與導航。',
      summaryEn: 'Install before departure and connect immediately upon landing at KEF Airport. Offers Iceland local and regional European data plans for smooth Ring Road navigation.',
      highlightsZh: ['免換實體 SIM 卡', '支援即時 App 加購流量', '覆蓋雷克雅維克與 1 號環島公路'],
      highlightsEn: ['No physical SIM swap required', 'Instant top-up in mobile app', 'Reliable coverage along Ring Road'],
      ctaZh: '查看 Airalo 冰島 eSIM 方案',
      ctaEn: 'Explore Airalo Iceland eSIM'
    },

    saily: {
      id: 'saily',
      name: 'Saily',
      category: 'esim',
      featured: true,
      trackingUrl: 'https://saily.tpk.lu/3CCy5L7C',
      fallbackUrl: 'https://saily.com/esim-iceland/',
      badgeZh: '高資安防護 eSIM',
      badgeEn: 'Security-First eSIM',
      taglineZh: '由 Nord Security 團隊打造的冰島行動上網方案',
      taglineEn: 'Iceland eSIM Built by Nord Security',
      summaryZh: '主打簡潔介面與內建網路安全防護，一次安裝即可跨國切換方案，適合同時安排歐洲轉機與冰島環島自駕的旅人。',
      summaryEn: 'Designed for clean setup and built-in web protection. One eSIM profile works across European transit hubs and Iceland with effortless plan activation.',
      highlightsZh: ['內建網頁安全與廣告防護', '單一設定檔跨歐洲多國共用', '適合歐洲轉機接駁冰島行程'],
      highlightsEn: ['Built-in web protection features', 'Single eSIM across European hubs', 'Ideal for multi-stop Iceland trips'],
      ctaZh: '查看 Saily 冰島 eSIM 方案',
      ctaEn: 'Explore Saily Iceland eSIM'
    },

    yesim: {
      id: 'yesim',
      name: 'Yesim',
      category: 'esim',
      featured: true,
      trackingUrl: 'https://yesim.tpk.lu/uxKeJN2v',
      fallbackUrl: 'https://yesim.app/',
      badgeZh: '雙網備援 eSIM',
      badgeEn: 'Multi-Carrier eSIM',
      taglineZh: '支援冰島吃到飽與多國漫遊上網配置',
      taglineEn: 'Unlimited & Regional Data Options',
      summaryZh: '提供按日吃到飽與標準流量包選項，適合高頻率上傳極光照片、即時查詢氣象雷達或作為雙手機雙電信備援方案。',
      summaryEn: 'Offers daily unlimited and fixed data packages suited for heavy map navigation, aurora radar tracking, and dual-device connectivity backup.',
      highlightsZh: ['提供多天期高速流量方案', '適合作為極地自駕備援網路', '支援歐洲申根區跨國連線'],
      highlightsEn: ['Fixed and unlimited day plans', 'Great backup line for self-drive', 'Seamless Schengen roaming'],
      ctaZh: '查看 Yesim 冰島 eSIM 方案',
      ctaEn: 'Explore Yesim Iceland eSIM'
    },

    // =========================================================================
    // 2. 行程與體驗（已寫入 iceland 專屬追蹤短鏈）
    // =========================================================================
    getyourguide: {
      id: 'getyourguide',
      name: 'GetYourGuide',
      category: 'tours',
      featured: true,
      trackingUrl: 'https://getyourguide.tpk.lu/ZQUxsS4Q',
      fallbackUrl: 'https://www.getyourguide.com/iceland-l169025/',
      badgeZh: '極地體驗平台',
      badgeEn: 'Arctic Experiences',
      taglineZh: '藍冰洞、冰川健行、賞鯨與極光小團直訂',
      taglineEn: 'Ice Caves, Glacier Hikes & Aurora Tours',
      summaryZh: '匯集冰島在地認證嚮導團隊，多數行程提供出發前 24 小時免費取消與即時電子憑證。',
      summaryEn: 'Curated local Icelandic operators for glacier walks, crystal ice caves, and northern lights tours with flexible cancellation.',
      highlightsZh: ['多數行程 24 小時前免費取消', '支援手機電子憑證報到'],
      highlightsEn: ['24-hour free cancellation on most tours', 'Instant mobile voucher check-in'],
      ctaZh: '瀏覽 GetYourGuide 冰島行程',
      ctaEn: 'Browse GetYourGuide Iceland'
    },

    viator: {
      id: 'viator',
      name: 'Viator',
      category: 'tours',
      featured: true,
      trackingUrl: 'https://viator.tpk.lu/KrJ8bIUq',
      fallbackUrl: 'https://www.viator.com/Iceland/d55-ttd',
      badgeZh: '精選導覽行程',
      badgeEn: 'Guided Expeditions',
      taglineZh: '黃金圈、南岸多日團與高地超級吉普探險',
      taglineEn: 'Multi-Day Loops & Highland Super Jeeps',
      summaryZh: '完整收錄冰島經典一日遊、私人包車與高地越野嚮導路線，提供多元出發時段與真實旅人評價參考。',
      summaryEn: 'Extensive catalog of Iceland day trips, private drivers, and highland super jeep expeditions backed by verified traveler reviews.',
      highlightsZh: ['涵蓋私人包車與高地專團', '支援先預訂後付款方案'],
      highlightsEn: ['Private tours & highland safaris', 'Reserve now and pay later options'],
      ctaZh: '瀏覽 Viator 冰島體驗',
      ctaEn: 'Browse Viator Iceland'
    },

    klook: {
      id: 'klook',
      name: 'Klook',
      category: 'tours',
      featured: true,
      trackingUrl: 'https://klook.tpk.lu/EkxDQluo',
      fallbackUrl: 'https://www.klook.com/zh-TW/destination/co1035-iceland/',
      badgeZh: '票券與一日遊',
      badgeEn: 'Tickets & Day Trips',
      taglineZh: '藍湖與天空之湖門票、機場快線與極光小團',
      taglineEn: 'Lagoon Passes, Airport Bus & Aurora Tours',
      summaryZh: '支援繁體中文即時確認與多元行動支付，方便一站預訂冰島熱門溫泉門票、市區接駁與一日導覽行程。',
      summaryEn: 'Instant confirmation for Iceland geothermal lagoon tickets, Keflavik airport transfers, and guided day tours.',
      highlightsZh: ['電子憑證掃碼快速入場', '整合溫泉門票與機場接駁'],
      highlightsEn: ['Instant mobile voucher entry', 'Spa admissions and airport transfers'],
      ctaZh: '瀏覽 Klook 冰島票券與體驗',
      ctaEn: 'Browse Klook Iceland'
    },

    wegotrip: {
      id: 'wegotrip',
      name: 'WeGoTrip',
      category: 'tours',
      featured: false,
      trackingUrl: 'https://wegotrip.tpk.lu/E7qXXs9u',
      fallbackUrl: 'https://wegotrip.com/',
      badgeZh: '自助語音導覽',
      badgeEn: 'Self-Guided Audio Tours',
      taglineZh: '雷克雅維克漫步與冰島景點手機自助語音導覽',
      taglineEn: 'Reykjavik & Iceland Self-Guided Audio Walks',
      summaryZh: '適合自由行與自駕旅人彈性安排時間，透過手機離線語音深入認識冰島歷史、火山地質與城市文化。',
      summaryEn: 'Flexible self-guided audio tours and museum passes designed for independent travelers exploring Reykjavik and Iceland landmarks.',
      highlightsZh: ['不限出發時間隨走隨聽', '支援手機離線語音導覽'],
      highlightsEn: ['Explore at your own pace', 'Offline mobile audio narration'],
      ctaZh: '瀏覽 WeGoTrip 導覽與體驗',
      ctaEn: 'Browse WeGoTrip Guides'
    },

    kkday: {
      id: 'kkday',
      name: 'KKday',
      category: 'tours',
      featured: false,
      trackingUrl: 'https://kkday.tpk.lu/SZ7kd8Gl',
      fallbackUrl: 'https://www.kkday.com/',
      badgeZh: '中文介面體驗',
      badgeEn: 'Asia-Friendly Booking',
      taglineZh: '全繁中訂購冰島溫泉門票、機場接駁與極光團',
      taglineEn: 'Spa Admissions, Transfers & Day Tours',
      summaryZh: '熟悉的全繁體中文下單與客服體驗，適合一次安排藍湖溫泉、天空之湖、Flybus 接駁與市區一日遊。',
      summaryEn: 'Streamlined booking for geothermal lagoons, airport transfers, and Reykjavik departures with multi-currency checkout.',
      highlightsZh: ['繁體中文操作與客服支援', '多元亞洲付款方式'],
      highlightsEn: ['Localized checkout experience', 'Wide selection of day tours'],
      ctaZh: '瀏覽 KKday 冰島專區',
      ctaEn: 'Browse KKday Iceland'
    },

    // =========================================================================
    // 3. 自駕與租車（已寫入 iceland 專屬追蹤短鏈）
    // =========================================================================
    discoverCars: {
      id: 'discoverCars',
      name: 'DiscoverCars',
      category: 'mobility',
      featured: true,
      trackingUrl: 'https://discovercars.tpk.lu/4aAHhYDx',
      fallbackUrl: 'https://www.discovercars.com/iceland',
      badgeZh: '全島租車比價',
      badgeEn: 'Car Rental Comparison',
      taglineZh: '凱夫拉維克機場 4x4 越野車與冬季釘胎透明比價',
      taglineEn: 'KEF Airport 4x4 & Winter Vehicle Comparison',
      summaryZh: '一次比較冰島在地與國際租車品牌價格、保險條款與機場取車評分，快速鎖定四驅環島車款。',
      summaryEn: 'Compare local and international rental agencies at KEF Airport with clear insurance coverage and transparent pricing.',
      highlightsZh: ['同步比價 30 家以上冰島租車商', '清楚標示防風砂石與全險方案'],
      highlightsEn: ['Compare 30+ Iceland rental agencies', 'Clear full-coverage policy breakdown'],
      ctaZh: '前往 DiscoverCars 比價租車',
      ctaEn: 'Compare Cars on DiscoverCars'
    },

    // =========================================================================
    // 4. 住宿與機票（已寫入 iceland 專屬追蹤短鏈）
    // =========================================================================
    tripCom: {
      id: 'tripCom',
      name: 'Trip.com',
      category: 'stays-flights',
      featured: true,
      trackingUrl: 'https://trip.tpk.lu/RWP6CDNv',
      fallbackUrl: 'https://www.trip.com/',
      badgeZh: '機票與極光旅宿',
      badgeEn: 'Flights & Arctic Stays',
      taglineZh: '雷克雅維克飯店、極光木屋與跨洲轉機機票整合',
      taglineEn: 'Reykjavik Hotels, Aurora Cabins & Flights',
      summaryZh: '提供即時新台幣計價、24 小時中文客服與歐洲轉機冰島聯程查詢，適合一站規劃機票與環島旅宿。',
      summaryEn: 'Integrated search for Reykjavik hotels, countryside aurora lodges, and international flight itineraries to Keflavik.',
      highlightsZh: ['即時台幣計價與中文客服', '整合極光小屋與國際航班查詢'],
      highlightsEn: ['24/7 multilingual customer support', 'Combined hotel and flight inventory'],
      ctaZh: '查看 Trip.com 冰島住宿與航班',
      ctaEn: 'Explore Trip.com Iceland'
    },

    bookingCom: {
      id: 'bookingCom',
      name: 'Booking.com',
      category: 'stays-flights',
      featured: true,
      trackingUrl: 'https://booking.tpk.lu/qRvIBvba',
      fallbackUrl: 'https://www.booking.com/country/is.html',
      badgeZh: '環島旅宿庫存',
      badgeEn: 'Iceland Lodging Network',
      taglineZh: '涵蓋南岸小鎮木屋、農場民宿與雷市精品設計旅店',
      taglineEn: 'Cottages, Farmstays & Boutique Hotels',
      summaryZh: '冰島郊區與東部峽灣小鎮房源最齊全的訂房平台之一，多數房型支援免費取消以因應極地天氣調整行程。',
      summaryEn: 'Comprehensive coverage of remote Ring Road cottages, farmstays, and Reykjavik hotels with flexible cancellation filters.',
      highlightsZh: ['偏遠小鎮與自炊木屋房源齊全', '便於篩選免費停車與廚房設備'],
      highlightsEn: ['Extensive remote countryside inventory', 'Easy filters for kitchens & free parking'],
      ctaZh: '搜尋 Booking.com 冰島住宿',
      ctaEn: 'Search Iceland on Booking.com'
    },

    hotelsCom: {
      id: 'hotelsCom',
      name: 'Hotels.com',
      category: 'stays-flights',
      featured: false,
      trackingUrl: '',
      fallbackUrl: 'https://www.hotels.com/',
      badgeZh: '精選飯店訂房',
      badgeEn: 'Curated Hotel Stays',
      taglineZh: '雷克雅維克市區飯店與冰島特色溫泉渡假村',
      taglineEn: 'City Hotels & Geothermal Resorts',
      summaryZh: '專注於品牌飯店、設計旅宿與溫泉酒店選擇，適合偏好穩定旅宿品質與會員積點回饋的旅客。',
      summaryEn: 'Focused selection of Reykjavik city hotels, geothermal spa resorts, and verified Ring Road accommodations.',
      highlightsZh: ['精選市區精品與溫泉酒店', '清楚呈現房型設施與真實住客評分'],
      highlightsEn: ['Curated city & spa hotel portfolio', 'Transparent room amenities and ratings'],
      ctaZh: '搜尋 Hotels.com 冰島飯店',
      ctaEn: 'Search Iceland on Hotels.com'
    },

    expedia: {
      id: 'expedia',
      name: 'Expedia',
      category: 'stays-flights',
      featured: false,
      trackingUrl: 'https://expedia.tpk.lu/PTbOX3Xd',
      fallbackUrl: 'https://www.expedia.com/',
      badgeZh: '國際機票與機加酒',
      badgeEn: 'Flights & Bundles',
      taglineZh: '亞洲經歐洲樞紐飛往凱夫拉維克（KEF）航班比價',
      taglineEn: 'Global Flight Search to Keflavik (KEF)',
      summaryZh: '整合歐美與北歐主流航空公司票價與轉機組合，方便比對倫敦、阿姆斯特丹、赫爾辛基或哥本哈根轉機冰島。',
      summaryEn: 'Compare international airlines and multi-leg European transit routes into Reykjavik Keflavik Airport.',
      highlightsZh: ['支援跨航司歐洲轉機組合比價', '可彈性搭配機票與住宿預訂'],
      highlightsEn: ['Multi-airline European transit comparison', 'Flexible flight and hotel combinations'],
      ctaZh: '前往 Expedia 查詢冰島機票',
      ctaEn: 'Search Flights on Expedia'
    }
  };

  /**
   * 取得指定品牌的有效外部連結（優先使用專屬追蹤網址，若未設定則使用安全備援網址）
   * @param {string} brandKey
   * @returns {string}
   */
  function resolveIcelandPartnerUrl(brandKey) {
    const partner = ICELAND_PARTNERS_CONFIG[brandKey];
    if (!partner) return '';
    const primary = typeof partner.trackingUrl === 'string' ? partner.trackingUrl.trim() : '';
    if (primary) return primary;
    return typeof partner.fallbackUrl === 'string' ? partner.fallbackUrl.trim() : '';
  }

  /**
   * 依分類取得合作品牌清單
   * @param {string} [category='all']
   * @returns {Array<object>}
   */
  function getIcelandPartnersByCategory(category) {
    const list = Object.keys(ICELAND_PARTNERS_CONFIG).map((key) => {
      const item = ICELAND_PARTNERS_CONFIG[key];
      return Object.assign({}, item, {
        resolvedUrl: resolveIcelandPartnerUrl(key),
        hasTrackingUrl: Boolean(item.trackingUrl && item.trackingUrl.trim())
      });
    });

    if (!category || category === 'all') {
      return list;
    }
    return list.filter((item) => item.category === category);
  }

  globalScope.ICELAND_PARTNER_CATEGORIES = ICELAND_PARTNER_CATEGORIES;
  globalScope.ICELAND_PARTNERS_CONFIG = ICELAND_PARTNERS_CONFIG;
  globalScope.resolveIcelandPartnerUrl = resolveIcelandPartnerUrl;
  globalScope.getIcelandPartnersByCategory = getIcelandPartnersByCategory;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      ICELAND_PARTNER_CATEGORIES,
      ICELAND_PARTNERS_CONFIG,
      resolveIcelandPartnerUrl,
      getIcelandPartnersByCategory
    };
  }
})(typeof window !== 'undefined' ? window : globalThis);
