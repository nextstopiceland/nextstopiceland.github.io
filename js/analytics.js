(() => {
  'use strict';

  const measurementId = 'G-7GEJ4E09Q4';
  const affiliateParameters = [
    'partner_id', 'allianceid', 'aff_id', 'a_aid', 'affiliate_id', 'aid'
  ];
  const rentalPartners = new Set(['gocampers.is', 'gocarrental.is', 'gorentals.is']);

  function affiliateDomain(href) {
    let url;
    try {
      url = new URL(href, location.href);
    } catch {
      return null;
    }
    if (!['https:', 'http:'].includes(url.protocol) || url.origin === location.origin) return null;

    const domain = url.hostname.replace(/^www\./, '');
    if (domain.endsWith('.tpk.lu')) return domain;
    const params = new Map([...url.searchParams].map(([key, value]) => [key.toLowerCase(), value]));
    if (rentalPartners.has(domain) && params.get('ref') === 'himydream') return domain;
    return affiliateParameters.some(key => params.get(key)) ? domain : null;
  }

  function track(eventName, parameters = {}) {
    const dataLayer = window.dataLayer = window.dataLayer || [];
    function gtag() { dataLayer.push(arguments); }
    gtag('event', eventName, { ...parameters, send_to: measurementId });
  }

  function trackAffiliate(href) {
    const domain = affiliateDomain(href);
    if (domain) track('affiliate_click', { partner_domain: domain });
  }

  function onLinkClick(event) {
    if (event.defaultPrevented || (event.type === 'auxclick' && event.button !== 1)) return;
    const link = event.target.closest?.('a[href]');
    // The homepage booking button chooses its final URL in its own handler.
    if (link && link.id !== 'hero-check-btn') trackAffiliate(link.href);
  }

  document.addEventListener('click', onLinkClick);
  document.addEventListener('auxclick', onLinkClick);
  window.SiteAnalytics = { track, trackAffiliate };
})();
