/**
 * NEXT STOP: ICELAND — Brand Partnerships & eSIM UI Component
 * 冰島「品牌合作 / Brand Partnerships」獨立語意化元件（支援繁中／英文切換與 JSON-LD）
 *
 * 掛載方式：
 * 1. 引入設定檔與元件：
 *    <script src="js/iceland-partners.config.js"></script>
 *    <script src="js/iceland-partners.component.js"></script>
 * 2. 在頁面任意位置放置掛載容器：
 *    - 冰島 eSIM 專屬合作區塊：
 *      <div data-iceland-partners data-mode="esim"></div>
 *    - 全站品牌合作總覽（含分類篩選）：
 *      <div data-iceland-partners data-mode="all"></div>
 */
(function (globalScope) {
  'use strict';

  const COMPONENT_COPY = {
    esim: {
      eyebrow: 'BRAND PARTNERSHIPS · ARCTIC CONNECTIVITY',
      titleEn: 'Iceland eSIM Brand Partnerships',
      titleZh: '品牌合作・冰島行動上網 eSIM 精選方案',
      descZh: '自駕查詢 Road.is 即時路況、Vedur.is 氣象雷達與離線導航備援必備。以下為本站精選冰島上網合作品牌，出發前即可完成安裝，落地凱夫拉維克機場立即連線。',
      descEn: 'Reliable mobile connectivity is essential for checking live Road.is conditions, Vedur.is weather radar, and navigation across Iceland. Explore our trusted eSIM brand partnerships below.'
    },
    all: {
      eyebrow: 'BRAND PARTNERSHIPS · ICELAND TRAVEL RESOURCES',
      titleEn: 'Brand Partnerships',
      titleZh: '品牌合作・冰島行前與環島資源總覽',
      descZh: '整合冰島行動上網 eSIM、在地極地體驗、四驅租車與跨區旅宿機票合作品牌，依行程需求快速前往官方預訂頁面。',
      descEn: 'Curated travel brand partnerships covering Iceland eSIM connectivity, local arctic tours, 4x4 vehicle rentals, flights, and accommodations.'
    },
    ui: {
      filterAriaZh: '合作品牌分類篩選',
      filterAriaEn: 'Brand partnership categories',
      officialSiteZh: '前往官方頁面',
      officialSiteEn: 'Visit Official Page',
      langSwitchZh: '切換為英文',
      langSwitchEn: 'Switch to Traditional Chinese',
      countPrefixZh: '顯示項目：',
      countPrefixEn: 'Showing: '
    }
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
      // 頁首按鈕顯示「中文」代表目前為英文模式；顯示「EN」代表目前為繁中模式
      if (txt === '中文' || txt === 'ZH') return 'en';
      if (txt === 'EN') return 'zh';
    }
    const htmlLang = (document.documentElement.getAttribute('lang') || '').toLowerCase();
    if (htmlLang.startsWith('en')) return 'en';
    return 'zh';
  }

  let activeLang = 'zh';
  const mountStates = new Map();

  function injectPartnersJsonLd(partners) {
    if (!document || !document.head || !Array.isArray(partners) || partners.length === 0) return;

    const existing = document.getElementById('iceland-partners-jsonld');
    const itemListElements = partners.map((partner, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      item: {
        '@type': 'Service',
        name: `${partner.name} Iceland Travel Service`,
        description: partner.summaryEn,
        serviceType: partner.category === 'esim' ? 'eSIM Mobile Connectivity' : 'Travel Booking Service',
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
      name: 'NEXT STOP: ICELAND Brand Partnerships',
      description: 'Curated Iceland eSIM, tours, car rental, flight, and lodging brand partnerships.',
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

  function renderPartnerCard(partner, lang, index) {
    const isEn = lang === 'en';
    const badge = isEn ? partner.badgeEn : partner.badgeZh;
    const tagline = isEn ? partner.taglineEn : partner.taglineZh;
    const summary = isEn ? partner.summaryEn : partner.summaryZh;
    const ctaText = isEn ? partner.ctaEn : partner.ctaZh;
    const highlights = isEn ? (partner.highlightsEn || []) : (partner.highlightsZh || []);
    const indexLabel = String(index + 1).padStart(2, '0');
    const url = partner.resolvedUrl;

    const highlightsMarkup = highlights.length
      ? `<ul class="space-y-2 pt-3 border-t border-white/10 text-xs text-slate-200 font-sans">
          ${highlights.map((h) => `
            <li class="flex items-start gap-2.5">
              <span class="w-1.5 h-1.5 bg-cyan-400 rounded-none mt-1.5 shrink-0" aria-hidden="true"></span>
              <span>${escapeHtml(h)}</span>
            </li>
          `).join('')}
        </ul>`
      : '';

    const linkAttributes = url
      ? `href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer"`
      : 'href="#brand-partnerships" aria-disabled="true"';

    return `
      <article class="rounded-none border border-white/20 bg-white/[0.04] hover:border-cyan-400 transition-colors p-6 flex flex-col justify-between gap-6 shadow-xl" data-partner-id="${escapeHtml(partner.id)}" data-partner-category="${escapeHtml(partner.category)}">
        <div class="space-y-4">
          <div class="flex items-center justify-between gap-3 border-b border-white/10 pb-3">
            <span class="text-[11px] font-mono tracking-widest uppercase text-cyan-300 font-semibold">${escapeHtml(indexLabel)} / ${escapeHtml(badge)}</span>
            <span class="px-2 py-0.5 rounded-none border border-white/20 bg-black/50 text-[10px] font-mono uppercase tracking-wider text-slate-200">${escapeHtml(partner.category.toUpperCase())}</span>
          </div>

          <div class="space-y-2">
            <h3 class="font-editorial text-2xl sm:text-3xl text-white font-normal tracking-[0.02em] leading-tight">
              ${escapeHtml(partner.name)}
            </h3>
            <p class="text-xs sm:text-sm font-medium text-cyan-200 leading-snug">
              ${escapeHtml(tagline)}
            </p>
            <p class="text-xs sm:text-sm text-slate-200 font-light leading-relaxed pt-1">
              ${escapeHtml(summary)}
            </p>
          </div>

          ${highlightsMarkup}
        </div>

        <div class="pt-4 border-t border-white/15">
          <a ${linkAttributes}
             aria-label="${escapeHtml(partner.name)} - ${escapeHtml(ctaText)}"
             class="w-full inline-flex items-center justify-center px-4 py-3 rounded-none border border-cyan-300 bg-cyan-400 hover:bg-white text-[#05070B] font-mono text-xs font-bold tracking-wider uppercase transition-colors text-center">
            ${escapeHtml(ctaText)}
          </a>
        </div>
      </article>
    `;
  }

  function renderMount(container) {
    if (!container || typeof globalScope.getIcelandPartnersByCategory !== 'function') return;

    const mode = (container.getAttribute('data-mode') || 'all').toLowerCase();
    const isEsimOnly = mode === 'esim';
    const state = mountStates.get(container) || {
      category: isEsimOnly ? 'esim' : (container.getAttribute('data-default-category') || 'all')
    };
    mountStates.set(container, state);

    const isEn = activeLang === 'en';
    const copy = isEsimOnly ? COMPONENT_COPY.esim : COMPONENT_COPY.all;
    const headingId = container.id ? `${container.id}-heading` : `brand-partnerships-heading-${mode}`;

    const partners = isEsimOnly
      ? globalScope.getIcelandPartnersByCategory('esim')
      : globalScope.getIcelandPartnersByCategory(state.category);

    const hasHostLangButton = Boolean(document.getElementById('lang-btn'));
    const showInlineLangAttr = container.getAttribute('data-show-lang-toggle');
    const shouldShowInlineLang = showInlineLangAttr === 'true' || (showInlineLangAttr !== 'false' && !hasHostLangButton);

    const inlineLangControl = shouldShowInlineLang
      ? `
        <div class="flex items-center gap-2 shrink-0" role="group" aria-label="Language Switch">
          <button type="button"
                  data-partner-lang-btn="zh"
                  aria-pressed="${!isEn}"
                  class="px-3 py-2 rounded-none border text-xs font-mono font-bold tracking-wider transition-colors cursor-pointer ${!isEn ? 'bg-cyan-400 text-[#05070B] border-cyan-300' : 'bg-white/[0.04] text-slate-200 border-white/25 hover:border-cyan-300 hover:text-white'}">
            繁體中文
          </button>
          <button type="button"
                  data-partner-lang-btn="en"
                  aria-pressed="${isEn}"
                  class="px-3 py-2 rounded-none border text-xs font-mono font-bold tracking-wider transition-colors cursor-pointer ${isEn ? 'bg-cyan-400 text-[#05070B] border-cyan-300' : 'bg-white/[0.04] text-slate-200 border-white/25 hover:border-cyan-300 hover:text-white'}">
            EN
          </button>
        </div>
      `
      : '';

    const categories = globalScope.ICELAND_PARTNER_CATEGORIES || [];
    const filterNavMarkup = !isEsimOnly
      ? `
        <nav aria-label="${escapeHtml(isEn ? COMPONENT_COPY.ui.filterAriaEn : COMPONENT_COPY.ui.filterAriaZh)}"
             class="flex flex-wrap items-center gap-2 pt-2">
          ${categories.map((cat) => {
            const isSelected = state.category === cat.id;
            const label = isEn ? cat.labelEn : cat.labelZh;
            return `
              <button type="button"
                      data-partner-filter="${escapeHtml(cat.id)}"
                      aria-pressed="${isSelected}"
                      class="px-4 py-2 rounded-none border text-xs font-mono font-semibold tracking-wider uppercase transition-colors cursor-pointer ${isSelected ? 'bg-cyan-400 text-[#05070B] border-cyan-300' : 'bg-white/[0.04] text-slate-200 border-white/20 hover:border-cyan-400 hover:text-white'}">
                ${escapeHtml(label)}
              </button>
            `;
          }).join('')}
        </nav>
      `
      : '';

    const gridColsClass = isEsimOnly
      ? 'grid grid-cols-1 md:grid-cols-3 gap-6'
      : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6';

    const secondaryTitleMarkup = isEn
      ? `<p class="mt-1.5 text-xs sm:text-sm text-cyan-200 font-sans font-light">${escapeHtml(copy.titleZh)}</p>`
      : `<p class="mt-1.5 text-xs sm:text-sm text-cyan-200 font-sans font-light">${escapeHtml(copy.titleZh)}</p>`;

    container.innerHTML = `
      <section aria-labelledby="${escapeHtml(headingId)}"
               class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-white/15 bg-[#05070B] text-slate-100 rounded-none">
        <header class="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-white/15">
          <div class="space-y-1.5 max-w-3xl">
            <span class="text-xs font-mono uppercase tracking-[0.22em] text-cyan-300 block font-semibold">
              ${escapeHtml(copy.eyebrow)}
            </span>
            <h2 id="${escapeHtml(headingId)}" class="font-editorial text-3xl sm:text-4xl text-white font-normal tracking-[0.03em] leading-tight">
              ${escapeHtml(copy.titleEn)}
            </h2>
            ${secondaryTitleMarkup}
            <p class="pt-2 text-xs sm:text-sm text-slate-200 font-light leading-relaxed">
              ${escapeHtml(isEn ? copy.descEn : copy.descZh)}
            </p>
          </div>
          ${inlineLangControl}
        </header>

        ${filterNavMarkup}

        <div class="${gridColsClass} mt-8">
          ${partners.map((partner, idx) => renderPartnerCard(partner, activeLang, idx)).join('')}
        </div>
      </section>
    `;

    // 綁定分類篩選事件
    container.querySelectorAll('[data-partner-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextCategory = btn.getAttribute('data-partner-filter') || 'all';
        state.category = nextCategory;
        mountStates.set(container, state);
        renderMount(container);
      });
    });

    // 綁定元件內建雙語切換按鈕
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

    // 為頁面寫入或更新結構化資料（包含完整合作品牌清單）
    if (typeof globalScope.getIcelandPartnersByCategory === 'function') {
      const hasFullMode = Array.from(containers).some(
        (el) => (el.getAttribute('data-mode') || 'all').toLowerCase() !== 'esim'
      );
      const schemaItems = hasFullMode
        ? globalScope.getIcelandPartnersByCategory('all')
        : globalScope.getIcelandPartnersByCategory('esim');
      injectPartnersJsonLd(schemaItems);
    }
  }

  function setLang(lang) {
    const normalized = String(lang || '').toLowerCase().startsWith('en') ? 'en' : 'zh';
    if (activeLang === normalized) {
      renderAllMounts();
      return;
    }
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

    // 自動監聽全站頁首語言切換按鈕文字變化，確保繁中／英文即時同步
    const langTextEl = document.getElementById('lang-text');
    if (langTextEl && typeof MutationObserver !== 'undefined') {
      const observer = new MutationObserver(() => {
        syncLangFromHost();
      });
      observer.observe(langTextEl, { childList: true, characterData: true, subtree: true });
    }

    // 支援自訂事件通知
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
