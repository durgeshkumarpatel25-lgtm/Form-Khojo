"use client";

import React, { useEffect, useRef } from "react";

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>>;
  }
}

/**
 * Google AdSense Responsive Slot.
 * - Placed strictly away from Apply / Download / Upload buttons.
 * - Renders nothing until NEXT_PUBLIC_ADSENSE_CLIENT is configured.
 * - Reserves min-height to prevent Cumulative Layout Shift (CLS) on mobile & desktop.
 */
export function AdSlot({ slotId, label = "Advertisement" }: { slotId: string; label?: string }) {
  const client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim();
  const pushedRef = useRef(false);

  useEffect(() => {
    if (!client || pushedRef.current) return;
    pushedRef.current = true;
    try {
      window.adsbygoogle = window.adsbygoogle || [];
      window.adsbygoogle.push({});
    } catch {
      // Ignore AdSense initialization error if blocked by browser extension
    }
  }, [client, slotId]);

  if (!client) {
    return null;
  }

  return (
    <aside
      aria-label={label}
      data-slot={slotId}
      className="no-print my-8 rounded-2xl border border-slate-200 bg-slate-50/70 p-3 text-center"
    >
      <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
        {label}
      </div>
      <div className="min-h-[90px] w-full overflow-hidden">
        <ins
          className="adsbygoogle block"
          style={{ display: "block" }}
          data-ad-client={client}
          data-ad-slot={slotId}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    </aside>
  );
}
