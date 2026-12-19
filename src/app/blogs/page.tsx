import React from "react";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import { CITIZEN_BLOG_GUIDES } from "@/data/blogs";
import { buildBreadcrumbJsonLd } from "@/lib/seo/jsonld";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
  title: "Citizen Guides & Exam Preparation Blogs",
  description:
    "Original step-by-step guides on Indian government exams, photo/PDF sizing, Chhattisgarh CG Vyapam, PM-KISAN safety, and resume building.",
  path: "/blogs",
});

export default function BlogsIndexPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Citizen Guides & Blogs", path: "/blogs" },
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <header className="rounded-3xl border border-slate-200 bg-gradient-to-r from-blue-50 to-emerald-50/70 p-6 sm:p-8">
        <h1 className="flex items-center gap-2.5 text-2xl font-extrabold text-brand-blue sm:text-3xl">
          <BookOpen className="h-7 w-7 text-brand-emerald" />
          Citizen Guides &amp; Exam Blogs
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-700 sm:text-base">
          Clear, practical handbooks for Indian students, job seekers, farmers, and citizens — how
          to prepare exact-KB documents, verify official portals, and avoid application rejections.
        </p>
      </header>

      <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
        {CITIZEN_BLOG_GUIDES.map((post) => (
          <article
            key={post.slug}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
          >
            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="rounded-full bg-brand-blue-light px-2.5 py-1 font-bold text-brand-blue">
                  {post.category}
                </span>
                <span className="text-slate-500">
                  {post.readTime} • {post.publishedDate}
                </span>
              </div>
              <h2 className="mt-3 text-lg font-extrabold text-slate-900">
                <Link href={`/blogs/${post.slug}`} className="hover:text-brand-blue hover:underline">
                  {post.title}
                </Link>
              </h2>
              <p className="mt-1 text-xs font-semibold text-brand-emerald">{post.titleHi}</p>
              <p className="mt-2 text-sm text-slate-600">{post.summary}</p>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
              <Link
                href={`/blogs/${post.slug}`}
                className="text-sm font-bold text-brand-blue hover:underline"
              >
                Read Full Guide →
              </Link>
              {post.relatedToolSlug && (
                <Link
                  href={`/tools/${post.relatedToolSlug}`}
                  className="text-xs font-bold text-brand-emerald hover:underline"
                >
                  Open Related Tool →
                </Link>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
