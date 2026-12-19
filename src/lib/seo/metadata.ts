import type { Metadata } from "next";

export function getSiteBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "https://formkhojo.in").replace(/\/+$/, "");
}

export function buildPageMetadata(options: {
  title: string;
  description: string;
  path: string;
  noIndex?: boolean;
}): Metadata {
  const baseUrl = getSiteBaseUrl();
  const canonical = `${baseUrl}${options.path.startsWith("/") ? options.path : `/${options.path}`}`;

  return {
    title: options.title,
    description: options.description,
    alternates: {
      canonical,
    },
    openGraph: {
      title: options.title,
      description: options.description,
      url: canonical,
      siteName: "FormKhojo",
      locale: "en_IN",
      type: "website",
    },
    robots: options.noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
  };
}
