"use client";

import React, { useState } from "react";
import { Download, Upload } from "lucide-react";
import { padJpegToExactBytes } from "@/lib/tools/exact-size";

type ImageToolMode = "photo-resizer" | "signature-resizer" | "image-compressor";

const PHOTO_PRESETS = [
  { label: "SSC / OTR (350 x 450 px)", width: 350, height: 450, maxKb: 50 },
  { label: "UPSC / IAS (350 x 350 px)", width: 350, height: 350, maxKb: 100 },
  { label: "CG Vyapam / State PSC (200 x 230 px)", width: 200, height: 230, maxKb: 40 },
  { label: "Passport India (413 x 531 px)", width: 413, height: 531, maxKb: 100 },
];

const SIGN_PRESETS = [
  { label: "SSC / Bank Signature (140 x 60 px)", width: 140, height: 60, maxKb: 20 },
  { label: "UPSC / State PSC (300 x 120 px)", width: 300, height: 120, maxKb: 40 },
];

async function renderCanvasUnderLimit(
  img: HTMLImageElement,
  targetW: number,
  targetH: number,
  targetBytes: number,
  grayscale: boolean
): Promise<Uint8Array> {
  let scale = 1.0;

  for (let scaleTry = 0; scaleTry < 5; scaleTry++) {
    const w = Math.max(20, Math.round(targetW * scale));
    const h = Math.max(20, Math.round(targetH * scale));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) break;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);
    if (grayscale) {
      ctx.filter = "grayscale(100%) contrast(135%)";
    }
    ctx.drawImage(img, 0, 0, w, h);

    let bestBytes: Uint8Array | null = null;
    let low = 0.05;
    let high = 0.98;
    for (let i = 0; i < 10; i++) {
      const mid = (low + high) / 2;
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", mid)
      );
      if (!blob) break;
      if (blob.size <= targetBytes) {
        bestBytes = new Uint8Array(await blob.arrayBuffer());
        // Leave >= 4 bytes room if possible for exact COM padding
        if (targetBytes - blob.size < 4 && mid > 0.1) {
          high = mid - 0.01;
        } else {
          low = mid;
        }
      } else {
        high = mid;
      }
    }

    if (bestBytes) {
      return bestBytes;
    }

    // Even at lowest quality, image exceeded targetBytes; step down scale slightly
    scale *= 0.8;
  }

  // Fallback low-quality render
  const fallbackCanvas = document.createElement("canvas");
  fallbackCanvas.width = Math.max(20, Math.round(targetW * 0.5));
  fallbackCanvas.height = Math.max(20, Math.round(targetH * 0.5));
  const fCtx = fallbackCanvas.getContext("2d");
  if (fCtx) {
    fCtx.fillStyle = "#ffffff";
    fCtx.fillRect(0, 0, fallbackCanvas.width, fallbackCanvas.height);
    fCtx.drawImage(img, 0, 0, fallbackCanvas.width, fallbackCanvas.height);
  }
  const blob = await new Promise<Blob | null>((resolve) =>
    fallbackCanvas.toBlob(resolve, "image/jpeg", 0.2)
  );
  return blob ? new Uint8Array(await blob.arrayBuffer()) : new Uint8Array();
}

