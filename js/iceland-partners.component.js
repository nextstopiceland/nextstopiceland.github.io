/**
 * NEXT STOP: ICELAND — Minimalist Iceland eSIM Brand Partnerships Component
 * 冰島行動上網 eSIM 品牌合作極簡元件（Airalo / Saily / Yesim）
 */
(function (globalScope) {
  'use strict';

  const SECTION_COPY = {
    eyebrow: 'BRAND PARTNERSHIPS · ICELAND ESIM',
    titleEn: 'Iceland eSIM',
    titleZh: '冰島行動上網 eSIM'
  };

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function detectHostLanguage() {
    if (typeof globalScope.currentLang === 'string') {
      return globalScope.currentLang.toLowerCase().startsWith('en') ? 'en' : 'zh';
    }
    const langTextEl = document.getElementById('lang-text');
    if (langTextEl) {
      const txt = (langTextEl.textContent || '').trim().toUpperCase();
      if (txt === '中文' || txt === 'ZH') return 'en';
      if (txt === 'EN') return 'zh';
    }
    const htmlLang = (document.documentElement.getAttribute('lang') || '').toLowerCase();
    if (htmlLang.startsWith('en')) return 'en';
    return 'zh';
  }

  let activeLang = 'zh';

  function injectPartnersJsonLd(partners) {
    if (!document || !document.head || !Array.isArray(partners) || partners.length === 0) return;

    const existing = document.getElementById('iceland-partners-jsonld');
    const itemListElements = partners.map((partner, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      item: {
        '@type': 'Service',
        name: `${partner.name} Iceland eSIM`,
        description: partner.summaryEn,
        serviceType: 'eSIM Mobile Connectivity',
        areaServed: {
          '@type': 'Country',
          name: 'Iceland'
        },
        provider: {
          '@type': 'Organization',
          name: partner.name,
          url: partner.resolvedUrl
        },
        url: partner.resolvedUrl
      }
    }));

    const payload = {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'NEXT STOP: ICELAND eSIM Brand Partnerships',
      description: 'Iceland eSIM mobile connectivity options: Airalo, Saily, and Yesim.',
      numberOfItems: itemListElements.length,
      itemListElement: itemListElements
    };

    const scriptEl = existing || document.createElement('script');
    scriptEl.id = 'iceland-partners-jsonld';
    scriptEl.type = 'application/ld+json';
    scriptEl.textContent = JSON.stringify(payload, null, 2);

    if (!existing) {
      document.head.appendChild(scriptEl);
    }
  }

  function renderEsimCard(partner, lang, index) {
    const isEn = lang === 'en';
    const badge = isEn ? partner.badgeEn : partner.badgeZh;
    const summary = isEn ? partner.summaryEn : partner.summaryZh;
    const ctaText = isEn ? partner.ctaEn : partner.ctaZh;
    const highlights = isEn ? (partner.highlightsEn || []) : (partner.highlightsZh || []);
    const indexLabel = String(index + 1).padStart(2, '0');
    const url = partner.resolvedUrl;

    const highlightsMarkup = highlights.length
      ? `<ul class="space-y-1.5 pt-3 border-t border-white/10 text-xs text-slate-300 font-sans">
          ${highlights.map((h) => `
            <li class="flex items-center gap-2">
              <span class="w-1.5 h-1.5 bg-cyan-400 rounded-none shrink-0" aria-hidden="true"></span>
              <span>${escapeHtml(h)}</span>
            </li>
          `).join('')}
        </ul>`
      : '';

    return `
      <article class="rounded-none border border-white/20 bg-white/[0.04] hover:border-cyan-400 transition-colors p-6 flex flex-col justify-between gap-5 shadow-xl" data-partner-id="${escapeHtml(partner.id)}">
        <div class="space-y-3">
          <span class="text-[11px] font-mono tracking-widest uppercase text-cyan-300 font-semibold block">
            ${escapeHtml(indexLabel)} / ${escapeHtml(badge)}
          </span>
          <h3 class="font-editorial text-2xl sm:text-3xl text-white font-normal tracking-[0.02em] leading-tight">
            ${escapeHtml(partner.name)}
          </h3>
          <p class="text-xs sm:text-sm text-slate-200 font-light leading-relaxed">
            ${escapeHtml(summary)}
          </p>
          ${highlightsMarkup}
        </div>

        <div class="pt-4 border-t border-white/15">
          <a href="${escapeHtml(url)}"
             target="_blank"
             rel="noopener noreferrer"
             aria-label="${escapeHtml(partner.name)} - ${escapeHtml(ctaText)}"
             class="w-full inline-flex items-center justify-center px-4 py-2.5 rounded-none border border-cyan-300 bg-cyan-400 hover:bg-white text-[#05070B] font-mono text-xs font-bold tracking-wider uppercase transition-colors text-center">
            ${escapeHtml(ctaText)}
          </a>
        </div>
      </article>
    `;
  }

  function renderMount(container) {
    if (!container || typeof globalScope.getIcelandPartnersByCategory !== 'function') return;

    const isEn = activeLang === 'en';
    const headingId = container.id ? `${container.id}-heading` : 'iceland-esim-partners-heading';
    const partners = globalScope.getIcelandPartnersByCategory('esim');

    const hasHostLangButton = Boolean(document.getElementById('lang-btn'));
    const showInlineLangAttr = container.getAttribute('data-show-lang-toggle');
    const shouldShowInlineLang = showInlineLangAttr === 'true' || (showInlineLangAttr !== 'false' && !hasHostLangButton);

    const inlineLangControl = shouldShowInlineLang
      ? `
        <div class="flex items-center gap-2 shrink-0" role="group" aria-label="Language Switch">
          <button type="button"
                  data-partner-lang-btn="zh"
                  aria-pressed="${!isEn}"
                  class="px-3 py-1.5 rounded-none border text-xs font-mono font-bold tracking-wider transition-colors cursor-pointer ${!isEn ? 'bg-cyan-400 text-[#05070B] border-cyan-300' : 'bg-white/[0.04] text-slate-200 border-white/25 hover:border-cyan-300 hover:text-white'}">
            繁體中文
          </button>
          <button type="button"
                  data-partner-lang-btn="en"
                  aria-pressed="${isEn}"
                  class="px-3 py-1.5 rounded-none border text-xs font-mono font-bold tracking-wider transition-colors cursor-pointer ${isEn ? 'bg-cyan-400 text-[#05070B] border-cyan-300' : 'bg-white/[0.04] text-slate-200 border-white/25 hover:border-cyan-300 hover:text-white'}">
            EN
          </button>
        </div>
      `
      : '';

    container.innerHTML = `
      <section aria-labelledby="${escapeHtml(headingId)}"
               class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-white/15 bg-[#05070B] text-slate-100 rounded-none">
        <header class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-white/15">
          <div class="space-y-1">
            <span class="text-xs font-mono uppercase tracking-[0.22em] text-cyan-300 block font-semibold">
              ${escapeHtml(SECTION_COPY.eyebrow)}
            </span>
            <h2 id="${escapeHtml(headingId)}" class="font-editorial text-3xl sm:text-4xl text-white font-normal tracking-[0.03em] leading-tight">
              ${escapeHtml(SECTION_COPY.titleEn)}
            </h2>
            ${isEn ? '' : `<p class="text-xs sm:text-sm text-cyan-200/80 font-sans font-light">${escapeHtml(SECTION_COPY.titleZh)}</p>`}
          </div>
          ${inlineLangControl}
        </header>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          ${partners.map((partner, idx) => renderEsimCard(partner, activeLang, idx)).join('')}
        </div>
      </section>
    `;

    container.querySelectorAll('[data-partner-lang-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetLang = btn.getAttribute('data-partner-lang-btn') === 'en' ? 'en' : 'zh';
        setLang(targetLang);
      });
    });
  }

  function renderAllMounts() {
    const containers = document.querySelectorAll('[data-iceland-partners]');
    if (!containers.length) return;

    containers.forEach((container) => renderMount(container));

    if (typeof globalScope.getIcelandPartnersByCategory === 'function') {
      injectPartnersJsonLd(globalScope.getIcelandPartnersByCategory('esim'));
    }
  }

  function setLang(lang) {
    const normalized = String(lang || '').toLowerCase().startsWith('en') ? 'en' : 'zh';
    activeLang = normalized;
    renderAllMounts();
  }

  function syncLangFromHost() {
    const detected = detectHostLanguage();
    if (detected !== activeLang) {
      activeLang = detected;
      renderAllMounts();
    }
  }

  function initComponent() {
    activeLang = detectHostLanguage();
    renderAllMounts();

    const langTextEl = document.getElementById('lang-text');
    if (langTextEl && typeof MutationObserver !== 'undefined') {
      const observer = new MutationObserver(() => syncLangFromHost());
      observer.observe(langTextEl, { childList: true, characterData: true, subtree: true });
    }

    globalScope.addEventListener('iceland-lang-change', (ev) => {
      if (ev && ev.detail && ev.detail.lang) {
        setLang(ev.detail.lang);
      } else {
        syncLangFromHost();
      }
    });
  }

  globalScope.IcelandPartnersComponent = {
    init: initComponent,
    renderAll: renderAllMounts,
    setLang: setLang,
    syncLang: syncLangFromHost
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initComponent);
    } else {
      initComponent();
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
