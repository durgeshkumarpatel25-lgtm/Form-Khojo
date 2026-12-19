import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CITIZEN_BLOG_GUIDES } from "@/data/blogs";
import { buildBreadcrumbJsonLd } from "@/lib/seo/jsonld";
import { buildPageMetadata, getSiteBaseUrl } from "@/lib/seo/metadata";

export function generateStaticParams() {
  return CITIZEN_BLOG_GUIDES.map((b) => ({ slug: b.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }) {
  const post = CITIZEN_BLOG_GUIDES.find((b) => b.slug === params.slug);
  if (!post) {
    return buildPageMetadata({
      title: "Guide Not Found",
      description: "Guide not found",
      path: `/blogs/${params.slug}`,
      noIndex: true,
    });
  }
  return buildPageMetadata({
    title: post.title,
    description: post.summary,
    path: `/blogs/${post.slug}`,
  });
}

export default function BlogDetailPage({ params }: { params: { slug: string } }) {
  const post = CITIZEN_BLOG_GUIDES.find((b) => b.slug === params.slug);
  if (!post) notFound();

  const baseUrl = getSiteBaseUrl();
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Guides & Blogs", path: "/blogs" },
    { name: post.title, path: `/blogs/${post.slug}` },
  ]);

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.summary,
    datePublished: post.publishedDate,
    author: { "@type": "Organization", name: "FormKhojo Editorial" },
    publisher: { "@type": "Organization", name: "FormKhojo", url: baseUrl },
    mainEntityOfPage: `${baseUrl}/blogs/${post.slug}`,
  };

  return (
    <article className="mx-auto max-w-4xl px-4 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />

      <nav aria-label="Breadcrumb" className="mb-4 text-sm text-slate-600">
        <Link href="/" className="hover:underline">
          Home
        </Link>{" "}
        /{" "}
        <Link href="/blogs" className="hover:underline">
          Guides &amp; Blogs
        </Link>{" "}
        / <span className="font-semibold text-slate-900">{post.title}</span>
      </nav>

      <header className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
        <div className="flex flex-wrap gap-2 text-xs font-bold">
          <span className="rounded-full bg-brand-blue-light px-2.5 py-1 text-brand-blue">
            {post.category}
          </span>
          <span className="text-slate-600">
            {post.readTime} • Updated {post.publishedDate}
          </span>
        </div>
        <h1 className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl">{post.title}</h1>
        <p className="mt-1 text-sm font-semibold text-brand-emerald">{post.titleHi}</p>
        <p className="mt-3 text-sm text-slate-700 sm:text-base">{post.summary}</p>
      </header>

      <div className="mt-8 space-y-6">
        {post.sections.map((sec) => (
          <section key={sec.heading} className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-extrabold text-brand-blue">{sec.heading}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-800 sm:text-base">{sec.body}</p>
          </section>
        ))}
      </div>

      {post.relatedToolSlug && (
        <div className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-sm font-extrabold text-emerald-950">
              Try the Free Tool Mentioned in This Guide
            </div>
            <div className="text-xs text-emerald-800">
              Runs 100% locally in your browser with zero uploads.
            </div>
          </div>
          <Link
            href={`/tools/${post.relatedToolSlug}`}
            className="inline-flex min-h-[44px] items-center rounded-xl bg-brand-emerald px-5 text-sm font-bold text-white hover:bg-brand-emerald-dark"
          >
            Open Tool Now →
          </Link>
        </div>
      )}
    </article>
  );
}
