(() => {
  const mode = window.matchMedia('(display-mode: standalone), (display-mode: minimal-ui), (display-mode: window-controls-overlay)');
  const stateKey = 'opticoreWebAppPrevious';
  const fallbackKey = 'opticoreWebAppHomeFallback';
  const labels = {
    nl: ['Terug', 'Naar de startpagina'],
    en: ['Back', 'Go to the home page'],
    de: ['Zurück', 'Zur Startseite'],
    fr: ['Retour', 'Retour à l’accueil']
  };
  let button;

  function previousPageExists() {
    // The Navigation API only exposes prior entries from this app's origin.
    if (window.navigation) return window.navigation.canGoBack;
    return history.length > 1 && history.state?.[stateKey] === true;
  }

  function showBackButton() {
    const installed = navigator.standalone === true || mode.matches;
    if (!installed && !button) return;
    const language = document.documentElement.lang.toLowerCase().split('-')[0];
    const [backLabel, homeLabel] = labels[language] || labels.nl;
    const locale = location.pathname.match(/^\/(en|de|fr)(?:\/|$)/)?.[1];
    const home = locale ? '/' + locale + '/' : '/';
    const currentPath = location.pathname.replace(/(?:\/index\.html)?\/?$/, '/');
    const hasPrevious = previousPageExists();

    if (!button) {
      const css = document.createElement('link');
      css.rel = 'stylesheet';
      css.href = '/webapp-back.css?v=1';
      document.head.append(css);

      button = document.createElement('button');
      button.type = 'button';
      button.className = 'webapp-back-button';
      button.hidden = true;
      button.innerHTML = '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 19-7-7 7-7M5 12h14"/></svg>';
      button.addEventListener('click', () => {
        if (previousPageExists()) {
          history.back();
          return;
        }
        try { sessionStorage.setItem(fallbackKey, new URL(home, location.origin).href); } catch {}
        location.replace(home);
      });
      document.body.append(button);
    }

    const label = hasPrevious ? backLabel : homeLabel;
    button.setAttribute('aria-label', label);
    button.title = label;
    button.hidden = !installed || (!hasPrevious && currentPath === home && !location.search && !location.hash);
  }

  let fromFallback = false;
  try {
    fromFallback = sessionStorage.getItem(fallbackKey) === location.href;
    sessionStorage.removeItem(fallbackKey);
  } catch {}
  if (!window.navigation && !fromFallback && document.referrer && !history.state?.[stateKey]) {
    const referrer = new URL(document.referrer);
    if (referrer.origin === location.origin && referrer.href !== location.href && history.length > 1) {
      history.replaceState({ ...history.state, [stateKey]: true }, '');
    }
  }
  showBackButton();
  window.addEventListener('pageshow', showBackButton);
  window.addEventListener('popstate', showBackButton);
  mode.addEventListener('change', showBackButton);
})();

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
