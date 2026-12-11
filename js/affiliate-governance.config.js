/**
 * NEXT STOP: ICELAND — Affiliate & Link Governance Config
 * 全站共用合作追蹤與連結規範設定（冰島專案獨立設定檔，嚴格隔離其他國家站點）
 */
(function (globalScope) {
  'use strict';

  const AFFILIATE_GOVERNANCE = Object.freeze({
    projectId: 'iceland',
    siteName: 'NEXT STOP: ICELAND',
    strictIsolation: true,

    // 1. 追蹤識別碼與動態深連結參數
    tracking: Object.freeze({
      gygPartnerId: 'OP5GPUI',
      gygUtmMedium: 'online_publisher',
      gygAnalyticsScript:
        '<script async defer src="https://widget.getyourguide.com/dist/pa.umd.production.min.js" data-gyg-partner-id="OP5GPUI"></script>',
      tripAllianceId: '15214',
      tripSid: '1209576'
    }),

    // 2. 冰島專案專屬合作連結（禁止混入其他國家／專案短鏈）
    links: Object.freeze({
      booking: 'https://hotels.tpk.lu/uK6ia0Jf',
      trip: 'https://trip.tpk.lu/RWP6CDNv',
      tripFlights: 'https://trip.tpk.lu/MNHzbzCf',
      expedia: 'https://expedia.tpk.lu/64QomGwo',
      expediaFlights: 'https://expedia.tpk.lu/64QomGwo',
      viator: 'https://viator.tpk.lu/j9gLhFjQ',
      klook: 'https://klook.tpk.lu/EkxDQluo',
      discovercars: 'https://discovercars.tpk.lu/sUldB222',
      wegotrip: 'https://wegotrip.tpk.lu/E7qXXs9u',
      esim: Object.freeze({
        trip: 'https://trip.tpk.lu/DryyaJzj',
        klook: 'https://klook.tpk.lu/4PYLPC8Z',
        airalo: 'https://airalo.tpk.lu/PPPaQvcZ',
        saily: 'https://saily.tpk.lu/3CCy5L7C',
        yesim: 'https://yesim.tpk.lu/uMFlbh7Z'
      })
    }),

    // 3. 禁止出現的跨站網域／停用平台與日期參數
    blockedDomains: Object.freeze(['skyscanner.com', 'skyscanner.com.tw', 'skyscanner.net']),
    strippedHotelDateParams: Object.freeze([
      'checkin',
      'checkout',
      'checkIn',
      'checkOut',
      'check_in',
      'check_out'
    ]),

    // 4. 前台文案與符號排除清單
    forbiddenVisibleTerms: Object.freeze([
      '分潤',
      '聯盟行銷',
      '返利',
      'Travelpayouts',
      'Cookie',
      '查房價',
      '查詢空房',
      '踩雷',
      '避坑',
      '指南',
      '懶人包',
      '攻略',
      '手把手',
      '終極',
      '守則',
      '切勿',
      '務必',
      '嚴禁',
      '鐵則',
      '鐵律',
      '切忌',
      '禁用'
    ]),
    forbiddenSymbols: Object.freeze([
      '↗', '↘', '↙', '↖',
      '→', '←', '↑', '↓', '↔', '⇄', '↕',
      '▶', '▸', '▹', '►', '‣', '⁃', '▴', '▾', '▼', '▲',
      '➔', '➜', '➝', '➞', '➡', '➢', '➣', '⇨', '⇒',
      '⟶', '⟹', '⟾', '⤳', '➤', '➥', '➦', '»'
    ]),

    // 5. 前台排版與外部連結標準
    uiStandards: Object.freeze({
      borderRadius: 'rounded-none',
      externalTarget: '_blank',
      externalRel: 'noopener noreferrer',
      externalLinkClass: 'whitespace-nowrap inline-flex items-center shrink-0',
      bilingualSupport: Object.freeze(['zh-Hant', 'en'])
    })
  });

  /**
   * 建立 GetYourGuide 動態搜尋深連結（優先使用專屬網址）
   * @param {string} keyword - 英文搜尋關鍵字
   * @param {string} [gygSpecificUrl] - 專屬 GetYourGuide 網址（選填）
   * @returns {string}
   */
  function buildGygSearchUrl(keyword, gygSpecificUrl) {
    if (gygSpecificUrl && typeof gygSpecificUrl === 'string' && gygSpecificUrl.trim()) {
      return gygSpecificUrl.trim();
    }
    const q = keyword && typeof keyword === 'string' && keyword.trim() ? keyword.trim() : 'Iceland';
    return (
      'https://www.getyourguide.com/s/?q=' +
      encodeURIComponent(q) +
      '&partner_id=' +
      AFFILIATE_GOVERNANCE.tracking.gygPartnerId +
      '&utm_medium=' +
      AFFILIATE_GOVERNANCE.tracking.gygUtmMedium
    );
  }

  /**
   * 移除飯店／住宿連結中的入住與退房日期參數，保持無日期狀態
   * @param {string} rawUrl
   * @returns {string}
   */
  function stripHotelDateParams(rawUrl) {
    if (!rawUrl || typeof rawUrl !== 'string') return '';
    try {
      const parsed = new URL(rawUrl);
      AFFILIATE_GOVERNANCE.strippedHotelDateParams.forEach(function (param) {
        parsed.searchParams.delete(param);
      });
      return parsed.toString();
    } catch (_) {
      return rawUrl;
    }
  }

  /**
   * 檢查前台文案是否符合用字與符號規範
   * @param {string} text
   * @returns {{ valid: boolean, violations: string[] }}
   */
  function validateFrontendCopy(text) {
    const source = String(text || '');
    const violations = [];
    AFFILIATE_GOVERNANCE.forbiddenVisibleTerms.forEach(function (term) {
      if (source.toLowerCase().indexOf(term.toLowerCase()) !== -1) {
        violations.push(term);
      }
    });
    AFFILIATE_GOVERNANCE.forbiddenSymbols.forEach(function (sym) {
      if (source.indexOf(sym) !== -1) {
        violations.push(sym);
      }
    });
    return { valid: violations.length === 0, violations: violations };
  }

  globalScope.AFFILIATE_GOVERNANCE = AFFILIATE_GOVERNANCE;
  globalScope.buildGygSearchUrl = buildGygSearchUrl;
  globalScope.stripHotelDateParams = stripHotelDateParams;
  globalScope.validateFrontendCopy = validateFrontendCopy;
})(typeof window !== 'undefined' ? window : globalThis);
