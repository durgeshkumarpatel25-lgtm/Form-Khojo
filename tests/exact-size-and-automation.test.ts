import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import {
  normalizeDataGovRecords,
  normalizeLeverJobs,
  parseRssFeedItems,
} from "@/lib/automation/pipeline";
import { buildToolJsonLd } from "@/lib/seo/jsonld";
import { padJpegToExactBytes, savePdfAtTargetBytes } from "@/lib/tools/exact-size";

describe("Exact-KB Engine, Automation Feeds & Tool SEO", () => {
  it("pads a valid JPEG to the exact requested byte length using COM markers", () => {
    // Minimal synthetic JPEG header (FF D8) + data + EOI (FF D9)
    const minimalJpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x02, 0xff, 0xd9]);
    const targetBytes = 50 * 1024; // Exactly 50 KB
    const padded = padJpegToExactBytes(minimalJpeg, targetBytes);

    expect(padded.length).toBe(targetBytes);
    expect(padded[0]).toBe(0xff);
    expect(padded[1]).toBe(0xd8);
    expect(padded[padded.length - 2]).toBe(0xff);
    expect(padded[padded.length - 1]).toBe(0xd9);
  });

  it("saves an A4 pdf-lib document accurately near requested target KB", async () => {
    const doc = await PDFDocument.create();
    doc.addPage([595.28, 841.89]); // Standard A4
    const targetBytes = 25 * 1024;
    const saved = await savePdfAtTargetBytes(doc, targetBytes, true);
    expect(Math.abs(saved.length - targetBytes)).toBeLessThanOrEqual(32);

    // Reload saved PDF to ensure xref table and structure remain 100% valid
    const reloaded = await PDFDocument.load(saved);
    expect(reloaded.getPageCount()).toBe(1);
  });

  it("normalizes Lever public postings and extracts Chhattisgarh/Indian states", async () => {
    const items = await normalizeLeverJobs(
      "acme-india",
      [
        {
          id: "abc12345",
          text: "Support Engineer",
          hostedUrl: "https://jobs.lever.co/acme-india/abc12345",
          categories: { location: "Raipur, Chhattisgarh" },
        },
      ],
      "src-lever"
    );
    expect(items.length).toBe(1);
    expect(items[0].state).toBe("Chhattisgarh");
    expect(items[0].verificationStatus).toBe("verified");
  });

  it("parses official RSS XML items safely", async () => {
    const xml = `
      <rss><channel>
        <item>
          <title>Chhattisgarh State Recruitment Result Declared</title>
          <link>https://vyapamcg.cgstate.gov.in/notice/1</link>
          <pubDate>Fri, 19 Dec 2026 09:00:00 GMT</pubDate>
        </item>
      </channel></rss>`;
    const parsed = await parseRssFeedItems(xml, "https://vyapamcg.cgstate.gov.in/rss", "src-rss-india");
    expect(parsed.length).toBe(1);
    expect(parsed[0].category).toBe("results");
    expect(parsed[0].state).toBe("Chhattisgarh");
  });

  it("maps data.gov.in open dataset rows into verified OpportunityRecords", async () => {
    const rows = await normalizeDataGovRecords(
      "res-1234",
      [
        {
          title: "Chhattisgarh Post-Matric Scholarship Portal",
          department: "Tribal & Scheduled Caste Development",
          state: "Chhattisgarh",
          url: "https://scholarships.gov.in",
          last_date: "2027-01-31",
        },
      ],
      "src-datagov"
    );
    expect(rows.length).toBe(1);
    expect(rows[0].category).toBe("scholarships");
    expect(rows[0].state).toBe("Chhattisgarh");
  });

  it("builds WebApplication JSON-LD for free tools", () => {
    const jsonLd = buildToolJsonLd({
      slug: "jpg-to-pdf",
      title: "JPG to PDF",
      description: "Convert images to A4 PDF",
    });
    expect(jsonLd["@type"]).toBe("WebApplication");
    expect(jsonLd.offers.price).toBe("0");
  });
});
