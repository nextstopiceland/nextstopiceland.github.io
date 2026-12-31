/**
 * NEXT STOP: ICELAND — Site-Wide Bilingual Controller (中文 | EN)
 * - 中文 (zh): Keeps the original editorial layout (Chinese + English headers)
 * - English (en): Pure Western English across the entire site (Icelandic/Google Maps place names, zero Chinese)
 */
(function () {
  'use strict';

  const STORAGE_KEYS = ['iceland_lang', 'siteLang', 'nextstop_lang'];
  let siteChromeDict = null;
  let pageDict = null;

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

  function getCurrentPageSlug() {
    const p = (window.location.pathname || '').split('/').pop() || 'index.html';
    return p.replace(/\.html$/i, '') || 'index';
  }

  async function loadDictionaries() {
    if (!siteChromeDict) {
      try {
        const res = await fetch('./data/en-site-chrome.json');
        if (res.ok) siteChromeDict = await res.json();
      } catch (e) {}
      if (!siteChromeDict) siteChromeDict = {};
    }
    if (pageDict === null) {
      const slug = getCurrentPageSlug();
      try {
        const res = await fetch('./data/en-pages/' + slug + '.json');
        if (res.ok) {
          pageDict = await res.json();
        } else {
          pageDict = {};
        }
      } catch (e) {
        pageDict = {};
      }
    }
  }

  function lookupTranslation(text) {
    if (!text) return null;
    const key = text.trim();
    if (!key) return null;
    if (pageDict && pageDict[key]) return pageDict[key];
    if (siteChromeDict && siteChromeDict[key]) return siteChromeDict[key];
    const norm = key.replace(/\s+/g, ' ');
    if (norm !== key) {
      if (pageDict && pageDict[norm]) return pageDict[norm];
      if (siteChromeDict && siteChromeDict[norm]) return siteChromeDict[norm];
    }
    return null;
  }

  function walkAndTranslateTextNodes(isEn) {
    if (!document.body) return;
    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode: function (node) {
          const parent = node.parentElement;
          if (!parent) return NodeFilter.FILTER_REJECT;
          const tag = parent.tagName;
          if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'TEXTAREA') {
            return NodeFilter.FILTER_REJECT;
          }
          if (parent.hasAttribute('data-zh') && parent.hasAttribute('data-en')) {
            return NodeFilter.FILTER_REJECT;
          }
          return NodeFilter.FILTER_ACCEPT;
        }
      }
    );

    const nodes = [];
    let current;
    while ((current = walker.nextNode())) {
      nodes.push(current);
    }

    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i];
      const orig = node.__origZh != null ? node.__origZh : node.nodeValue;
      const trimmed = orig.trim();
      if (!trimmed) continue;

      const translated = lookupTranslation(trimmed);
      if (translated) {
        if (node.__origZh == null) node.__origZh = orig;
        if (isEn) {
          const lead = orig.match(/^\s*/)[0];
          const trail = orig.match(/\s*$/)[0];
          node.nodeValue = lead + translated + trail;
        } else {
          node.nodeValue = node.__origZh;
        }
      }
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

    // 2. Walk all text nodes and apply chrome + page dictionaries (fully reversible)
    walkAndTranslateTextNodes(isEn);

    // 2b. Translate placeholder & title attributes if present in dictionaries
    document.querySelectorAll('[placeholder], [title]').forEach(function (el) {
      ['placeholder', 'title'].forEach(function (attr) {
        if (!el.hasAttribute(attr)) return;
        const origKey = 'data-orig-' + attr;
        const orig = el.getAttribute(origKey) || el.getAttribute(attr);
        const translated = lookupTranslation(orig);
        if (translated) {
          if (!el.hasAttribute(origKey)) el.setAttribute(origKey, orig);
          el.setAttribute(attr, isEn ? translated : orig);
        }
      });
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

  async function toggleSiteLang() {
    const next = getSavedLang() === 'en' ? 'zh' : 'en';
    saveLang(next);
    await loadDictionaries();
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
      existing.addEventListener('click', function () {
        setTimeout(async function () {
          const langTextEl = document.getElementById('lang-text');
          let next;
          if (langTextEl) {
            next = langTextEl.textContent.trim() === '中文' ? 'en' : 'zh';
          } else {
            next = getSavedLang() === 'en' ? 'zh' : 'en';
          }
          saveLang(next);
          await loadDictionaries();
          applyBilingual(next);
        }, 40);
      });
      return;
    }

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
    setLang: async function (lang) {
      if (lang !== 'en' && lang !== 'zh') return;
      saveLang(lang);
      await loadDictionaries();
      applyBilingual(lang);
    },
    toggle: toggleSiteLang
  };

  async function init() {
    ensureToggleButton();
    const saved = getSavedLang();
    await loadDictionaries();
    syncNativePageToSavedLang(saved);
    applyBilingual(saved);
    if (saved === 'en') {
      setTimeout(function () { applyBilingual('en'); }, 600);
    }

    // Watch for dynamically rendered DOM updates (cards, weather widgets, modals)
    if (typeof MutationObserver !== 'undefined' && document.body) {
      let timer = null;
      const obs = new MutationObserver(function () {
        if (getSavedLang() !== 'en') return;
        if (timer) clearTimeout(timer);
        timer = setTimeout(function () {
          walkAndTranslateTextNodes(true);
        }, 80);
      });
      obs.observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
