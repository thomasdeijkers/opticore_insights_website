// Public websites resolve their measurement centrally. Never load a second tag on the legacy .nl shop.
(() => {
  const host = location.hostname.replace(/^www\./, '');
  const domains = ['smartlife-domotica.com', 'opticore-insights.nl', 'opticore-commerce.nl', 'homeassistanthub.nl', 'opentherm-thermostaat.nl', 'sos-knop-ouderen.nl'];
  if (!domains.includes(host) || document.querySelector('script[data-opticore-analytics]')) return;
  const script = document.createElement('script');
  script.dataset.opticoreAnalytics = '1'; script.defer = true;
  script.src = 'https://vps.opticore-insights.nl/operations-dashboard/api/website-analytics/tag.js?host=' + encodeURIComponent(host);
  document.head.append(script);
})();
