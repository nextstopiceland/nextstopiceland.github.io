/**
 * NEXT STOP: ICELAND — Panoramic Iceland eSIM Banner Component
 * 冰島行動上網 eSIM 全幅景觀橫幅元件（Airalo / Saily / Yesim 三大入口按鈕）
 */
(function (globalScope) {
  'use strict';

  const BANNER_BG_PRIMARY = 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=2400&q=85';
  const BANNER_BG_FALLBACK = 'images/banners/arctic-expeditions-glacier-banner.jpg';

  const BANNER_COPY = {
    eyebrow: 'BRAND PARTNERSHIPS · ARCTIC CONNECTIVITY',
    titleEn: 'Iceland eSIM',
    subtitleZh: '冰島行動上網 eSIM',
    subtitleEn: 'Instant High-Speed Mobile Data Across Iceland',
    noteZh: '品牌合作連結 · 透過本站前往官方合作平台預訂，您的價格與權益完全不變。',
    noteEn: 'Brand Partnerships · Official partner links at no extra cost to you.'
  };

  const ESIM_BUTTON_COPY = {
    airalo: {
      subZh: '免換實體卡 · 冰島與歐洲流量',
      subEn: 'No physical SIM · Iceland & Europe data',
      ctaZh: '前往 Airalo',
      ctaEn: 'Explore Airalo'
    },
    saily: {
      subZh: 'Nord 資安防護 · 跨國 eSIM',
      subEn: 'Nord security · Multi-country eSIM',
      ctaZh: '前往 Saily',
      ctaEn: 'Explore Saily'
    },
    yesim: {
      subZh: '雙網備援 · 靈活流量方案',
      subEn: 'Dual backup · Flexible data plans',
      ctaZh: '前往 Yesim',
      ctaEn: 'Explore Yesim'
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

  function renderBannerButton(partner, lang, index) {
    const isEn = lang === 'en';
    const meta = ESIM_BUTTON_COPY[partner.id] || {};
    const subText = isEn ? (meta.subEn || partner.summaryEn) : (meta.subZh || partner.summaryZh);
    const ctaText = isEn ? (meta.ctaEn || partner.ctaEn) : (meta.ctaZh || partner.ctaZh);
    const idxLabel = String(index + 1).padStart(2, '0');
    const url = partner.resolvedUrl;

    return `
      <a href="${escapeHtml(url)}"
         target="_blank"
         rel="noopener noreferrer"
         aria-label="${escapeHtml(partner.name)} - ${escapeHtml(subText)}"
         class="group/btn rounded-none border border-white/20 hover:border-cyan-400 bg-[#06101c]/80 hover:bg-[#06101c]/95 backdrop-blur-md p-5 flex flex-col justify-between gap-4 transition-all shadow-lg">
        <div class="space-y-1.5">
          <span class="text-[10px] font-mono tracking-widest uppercase text-cyan-300 block font-semibold">
            ${escapeHtml(idxLabel)} / ESIM
          </span>
          <h3 class="font-editorial text-2xl sm:text-3xl text-white group-hover/btn:text-cyan-200 font-normal leading-tight tracking-[0.02em] transition-colors">
            ${escapeHtml(partner.name)}
          </h3>
          <p class="text-xs text-slate-200/90 font-sans font-light leading-relaxed">
            ${escapeHtml(subText)}
          </p>
        </div>
        <div class="pt-3 border-t border-white/15">
          <span class="inline-block w-full py-2 px-3 rounded-none bg-cyan-400 group-hover/btn:bg-white text-[#05070B] font-mono text-xs font-bold tracking-wider uppercase text-center transition-colors">
            ${escapeHtml(ctaText)}
          </span>
        </div>
      </a>
    `;
  }

  function renderMount(container) {
    if (!container || typeof globalScope.getIcelandPartnersByCategory !== 'function') return;

    const isEn = activeLang === 'en';
    const headingId = container.id ? `${container.id}-heading` : 'iceland-esim-banner-heading';
    const partners = globalScope.getIcelandPartnersByCategory('esim');

    container.innerHTML = `
      <section aria-labelledby="${escapeHtml(headingId)}"
               class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div class="relative overflow-hidden rounded-none border border-white/15 bg-[#06101c] shadow-2xl group">
          <!-- 高解析冰島極光與雪山背景圖 -->
          <img src="${BANNER_BG_PRIMARY}"
               onerror="this.onerror=null;this.src='${BANNER_BG_FALLBACK}';"
               alt="Iceland Arctic Landscape & Northern Lights"
               class="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-1000 brightness-75 contrast-105">

          <!-- 極夜深海藍漸層遮罩 -->
          <div class="absolute inset-0 bg-gradient-to-r from-[#06101c]/95 via-[#06101c]/80 to-[#06101c]/65"></div>
          <div class="absolute inset-0 bg-gradient-to-t from-[#06101c]/90 via-transparent to-[#06101c]/40"></div>

          <!-- 橫幅主體內容 -->
          <div class="relative z-10 p-6 sm:p-10 lg:p-12 space-y-8">
            <header class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/15 pb-6">
              <div class="space-y-1.5">
                <span class="text-[11px] font-mono uppercase tracking-[0.25em] text-cyan-300 block font-semibold">
                  ${escapeHtml(BANNER_COPY.eyebrow)}
                </span>
                <h2 id="${escapeHtml(headingId)}" class="font-editorial text-3xl sm:text-4xl lg:text-5xl text-white font-normal tracking-[0.03em] leading-tight">
                  ${escapeHtml(BANNER_COPY.titleEn)}
                </h2>
                <p class="text-xs sm:text-sm text-cyan-200/90 font-sans font-light tracking-[0.15em]">
                  ${escapeHtml(isEn ? BANNER_COPY.subtitleEn : BANNER_COPY.subtitleZh)}
                </p>
              </div>

              <!-- 精簡雙語切換 [ 中文 | EN ] -->
              <div class="inline-flex items-center border border-white/20 bg-[#06101c]/80 backdrop-blur-md rounded-none shrink-0 self-start sm:self-end" role="group" aria-label="Language Switch">
                <button type="button"
                        data-partner-lang-btn="zh"
                        aria-pressed="${!isEn}"
                        class="px-3 py-1.5 rounded-none text-xs font-mono font-bold tracking-wider transition-colors cursor-pointer ${!isEn ? 'bg-cyan-400 text-[#05070B]' : 'text-slate-300 hover:text-white'}">
                  中文
                </button>
                <span class="text-white/25 text-xs select-none">|</span>
                <button type="button"
                        data-partner-lang-btn="en"
                        aria-pressed="${isEn}"
                        class="px-3 py-1.5 rounded-none text-xs font-mono font-bold tracking-wider transition-colors cursor-pointer ${isEn ? 'bg-cyan-400 text-[#05070B]' : 'text-slate-300 hover:text-white'}">
                  EN
                </button>
              </div>
            </header>

            <!-- 三大網卡入口按鈕（Airalo / Saily / Yesim） -->
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
              ${partners.map((partner, idx) => renderBannerButton(partner, activeLang, idx)).join('')}
            </div>

            <!-- 底部簡短品牌合作說明 -->
            <footer class="pt-2 text-[11px] font-sans text-slate-400/90 tracking-wide">
              ${escapeHtml(isEn ? BANNER_COPY.noteEn : BANNER_COPY.noteZh)}
            </footer>
          </div>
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
