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
          const next = getSavedLang() === 'en' ? 'zh' : 'en';
          saveLang(next);
          applyBilingual(next);
        }, 30);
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
    applyBilingual(getSavedLang());
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
