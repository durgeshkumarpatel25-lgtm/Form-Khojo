"use client";

import React, { useState } from "react";
import { PDFDocument } from "pdf-lib";
import { ArrowDown, ArrowUp, Download, Trash2, Upload } from "lucide-react";
import { SmartTextAnalyzer } from "@/lib/tools/calculators";

type PdfToolMode = "jpg-to-pdf" | "pdf-compressor" | "pdf-merger" | "pdf-splitter";

export function PdfToolsClient({ mode }: { mode: PdfToolMode }) {
  const [files, setFiles] = useState<File[]>([]);
  const [pageRange, setPageRange] = useState("1-2");
  const [pageCountInfo, setPageCountInfo] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [resultUrl, setResultUrl] = useState("");
  const [resultStats, setResultStats] = useState("");

  async function handleSelect(fileList: FileList | null) {
    if (!fileList) return;
    const picked = Array.from(fileList);
    setError("");
    setResultUrl("");
    setResultStats("");

    if (mode === "jpg-to-pdf") {
      const valid = picked.filter((f) => f.type === "image/jpeg" || f.type === "image/png");
      if (valid.length === 0) {
        setError("Select JPG or PNG images.");
        return;
      }
      setFiles((prev) => [...prev, ...valid]);
    } else {
      const valid = picked.filter((f) => f.type === "application/pdf" || f.name.endsWith(".pdf"));
      if (valid.length === 0) {
        setError("Select valid PDF files.");
        return;
      }
      if (mode === "pdf-compressor" || mode === "pdf-splitter") {
        setFiles([valid[0]]);
        if (mode === "pdf-splitter") {
          try {
            const bytes = new Uint8Array(await valid[0].arrayBuffer());
            const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
            setPageCountInfo(doc.getPageCount());
          } catch {
            setPageCountInfo(null);
          }
        }
      } else {
        setFiles((prev) => [...prev, ...valid]);
      }
    }
  }

  function moveFile(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= files.length) return;
    const copy = [...files];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    setFiles(copy);
  }

  async function processFiles() {
    if (files.length === 0) return;
    setBusy(true);
    setError("");

    try {
      let pdfBytes: Uint8Array;
      let originalTotal = files.reduce((acc, f) => acc + f.size, 0);

      if (mode === "jpg-to-pdf") {
        const pdf = await PDFDocument.create();
        for (const file of files) {
          const bytes = new Uint8Array(await file.arrayBuffer());
          const embedded =
            file.type === "image/png" ? await pdf.embedPng(bytes) : await pdf.embedJpg(bytes);
          const page = pdf.addPage([595, 842]);
          const maxW = 547;
          const maxH = 794;
          const scale = Math.min(maxW / embedded.width, maxH / embedded.height, 1);
          const drawW = embedded.width * scale;
          const drawH = embedded.height * scale;
          page.drawImage(embedded, {
            x: (595 - drawW) / 2,
            y: (842 - drawH) / 2,
            width: drawW,
            height: drawH,
          });
        }
        pdfBytes = await pdf.save({ useObjectStreams: true });
      } else if (mode === "pdf-compressor") {
        const bytes = new Uint8Array(await files[0].arrayBuffer());
        const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
        src.setTitle("");
        src.setAuthor("");
        src.setSubject("");
        src.setKeywords([]);
        src.setProducer("FormKhojo Local Optimizer");
        pdfBytes = await src.save({ useObjectStreams: true, addDefaultPage: false });
        originalTotal = files[0].size;
      } else if (mode === "pdf-splitter") {
        const bytes = new Uint8Array(await files[0].arrayBuffer());
        const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
        const total = src.getPageCount();
        const indices = SmartTextAnalyzer.parsePageRanges(pageRange, total);
        if (indices.length === 0) {
          setError(`Enter valid page numbers between 1 and ${total} (e.g. 1-2, 4).`);
          setBusy(false);
          return;
        }
        const out = await PDFDocument.create();
        const copied = await out.copyPages(src, indices);
        copied.forEach((p) => out.addPage(p));
        pdfBytes = await out.save({ useObjectStreams: true });
        originalTotal = files[0].size;
      } else {
        if (files.length < 2) {
          setError("Please select at least 2 PDF files to merge.");
          setBusy(false);
          return;
        }
        const merged = await PDFDocument.create();
        for (const file of files) {
          const bytes = new Uint8Array(await file.arrayBuffer());
          const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
          const copied = await merged.copyPages(doc, doc.getPageIndices());
          copied.forEach((p) => merged.addPage(p));
        }
        pdfBytes = await merged.save({ useObjectStreams: true });
      }

      if (resultUrl) URL.revokeObjectURL(resultUrl);
      const blob = new Blob([new Uint8Array(pdfBytes)], { type: "application/pdf" });
      setResultUrl(URL.createObjectURL(blob));
      setResultStats(
        `Original: ${(originalTotal / 1024).toFixed(1)} KB → Output: ${(blob.size / 1024).toFixed(
          1
        )} KB`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? `Could not process PDF: ${err.message}`
          : "Failed to process PDF locally."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center">
        <label className="inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-xl bg-brand-blue px-5 font-bold text-white hover:bg-brand-blue-dark">
          <Upload className="h-5 w-5" />
          <span>
            {mode === "jpg-to-pdf"
              ? "Add JPG / PNG Images"
              : mode === "pdf-compressor"
                ? "Choose PDF to Optimize"
                : mode === "pdf-splitter"
                  ? "Choose PDF to Split / Extract Pages"
                  : "Add PDF Files to Merge"}
          </span>
          <input
            type="file"
            multiple={mode !== "pdf-compressor" && mode !== "pdf-splitter"}
            accept={mode === "jpg-to-pdf" ? "image/jpeg,image/png" : "application/pdf,.pdf"}
            className="sr-only"
            onChange={(e) => handleSelect(e.target.files)}
          />
        </label>
        {pageCountInfo !== null && mode === "pdf-splitter" && (
          <p className="mt-2 text-xs font-bold text-brand-blue">
            Total pages detected: {pageCountInfo}
          </p>
        )}
        {error && <p className="mt-2 text-sm font-semibold text-red-700">{error}</p>}
      </div>

      {mode === "pdf-splitter" && files.length > 0 && (
        <div>
          <label className="block text-sm font-bold text-slate-800">
            Pages to Extract (e.g. <code>1-3, 5</code>)
          </label>
          <input
            type="text"
            value={pageRange}
            onChange={(e) => setPageRange(e.target.value)}
            placeholder="1-2, 4"
            className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
          />
        </div>
      )}

      {files.length > 0 && (
        <ul className="space-y-2">
          {files.map((f, idx) => (
            <li
              key={`${f.name}-${idx}`}
              className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm"
            >
              <span className="truncate font-medium text-slate-900">
                {idx + 1}. {f.name} ({(f.size / 1024).toFixed(1)} KB)
              </span>
              <div className="flex items-center gap-1">
                {files.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => moveFile(idx, -1)}
                      aria-label="Move up"
                      className="rounded p-1.5 hover:bg-slate-100"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveFile(idx, 1)}
                      aria-label="Move down"
                      className="rounded p-1.5 hover:bg-slate-100"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
                  aria-label="Remove file"
                  className="rounded p-1.5 text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <button
        type="button"
        disabled={files.length === 0 || busy}
        onClick={processFiles}
        className="min-h-[48px] rounded-xl bg-brand-emerald px-6 font-bold text-white hover:bg-brand-emerald-dark disabled:opacity-50"
      >
        {busy ? "Processing in Browser..." : "Generate PDF Locally"}
      </button>

      {resultUrl && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
          <p className="text-sm font-bold text-emerald-950">{resultStats}</p>
          <a
            href={resultUrl}
            download={`formkhojo-${mode}.pdf`}
            className="mt-3 inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-brand-blue px-5 font-bold text-white hover:bg-brand-blue-dark"
          >
            <Download className="h-5 w-5" /> Download PDF
          </a>
        </div>
      )}
    </div>
  );
}
