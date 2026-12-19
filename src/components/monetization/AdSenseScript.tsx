"use client";

import React from "react";
import Script from "next/script";

/**
 * Loads Google AdSense script strictly after NEXT_PUBLIC_ADSENSE_CLIENT is configured.
 * Zero performance cost until activated.
 */
export function AdSenseScript() {
  const client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim();
  if (!client) return null;

  return (
    <Script
      id="fk-adsense-js"
      async
      strategy="afterInteractive"
      crossOrigin="anonymous"
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(
        client
      )}`}
    />
  );
}
