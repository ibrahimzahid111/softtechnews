import Script from 'next/script'

const GOOGLE_ANALYTICS_ID = 'G-MQPNHB4HBN'

export default function SettingsScripts() {
  if (!GOOGLE_ANALYTICS_ID) return null

  // Keep analytics out of the critical rendering path. It loads after the
  // visitor interacts or once the initial page has been idle for a while.
  const loader = `
    (function () {
      var loaded = false;
      var timer;
      var events = ['pointerdown', 'touchstart', 'keydown'];
      function loadAnalytics() {
        if (loaded) return;
        loaded = true;
        clearTimeout(timer);
        events.forEach(function (event) {
          window.removeEventListener(event, loadAnalytics);
        });
        window.dataLayer = window.dataLayer || [];
        window.gtag = function () { window.dataLayer.push(arguments); };
        window.gtag('js', new Date());
        window.gtag('config', '${GOOGLE_ANALYTICS_ID}');
        var script = document.createElement('script');
        script.async = true;
        script.src = 'https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ANALYTICS_ID}';
        document.head.appendChild(script);
      }
      events.forEach(function (event) {
        window.addEventListener(event, loadAnalytics, { once: true, passive: true });
      });
      timer = window.setTimeout(loadAnalytics, 8000);
    })();
  `

  return (
    <Script id="deferred-google-analytics" strategy="afterInteractive">
      {loader}
    </Script>
  )
}
