/**
 * NEXT STOP: ICELAND — Site-Wide Bilingual Controller (中文 | EN)
 * Synchronizes language preference across all 64+ pages (main pages + 51 articles)
 */
(function () {
  'use strict';

  const STORAGE_KEYS = ['iceland_lang', 'siteLang', 'nextstop_lang'];

  const EXACT_TEXT_MAP = {
    '所有文章': 'All Articles',
    '返回首頁': 'Home',
    '返回文章列表': 'All Articles',
    '冰島的自然風光': 'Iceland Nature & Glaciers',
    '旅行資訊': 'Travel Info',
    '雷克雅未克指南': 'Reykjavík City',
    '北極光資訊': 'Northern Lights',
    '冰島精選路線': 'Ring Road Routes',
    '行程安排與文章': 'Articles & Dispatches',
    '北極光預報': 'Aurora Forecast',
    '天氣和路況': 'Weather & Roads',
    '冰島餐廳與美食': 'Dining & Food',
    '走到世界盡頭的極地，踏入冰川、追尋極光': 'Journey to the edge of the Arctic — glaciers, volcanoes, and the Northern Lights.',
    '冰島官方權威連線': 'Official Icelandic Authorities',
    'SafeTravel.is (官方安全警示)': 'SafeTravel.is (Official Safety Alerts)',
    'Road.is (即時道路封閉狀態)': 'Road.is (Live Road Conditions)',
    'Vedur.is (氣象局極光雲層預測)': 'Vedur.is (Weather & Aurora Forecast)',
    '旅行資訊與指南': 'Travel Information',
    '品牌合作': 'Brand Partnerships',
    'ICELAND eSIM 行動上網': 'ICELAND eSIM MOBILE DATA',
    '112 緊急救援': '112 Emergency',
    '複製': 'Copy',
    '重新定位': 'Refresh GPS',
    '我的冰島收藏清單': 'My Iceland Saved Collection',
    '返回首頁探索更多': 'Back to Home',
    '目前還沒有收藏任何文章或景點行程。': 'You have not saved any articles or places yet.',
    '前往首頁探索行程': 'Explore Iceland Routes',
    '認識冰川板塊地圖': 'Glacier Regions Map',
    '天數路線規劃': 'Day-by-Day Routes',
    '裝備清單': 'Gear Checklist',
    '冰島四季行程': '4-Season Expeditions',
    '包車與小巴行程': 'Guided & Minibus Tours',
    '極地探險裝備': 'Arctic Safety & Gear',
    '南岸瀑布與瓦特納藍冰洞3日小團': '3-Day South Coast & Crystal Ice Cave Small Group',
    '南岸瀑布與瓦特納藍冰洞 3 日小團': '3-Day South Coast & Crystal Ice Cave Small Group',
    '冬季1號公路小巴環島6日團': '6-Day Winter Ring Road Minibus Expedition',
    '冬季 1 號公路小巴環島 6 日團': '6-Day Winter Ring Road Minibus Expedition',
    '全島環島與斯奈山半島8日深度團': '8-Day Complete Iceland & Snæfellsnes Tour',
    '全島環島與斯奈山半島 8 日深度團': '8-Day Complete Iceland & Snæfellsnes Tour',
    '3 Days · 南岸與瓦特納冰川': '3 Days · South Coast & Vatnajökull',
    '6 Days · 1 號公路環島': '6 Days · Ring Road Circle',
    '8 Days · 全島與斯奈山半島': '8 Days · Full Island & Snæfellsnes',
    '預訂南岸 3 日藍冰洞團': 'Book 3-Day Ice Cave Tour',
    '預訂 6 日冬季環島小巴團': 'Book 6-Day Ring Road Tour',
    '預訂 8 日全島深度探索團': 'Book 8-Day Full Iceland Tour',
    '雷市飯店專車接送，含2晚景觀住宿。': 'Reykjavík hotel pickup included, plus 2 nights scenic stay.',
    '專業嚮導帶隊走訪藍冰洞與黑沙灘。': 'Certified guide to Crystal Ice Cave & Reynisfjara Black Sand Beach.',
    '19人座暖氣小巴，含5晚環島住宿。': 'Heated 19-seat minibus with 5 nights Ring Road hotels.',
    '暢遊東部峽灣、米湖溫泉與夜間追光。': 'Covers East Fjords, Mývatn Nature Baths & nightly aurora hunts.',
    '全程專車巡航，含7晚高評價住宿。': 'Full guided loop with 7 nights top-rated accommodations.',
    '涵蓋斯奈山草帽山、藍冰洞與鑽石圈。': 'Includes Kirkjufell, Blue Ice Cave & the Diamond Circle.',
    '推薦住宿：': 'Recommended Stays:',
    '當日景點行程：': 'Day Attractions & Tours:',
    '推薦行程：': 'Recommended Tour:',
    '建議飯店：': 'Recommended Stays:',
    '我的旅遊心得': 'My Travel Takeaways',
    '出發前先掌握的重點': 'Key Things to Know Before You Go',
    '實際上路最實用的 3 個重點': '3 Practical On-Road Essentials',
    '站長私心實買心得': 'Personal Field Picks',
    '站長冰島三餐自炊實錄': 'Real On-Road Meal Routine'
  };

  function getSavedLang() {
    for (let i = 0; i < STORAGE_KEYS.length; i++) {
      try {
        const v = localStorage.getItem(STORAGE_KEYS[i]);
        if (v === 'en' || v === 'zh') return v;
      } catch (e) {}
    }
    return 'zh';
  }

  function saveLang(lang) {
    for (let i = 0; i < STORAGE_KEYS.length; i++) {
      try {
        localStorage.setItem(STORAGE_KEYS[i], lang);
      } catch (e) {}
    }
  }

  function applyBilingual(lang) {
    const isEn = lang === 'en';
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.lang = isEn ? 'en' : 'zh-Hant';

    // 1. Switch all elements with data-zh and data-en
    document.querySelectorAll('[data-zh][data-en]').forEach(function (el) {
      const target = isEn ? el.getAttribute('data-en') : el.getAttribute('data-zh');
      if (target == null) return;
      if (target.indexOf('<') !== -1) {
        el.innerHTML = target;
      } else {
        el.textContent = target;
      }
    });

    // 2. Switch common UI chrome labels (reversible via data-orig-zh)
    document.querySelectorAll('a, button, span, h1, h2, h3, h4, p').forEach(function (el) {
      if (el.hasAttribute('data-zh') || el.children.length > 0) return;
      const orig = el.getAttribute('data-orig-zh') || el.textContent.trim();
      if (EXACT_TEXT_MAP[orig]) {
        if (!el.hasAttribute('data-orig-zh')) {
          el.setAttribute('data-orig-zh', orig);
        }
        el.textContent = isEn ? EXACT_TEXT_MAP[orig] : orig;
      }
    });

    // 3. Update injected toggle button label
    const btn = document.getElementById('site-bilingual-toggle');
    if (btn) {
      btn.innerHTML = isEn
        ? '<span class="text-slate-400">中文</span> <span class="text-white/25 mx-1">|</span> <span class="text-cyan-300 font-semibold">EN</span>'
        : '<span class="text-cyan-300 font-semibold">中文</span> <span class="text-white/25 mx-1">|</span> <span class="text-slate-400">EN</span>';
      btn.setAttribute('aria-label', isEn ? 'Switch to Traditional Chinese' : 'Switch to English');
    }

    // 4. Notify any page-level listeners
    try {
      window.dispatchEvent(new CustomEvent('site:langchange', { detail: { lang: lang } }));
    } catch (e) {}
  }

  function toggleSiteLang() {
    const next = getSavedLang() === 'en' ? 'zh' : 'en';
    saveLang(next);
    if (typeof window.updateLanguage === 'function') {
      try { window.updateLanguage(next); } catch (e) {}
    } else if (typeof window.toggleLanguage === 'function') {
      try { window.toggleLanguage(); } catch (e) {}
    } else if (typeof window.toggleLang === 'function') {
      try { window.toggleLang(); } catch (e) {}
    }
    applyBilingual(next);
  }

  function ensureToggleButton() {
    const existing = document.querySelector(
      '#lang-toggle, #btn-lang, #langToggle, #site-bilingual-toggle, [onclick*="toggleLanguage"], [onclick*="toggleLang"], [onclick*="switchLang"]'
    );
    if (existing) {
      // Sync our storage whenever the page's native toggle is clicked
      existing.addEventListener('click', function () {
        setTimeout(function () {
          const langTextEl = document.getElementById('lang-text');
          let next;
          if (langTextEl) {
            // Native pages show "中文" on the button when currently in EN mode, and "EN" when in ZH mode
            next = langTextEl.textContent.trim() === '中文' ? 'en' : 'zh';
          } else {
            next = getSavedLang() === 'en' ? 'zh' : 'en';
          }
          saveLang(next);
          applyBilingual(next);
        }, 40);
      });
      return;
    }

    // Inject a clean sharp-cornered [ 中文 | EN ] toggle into <header> nav
    const nav = document.querySelector('header nav') || document.querySelector('header');
    if (!nav) return;

    const btn = document.createElement('button');
    btn.id = 'site-bilingual-toggle';
    btn.type = 'button';
    btn.className =
      'inline-flex items-center px-3 py-1.5 text-xs font-mono tracking-wider border border-white/20 bg-white/[0.04] hover:border-cyan-400/60 hover:bg-white/[0.08] transition-colors rounded-none shrink-0 ml-3';
    btn.addEventListener('click', toggleSiteLang);
    nav.appendChild(btn);
  }

  function syncNativePageToSavedLang(saved) {
    if (saved !== 'en') return;
    if (typeof window.updateLanguage === 'function') {
      try { window.updateLanguage('en'); } catch (e) {}
      return;
    }
    const langTextEl = document.getElementById('lang-text');
    const isNativeStillZh = !langTextEl || langTextEl.textContent.trim() === 'EN';
    if (isNativeStillZh && typeof window.toggleLanguage === 'function') {
      try { window.toggleLanguage(); } catch (e) {}
    } else if (isNativeStillZh && typeof window.toggleLang === 'function') {
      try { window.toggleLang(); } catch (e) {}
    }
  }

  window.SiteBilingual = {
    getLang: getSavedLang,
    setLang: function (lang) {
      if (lang !== 'en' && lang !== 'zh') return;
      saveLang(lang);
      applyBilingual(lang);
    },
    toggle: toggleSiteLang
  };

  function init() {
    ensureToggleButton();
    const saved = getSavedLang();
    syncNativePageToSavedLang(saved);
    applyBilingual(saved);
    // Re-apply once after async JSON data fetches finish rendering dynamic grids
    if (saved === 'en') {
      setTimeout(function () { applyBilingual('en'); }, 600);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
