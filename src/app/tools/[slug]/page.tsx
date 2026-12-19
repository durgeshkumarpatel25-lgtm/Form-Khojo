import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { CalculatorToolsClient } from "@/components/tools/CalculatorToolsClient";
import { DocumentToolsClient } from "@/components/tools/DocumentToolsClient";
import { ImageToolsClient } from "@/components/tools/ImageToolsClient";
import { PdfToolsClient } from "@/components/tools/PdfToolsClient";
import { SmartPhotoExtrasClient } from "@/components/tools/SmartPhotoExtrasClient";
import { buildBreadcrumbJsonLd, buildToolJsonLd } from "@/lib/seo/jsonld";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { TOOLS_CATALOG } from "@/lib/tools/catalog";

export function generateStaticParams() {
  return TOOLS_CATALOG.map((t) => ({ slug: t.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }) {
  const tool = TOOLS_CATALOG.find((t) => t.slug === params.slug);
  if (!tool) {
    return buildPageMetadata({
      title: "Tool Not Found",
      description: "Tool not found",
      path: `/tools/${params.slug}`,
      noIndex: true,
    });
  }
  return buildPageMetadata({
    title: `${tool.title} (${tool.titleHi}) — Free Online Tool`,
    description: tool.description,
    path: `/tools/${tool.slug}`,
  });
}

export default function ToolDetailPage({ params }: { params: { slug: string } }) {
  const tool = TOOLS_CATALOG.find((t) => t.slug === params.slug);
  if (!tool) notFound();

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Free Tools", path: "/tools" },
    { name: tool.title, path: `/tools/${tool.slug}` },
  ]);
  const toolJsonLd = buildToolJsonLd(tool);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(toolJsonLd) }}
      />
      <nav aria-label="Breadcrumb" className="no-print mb-4 text-sm text-slate-600">
        <Link href="/" className="hover:underline">
          Home
        </Link>{" "}
        /{" "}
        <Link href="/tools" className="hover:underline">
          Free Tools
        </Link>{" "}
        / <span className="font-semibold text-slate-900">{tool.title}</span>
      </nav>

      <header className="no-print mb-6 rounded-2xl border border-slate-200 bg-slate-50 p-6">
        <h1 className="text-2xl font-extrabold text-brand-blue sm:text-3xl">
          {tool.title} • {tool.titleHi}
        </h1>
        <p className="mt-1 text-sm text-slate-700 sm:text-base">{tool.description}</p>
        <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-brand-emerald">
          <ShieldCheck className="h-4 w-4" /> Processed 100% locally in your browser — zero server
          file storage.
        </p>
      </header>

      {tool.slug === "photo-resizer" ||
      tool.slug === "signature-resizer" ||
      tool.slug === "image-compressor" ? (
        <ImageToolsClient mode={tool.slug} />
      ) : tool.slug === "photo-date-stamper" ||
        tool.slug === "photo-sheet-maker" ||
        tool.slug === "photo-sign-combiner" ? (
        <SmartPhotoExtrasClient mode={tool.slug} />
      ) : tool.slug === "jpg-to-pdf" ||
        tool.slug === "pdf-compressor" ||
        tool.slug === "pdf-merger" ||
        tool.slug === "pdf-splitter" ? (
        <PdfToolsClient mode={tool.slug} />
      ) : tool.slug === "age-calculator" ||
        tool.slug === "percentage-calculator" ||
        tool.slug === "cgpa-converter" ||
        tool.slug === "salary-estimator" ||
        tool.slug === "loan-emi-calculator" ||
        tool.slug === "cutoff-percentile-calculator" ||
        tool.slug === "number-to-words-inr" ? (
        <CalculatorToolsClient mode={tool.slug} />
      ) : (
        <DocumentToolsClient
          mode={
            tool.slug as
              | "document-checklist"
              | "resume-builder"
              | "application-letter-generator"
              | "typing-word-counter"
              | "biodata-generator"
          }
        />
      )}
    </div>
  );
}
