import type { Metadata } from "next";
import React from "react";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { AdSenseScript } from "@/components/monetization/AdSenseScript";
import { FormKhojoProvider } from "@/components/providers/FormKhojoProvider";
import { buildWebsiteSearchJsonLd } from "@/lib/seo/jsonld";
import { getSiteBaseUrl } from "@/lib/seo/metadata";
import "./globals.css";

const siteUrl = getSiteBaseUrl();
const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined;
const adsenseClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim() || undefined;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "FormKhojo — एक खोज, हजारों अवसर। | Jobs, Schemes, Scholarships & Free Tools",
    template: "%s | FormKhojo",
  },
  description:
    "FormKhojo (formkhojo.in) helps Indian citizens easily discover Government Jobs, Private Jobs, Schemes, Scholarships, Admit Cards, Results & Free Document Tools.",
  manifest: "/manifest.webmanifest",
  verification: googleVerification ? { google: googleVerification } : undefined,
  other: adsenseClient ? { "google-adsense-account": adsenseClient } : undefined,
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: "FormKhojo",
    title: "FormKhojo — एक खोज, हजारों अवसर।",
    description:
      "Simple, accessible Indian citizen assistance platform for opportunities and free form tools.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const websiteJsonLd = buildWebsiteSearchJsonLd();

  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
      </head>
      <body className="flex min-h-screen flex-col bg-white pb-16 text-slate-900 lg:pb-0">
        <AdSenseScript />
        <FormKhojoProvider>
          <SiteHeader />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <SiteFooter />
          <MobileBottomNav />
        </FormKhojoProvider>
      </body>
    </html>
  );
}
