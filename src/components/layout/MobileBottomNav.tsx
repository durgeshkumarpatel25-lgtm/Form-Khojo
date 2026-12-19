"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bookmark, Home, Search, Sparkles, Wrench } from "lucide-react";
import { useFormKhojo } from "@/components/providers/FormKhojoProvider";

export function MobileBottomNav() {
  const pathname = usePathname();
  const { dict, savedIds } = useFormKhojo();

  const items = [
    { href: "/", label: dict.nav.home, icon: Home },
    { href: "/search", label: dict.nav.search, icon: Search },
    { href: "/eligibility-checker", label: dict.nav.eligibility, icon: Sparkles },
    { href: "/tools", label: dict.nav.tools, icon: Wrench },
    { href: "/dashboard", label: dict.nav.saved, icon: Bookmark, badge: savedIds.length },
  ];

  return (
    <nav
      aria-label="Mobile Quick Navigation"
      className="no-print fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 shadow-[0_-2px_10px_rgba(15,23,42,0.06)] backdrop-blur lg:hidden"
    >
      <div className="mx-auto grid max-w-lg grid-cols-5">
        {items.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`relative flex min-h-[58px] flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[11px] font-bold transition-colors ${
                active
                  ? "text-brand-blue bg-blue-50/70"
                  : "text-slate-600 hover:text-brand-blue"
              }`}
            >
              <div className="relative">
                <Icon className="h-5 w-5" aria-hidden="true" />
                {typeof item.badge === "number" && item.badge > 0 && (
                  <span className="absolute -right-2 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-emerald px-1 text-[10px] font-extrabold text-white">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="max-w-full truncate">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
