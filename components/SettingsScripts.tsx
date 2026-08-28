'use client'

import Script from 'next/script'

const GOOGLE_ANALYTICS_ID = ''   // ← paste your G-XXXXXXXXXX here
const ADSENSE_PUBLISHER_ID = '' // ← paste your ca-pub-XXXXXXXXXXXXXXXX here

export default function SettingsScripts() {
  return (
    <>
      {GOOGLE_ANALYTICS_ID && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ANALYTICS_ID}`} strategy="afterInteractive" />
          <Script id="google-analytics" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${GOOGLE_ANALYTICS_ID}');`}
          </Script>
        </>
      )}
      {ADSENSE_PUBLISHER_ID && (
        <Script async src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_PUBLISHER_ID}`} crossOrigin="anonymous" />
      )}
    </>
  )
}
