"use client";

import React from "react";

/**
 * Monetization Infrastructure Component.
 * Kept strictly away from Apply/Download buttons. Renders nothing until
 * NEXT_PUBLIC_ADSENSE_CLIENT is configured so live visitors see a clean UI.
 */
export function AdSlot({ slotId, label = "Advertisement" }: { slotId: string; label?: string }) {
  const client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;

  if (!client) {
    return null;
  }

  return (
    <aside
      aria-label={label}
      data-slot={slotId}
      className="my-6 rounded-xl border border-slate-200 bg-slate-50 p-3 text-center"
    >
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
