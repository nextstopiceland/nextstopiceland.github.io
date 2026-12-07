/**
 * NEXT STOP: ICELAND — Minimalist Full-Bleed Iceland eSIM Banner Component
 * 冰島行動上網 eSIM 全版面極簡極光橫幅元件（全部 5 大網卡純文字直連）
 */
(function (globalScope) {
  'use strict';

  const BANNER_BG_PRIMARY = 'images/banners/arctic-expeditions-glacier-banner.jpg';
  const BANNER_BG_FALLBACK = 'https://images.unsplash.com/photo-1483728642387-6c3bdd6c93e5?auto=format&fit=crop&w=2000&q=85';

  const ALL_ESIM_LINKS = [
    { name: 'Trip.com', url: 'https://trip.tpk.lu/DryyaJzj' },
    { name: 'Klook', url: 'https://klook.tpk.lu/4PYLPC8Z' },
    { name: 'Airalo', url: 'https://airalo.tpk.lu/PPPaQvcZ' },
    { name: 'Saily', url: 'https://saily.tpk.lu/3CCy5L7C' },
    { name: 'Yesim', url: 'https://yesim.tpk.lu/uxKeJN2v' }
  ];

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function injectPartnersJsonLd() {
    if (!document || !document.head) return;

    const existing = document.getElementById('iceland-partners-jsonld');
    const itemListElements = ALL_ESIM_LINKS.map((partner, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      item: {
        '@type': 'Service',
        name: `${partner.name} Iceland eSIM`,
        serviceType: 'eSIM Mobile Connectivity',
        areaServed: {
          '@type': 'Country',
          name: 'Iceland'
        },
        provider: {
          '@type': 'Organization',
          name: partner.name,
          url: partner.url
        },
        url: partner.url
      }
    }));

    const payload = {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'NEXT STOP: ICELAND eSIM',
      description: 'Iceland eSIM mobile connectivity options: Trip.com, Klook, Airalo, Saily, and Yesim.',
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

  function renderMount(container) {
    if (!container) return;

    const headingId = container.id ? `${container.id}-heading` : 'iceland-esim-banner-heading';
    const linksHtml = ALL_ESIM_LINKS.map((item) => `
      <a href="${escapeHtml(item.url)}"
         target="_blank"
         rel="noopener noreferrer"
         class="text-white underline underline-offset-4 decoration-white/50 hover:text-cyan-300 hover:decoration-cyan-300 transition-colors">${escapeHtml(item.name)}</a>
    `).join('');

    container.innerHTML = `
      <section aria-labelledby="${escapeHtml(headingId)}"
               class="w-full relative overflow-hidden border-y border-white/20 bg-[#06101c] my-12 min-h-[260px] sm:min-h-[320px] flex items-center">
        <img src="${BANNER_BG_PRIMARY}"
             onerror="this.onerror=null;this.src='${BANNER_BG_FALLBACK}';"
             alt="Iceland Glacier"
             loading="lazy"
             class="absolute inset-0 w-full h-full object-cover object-center opacity-80" />
        <div class="absolute inset-0 bg-gradient-to-r from-[#06101c]/80 via-[#06101c]/45 to-[#06101c]/70"></div>
        <div class="relative z-10 w-full max-w-7xl mx-auto px-6 sm:px-10 py-20 sm:py-24 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <h2 id="${escapeHtml(headingId)}" class="font-editorial text-3xl sm:text-4xl text-white tracking-wide drop-shadow">
            Iceland eSIM
          </h2>
          <div class="flex flex-wrap items-center gap-x-8 gap-y-3 text-base sm:text-lg font-editorial tracking-wide">
            ${linksHtml}
          </div>
        </div>
      </section>
    `;
  }

  function renderAllMounts() {
    const containers = document.querySelectorAll('[data-iceland-partners]');
    if (!containers.length) return;

    containers.forEach((container) => renderMount(container));
    injectPartnersJsonLd();
  }

  function initComponent() {
    renderAllMounts();
  }

  globalScope.IcelandPartnersComponent = {
    init: initComponent,
    renderAll: renderAllMounts,
    setLang: function () {},
    syncLang: function () {}
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initComponent);
    } else {
      initComponent();
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
