/* Google Analytics 4 + Consent Mode v2 — G-PHEL8KXLBX */
(function () {
  'use strict';

  var GA_ID = 'G-PHEL8KXLBX';
  var STORAGE_KEY = 'rig_cookie_consent';

  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  window.gtag = gtag;

  gtag('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    functionality_storage: 'granted',
    security_storage: 'granted',
    wait_for_update: 500
  });

  function applyFromPrefs(prefs) {
    if (!prefs) return;
    gtag('consent', 'update', {
      analytics_storage: prefs.analytics ? 'granted' : 'denied',
      ad_storage: prefs.marketing ? 'granted' : 'denied',
      ad_user_data: prefs.marketing ? 'granted' : 'denied',
      ad_personalization: prefs.marketing ? 'granted' : 'denied'
    });
  }

  function readStored() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  window.rigGaConsentUpdate = applyFromPrefs;

  /* gtag.js (~175 KB) dopo il load: i comandi restano in coda in dataLayer, LCP e TBT non lo aspettano */
  var gaLoaded = false;
  function loadGtag() {
    if (gaLoaded) return;
    gaLoaded = true;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
  }
  function scheduleGtag() {
    if (window.requestIdleCallback) window.requestIdleCallback(loadGtag, { timeout: 3000 });
    else setTimeout(loadGtag, 1500);
  }
  if (document.readyState === 'complete') scheduleGtag();
  else window.addEventListener('load', scheduleGtag);
  ['pointerdown', 'keydown', 'scroll'].forEach(function (ev) {
    window.addEventListener(ev, loadGtag, { once: true, passive: true });
  });
  gtag('js', new Date());
  gtag('config', GA_ID, { anonymize_ip: true });

  applyFromPrefs(readStored());

  /* Trasparenza AI Act UE — barra sito (tutte le pagine pubbliche con ga-consent) */
  (function loadAiDisclosure() {
    if (/admin\.html$/i.test((location.pathname || ''))) return;
    var css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = '/css/site-ai-disclosure.css?v=11';
    document.head.appendChild(css);
    var s = document.createElement('script');
    s.src = '/js/site-ai-disclosure.js?v=9';
    s.defer = true;
    document.head.appendChild(s);
  })();

  /* Sfondo granuloso + monogramma RI (brand watermark) */
  (function loadBrandAtmosphere() {
    if (/admin\.html$/i.test((location.pathname || ''))) return;
    var css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = '/css/rig-brand-atmosphere.css?v=17';
    document.head.appendChild(css);
    var s = document.createElement('script');
    s.src = '/js/rig-brand-atmosphere.js?v=2';
    s.defer = true;
    document.head.appendChild(s);
  })();

  /* Rifinitura UX trasversale (additiva: non tocca monogramma RI / grana) */
  (function loadUxPolish() {
    if (/admin\.html$/i.test((location.pathname || ''))) return;
    var css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = '/css/rig-ux-polish.css?v=4';
    document.head.appendChild(css);
  })();
})();