export function ImageToolsClient({ mode }: { mode: ImageToolMode }) {
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [previewSrc, setPreviewSrc] = useState<string>("");
  const [width, setWidth] = useState<number>(mode === "signature-resizer" ? 300 : 350);
  const [height, setHeight] = useState<number>(mode === "signature-resizer" ? 120 : 450);
  const [targetKb, setTargetKb] = useState<number>(mode === "signature-resizer" ? 20 : 50);
  const [exactKbMatch, setExactKbMatch] = useState<boolean>(true);
  const [grayscale, setGrayscale] = useState<boolean>(mode === "signature-resizer");
  const [outputUrl, setOutputUrl] = useState<string>("");
  const [outputBytes, setOutputBytes] = useState<number>(0);
  const [outputDims, setOutputDims] = useState<string>("");
  const [error, setError] = useState<string>("");

  function handleFileChange(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please upload a valid image file (JPG, PNG, or WebP).");
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      setError("Maximum supported local image size is 20 MB.");
      return;
    }
    setError("");
    setSourceFile(file);
    setOutputUrl("");
    const reader = new FileReader();
    reader.onload = () => setPreviewSrc(String(reader.result || ""));
    reader.readAsDataURL(file);
  }

  async function processImage() {
    if (!previewSrc) return;
    const img = new Image();
    img.src = previewSrc;
    await new Promise((resolve) => {
      img.onload = resolve;
    });

    const outW = mode === "image-compressor" ? img.width : Math.max(20, width);
    const outH = mode === "image-compressor" ? img.height : Math.max(20, height);
    const desiredBytes = Math.max(4096, Math.round(targetKb * 1024));

    let jpegBytes = await renderCanvasUnderLimit(img, outW, outH, desiredBytes, grayscale);
    if (exactKbMatch) {
      jpegBytes = padJpegToExactBytes(jpegBytes, desiredBytes);
    }

    const finalBlob = new Blob([new Uint8Array(jpegBytes)], { type: "image/jpeg" });
    if (outputUrl) URL.revokeObjectURL(outputUrl);
    setOutputUrl(URL.createObjectURL(finalBlob));
    setOutputBytes(finalBlob.size);
    setOutputDims(`${outW} × ${outH} px`);
  }

  const presets =
    mode === "photo-resizer" ? PHOTO_PRESETS : mode === "signature-resizer" ? SIGN_PRESETS : [];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center">
        <label className="inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-xl bg-brand-blue px-5 font-bold text-white hover:bg-brand-blue-dark">
          <Upload className="h-5 w-5" />
          <span>
            {sourceFile ? `Selected: ${sourceFile.name}` : "Choose Image (JPG / PNG / WebP)"}
          </span>
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(e) => handleFileChange(e.target.files?.[0])}
          />
        </label>
        {sourceFile && (
          <p className="mt-2 text-xs font-semibold text-slate-600">
            Original size: {(sourceFile.size / 1024).toFixed(2)} KB
          </p>
        )}
        {error && <p className="mt-2 text-sm font-semibold text-red-700">{error}</p>}
      </div>

      {presets.length > 0 && (
        <div>
          <span className="text-sm font-bold text-slate-800">Quick Exam Presets:</span>
          <div className="mt-2 flex flex-wrap gap-2">
            {presets.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setWidth(p.width);
                  setHeight(p.height);
                  setTargetKb(p.maxKb);
                }}
                className="min-h-[40px] rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800 hover:border-brand-blue"
              >
                {p.label} • {p.maxKb} KB
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {mode !== "image-compressor" && (
          <>
            <div>
              <label className="block text-xs font-bold text-slate-700">Width (px)</label>
              <input
                type="number"
                min={20}
                value={width}
                onChange={(e) => setWidth(Number(e.target.value))}
                className="mt-1 min-h-[46px] w-full rounded-xl border border-slate-300 px-3 text-sm font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700">Height (px)</label>
              <input
                type="number"
                min={20}
                value={height}
                onChange={(e) => setHeight(Number(e.target.value))}
                className="mt-1 min-h-[46px] w-full rounded-xl border border-slate-300 px-3 text-sm font-semibold"
              />
            </div>
          </>
        )}

        <div className={mode === "image-compressor" ? "sm:col-span-3" : ""}>
          <label className="block text-xs font-bold text-slate-700">
            Target Output Size (Exact KB)
          </label>
          <input
            type="number"
            min={5}
            max={5000}
            value={targetKb}
            onChange={(e) => setTargetKb(Math.max(5, Number(e.target.value)))}
            className="mt-1 min-h-[46px] w-full rounded-xl border border-brand-blue px-3 text-sm font-bold text-brand-blue"
          />
        </div>
      </div>

      <div className="flex flex-col gap-2.5">
        <label className="flex items-center gap-2 text-sm font-semibold text-slate-800">
          <input
            type="checkbox"
            checked={exactKbMatch}
            onChange={(e) => setExactKbMatch(e.target.checked)}
            className="h-4 w-4 accent-brand-emerald"
          />
          Exact KB Match (Download at exactly {targetKb}.00 KB — neither oversized nor undersized)
        </label>

        {mode === "signature-resizer" && (
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-800">
            <input
              type="checkbox"
              checked={grayscale}
              onChange={(e) => setGrayscale(e.target.checked)}
              className="h-4 w-4 accent-brand-blue"
            />
            Enhance signature contrast (B&amp;W clean scan look)
          </label>
        )}
      </div>

      <button
        type="button"
        disabled={!previewSrc}
        onClick={processImage}
        className="min-h-[48px] rounded-xl bg-brand-emerald px-6 font-bold text-white hover:bg-brand-emerald-dark disabled:opacity-50"
      >
        Generate {exactKbMatch ? `Exact ${targetKb} KB` : `Under ${targetKb} KB`} JPG
      </button>

      {outputUrl && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
          <h2 className="text-base font-extrabold text-emerald-950">
            Ready! Output Size: {(outputBytes / 1024).toFixed(2)} KB ({outputBytes.toLocaleString()} bytes) • {outputDims}
          </h2>
          <div className="mt-3 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={outputUrl}
              alt="Processed output preview"
              className="max-h-48 rounded-lg border border-slate-300 bg-white"
            />
            <a
              href={outputUrl}
              download={`formkhojo-${mode}-${targetKb}kb.jpg`}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-brand-blue px-5 font-bold text-white hover:bg-brand-blue-dark"
            >
              <Download className="h-5 w-5" /> Download {targetKb} KB JPG
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
