"use client";

import React, { useState } from "react";
import { PDFDocument } from "pdf-lib";
import { ArrowDown, ArrowUp, Download, Trash2, Upload } from "lucide-react";
import { SmartTextAnalyzer } from "@/lib/tools/calculators";
import { savePdfAtTargetBytes } from "@/lib/tools/exact-size";

type PdfToolMode = "jpg-to-pdf" | "pdf-compressor" | "pdf-merger" | "pdf-splitter";

async function reencodeImageToJpeg(file: File, quality: number, maxDim = 1800): Promise<Uint8Array> {
  const dataUrl = await new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.readAsDataURL(file);
  });
  const img = new Image();
  img.src = dataUrl;
  await new Promise((res) => {
    img.onload = res;
  });

  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  const w = Math.max(100, Math.round(img.width * scale));
  const h = Math.max(100, Math.round(img.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
  }
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", quality)
  );
  return blob ? new Uint8Array(await blob.arrayBuffer()) : new Uint8Array();
}

export function PdfToolsClient({ mode }: { mode: PdfToolMode }) {
  const [files, setFiles] = useState<File[]>([]);
  const [pageRange, setPageRange] = useState("1-2");
  const [pageCountInfo, setPageCountInfo] = useState<number | null>(null);
  const [a4Orientation, setA4Orientation] = useState<"auto" | "portrait" | "landscape">("auto");
  const [targetKb, setTargetKb] = useState<number>(200);
  const [useTargetKb, setUseTargetKb] = useState<boolean>(mode === "jpg-to-pdf");
  const [exactKbMatch, setExactKbMatch] = useState<boolean>(false);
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
      const valid = picked.filter((f) => f.type.startsWith("image/"));
      if (valid.length === 0) {
        setError("Select valid image files (JPG, PNG, or WebP).");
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

  async function buildAutoA4Pdf(quality: number, maxDim: number): Promise<PDFDocument> {
    const pdf = await PDFDocument.create();
    for (const file of files) {
      const jpegBytes = await reencodeImageToJpeg(file, quality, maxDim);
      const embedded = await pdf.embedJpg(jpegBytes);
      const isWide = embedded.width > embedded.height;
      const useLandscape =
        a4Orientation === "landscape" || (a4Orientation === "auto" && isWide);

      // Standard ISO A4 in PDF points (595.28 x 841.89)
      const pageW = useLandscape ? 841.89 : 595.28;
      const pageH = useLandscape ? 595.28 : 841.89;
      const margin = 24;
      const page = pdf.addPage([pageW, pageH]);

      const maxW = pageW - margin * 2;
      const maxH = pageH - margin * 2;
      const scale = Math.min(maxW / embedded.width, maxH / embedded.height);
      const drawW = embedded.width * scale;
      const drawH = embedded.height * scale;

      page.drawImage(embedded, {
        x: (pageW - drawW) / 2,
        y: (pageH - drawH) / 2,
        width: drawW,
        height: drawH,
      });
    }
    return pdf;
  }

  async function processFiles() {
    if (files.length === 0) return;
    setBusy(true);
    setError("");

    try {
      let pdfBytes: Uint8Array;
      let originalTotal = files.reduce((acc, f) => acc + f.size, 0);
      const desiredBytes = Math.max(10_240, Math.round(targetKb * 1024));

      if (mode === "jpg-to-pdf") {
        if (!useTargetKb) {
          const pdf = await buildAutoA4Pdf(0.85, 1800);
          pdfBytes = await pdf.save({ useObjectStreams: true });
        } else {
          // Binary search quality so multi-page A4 PDF fits under targetKb cleanly
          let bestPdfDoc = await buildAutoA4Pdf(0.75, 1600);
          let bestBytes = await bestPdfDoc.save({ useObjectStreams: true });

          if (bestBytes.length > desiredBytes) {
            let low = 0.15;
            let high = 0.85;
            for (let i = 0; i < 5; i++) {
              const mid = (low + high) / 2;
              const doc = await buildAutoA4Pdf(mid, mid < 0.35 ? 1100 : 1600);
              const bytes = await doc.save({ useObjectStreams: true });
              if (bytes.length <= desiredBytes) {
                bestPdfDoc = doc;
                bestBytes = bytes;
                low = mid;
              } else {
                high = mid;
              }
            }
          }

          pdfBytes = exactKbMatch
            ? await savePdfAtTargetBytes(bestPdfDoc, desiredBytes, true)
            : bestBytes;
        }
      } else if (mode === "pdf-compressor") {
        const bytes = new Uint8Array(await files[0].arrayBuffer());
        const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
        src.setTitle("");
        src.setAuthor("");
        src.setSubject("");
        src.setKeywords([]);
        src.setProducer("FormKhojo Local Optimizer");
        pdfBytes = useTargetKb && exactKbMatch
          ? await savePdfAtTargetBytes(src, desiredBytes, true)
          : await src.save({ useObjectStreams: true, addDefaultPage: false });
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
        pdfBytes = useTargetKb && exactKbMatch
          ? await savePdfAtTargetBytes(out, desiredBytes, true)
          : await out.save({ useObjectStreams: true });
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
        pdfBytes = useTargetKb && exactKbMatch
          ? await savePdfAtTargetBytes(merged, desiredBytes, true)
          : await merged.save({ useObjectStreams: true });
      }

      if (resultUrl) URL.revokeObjectURL(resultUrl);
      const blob = new Blob([new Uint8Array(pdfBytes)], { type: "application/pdf" });
      setResultUrl(URL.createObjectURL(blob));
      setResultStats(
        `Original: ${(originalTotal / 1024).toFixed(2)} KB → Output A4 PDF: ${(
          blob.size / 1024
        ).toFixed(2)} KB`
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
              ? "Add Photos (Auto Converts to A4 PDF)"
              : mode === "pdf-compressor"
                ? "Choose PDF to Optimize"
                : mode === "pdf-splitter"
                  ? "Choose PDF to Split / Extract Pages"
                  : "Add PDF Files to Merge"}
          </span>
          <input
            type="file"
            multiple={mode !== "pdf-compressor" && mode !== "pdf-splitter"}
            accept={mode === "jpg-to-pdf" ? "image/*" : "application/pdf,.pdf"}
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

      {mode === "jpg-to-pdf" && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-slate-700">
              A4 Page Orientation (Automatic by default)
            </label>
            <select
              value={a4Orientation}
              onChange={(e) => setA4Orientation(e.target.value as "auto" | "portrait" | "landscape")}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold"
            >
              <option value="auto">Automatic A4 (Portrait/Landscape per Image)</option>
              <option value="portrait">A4 Portrait (All Pages)</option>
              <option value="landscape">A4 Landscape (All Pages)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700">
              Target PDF Size (KB)
            </label>
            <input
              type="number"
              min={15}
              max={10000}
              value={targetKb}
              onChange={(e) => setTargetKb(Math.max(15, Number(e.target.value)))}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-brand-blue px-3 text-sm font-bold text-brand-blue"
            />
          </div>
        </div>
      )}

      {mode !== "jpg-to-pdf" && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {mode === "pdf-splitter" && (
            <div>
              <label className="block text-xs font-bold text-slate-700">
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
          <div>
            <label className="block text-xs font-bold text-slate-700">
              Optional Target PDF Size (KB)
            </label>
            <input
              type="number"
              min={15}
              max={10000}
              value={targetKb}
              onChange={(e) => setTargetKb(Math.max(15, Number(e.target.value)))}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
            />
          </div>
        </div>
      )}

      <div className="flex flex-col gap-2">
        <label className="flex items-center gap-2 text-sm font-semibold text-slate-800">
          <input
            type="checkbox"
            checked={useTargetKb}
            onChange={(e) => setUseTargetKb(e.target.checked)}
            className="h-4 w-4 accent-brand-blue"
          />
          Optimize PDF to fit {targetKb} KB limit
        </label>

        {useTargetKb && (
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-800">
            <input
              type="checkbox"
              checked={exactKbMatch}
              onChange={(e) => setExactKbMatch(e.target.checked)}
              className="h-4 w-4 accent-brand-emerald"
            />
            Exact KB Match (Calibrate output PDF to match ~{targetKb} KB)
          </label>
        )}
      </div>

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
        {busy ? "Processing in Browser..." : mode === "jpg-to-pdf" ? "Create Automatic A4 PDF" : "Generate PDF Locally"}
      </button>

      {resultUrl && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
          <p className="text-sm font-bold text-emerald-950">{resultStats}</p>
          <a
            href={resultUrl}
            download={`formkhojo-${mode}-${useTargetKb ? `${targetKb}kb` : "a4"}.pdf`}
            className="mt-3 inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-brand-blue px-5 font-bold text-white hover:bg-brand-blue-dark"
          >
            <Download className="h-5 w-5" /> Download PDF
          </a>
        </div>
      )}
    </div>
  );
}
