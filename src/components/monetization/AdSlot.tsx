"use client";

import React from "react";

/**
 * Monetization Infrastructure Component.
 * Strictly kept away from Apply/Download buttons. Renders an AdSense unit ONLY
 * when NEXT_PUBLIC_ADSENSE_CLIENT is configured; never shows misleading fake ads.
 */
export function AdSlot({ slotId, label = "Advertisement" }: { slotId: string; label?: string }) {
  const client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;

  if (!client) {
    return (
      <aside
        aria-label="Ad space placeholder"
        className="my-6 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-center text-xs text-slate-500"
      >
        {label} Slot ({slotId}) — Configure <code>NEXT_PUBLIC_ADSENSE_CLIENT</code> after site
        approval to activate.
      </aside>
    );
  }

  return (
    <aside aria-label={label} className="my-6 rounded-xl border border-slate-200 bg-slate-50 p-3 text-center">
      <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
        {label}
      </div>
      <ins
        className="adsbygoogle block"
        style={{ display: "block" }}
        data-ad-client={client}
        data-ad-slot={slotId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
