"use client";

import React, { useState } from "react";
import { Download, Upload } from "lucide-react";

type ImageToolMode = "photo-resizer" | "signature-resizer" | "image-compressor";

const PHOTO_PRESETS = [
  { label: "SSC / OTR (350 x 450 px)", width: 350, height: 450, maxKb: 50 },
  { label: "UPSC / IAS (350 x 350 px)", width: 350, height: 350, maxKb: 100 },
  { label: "Passport India (413 x 531 px)", width: 413, height: 531, maxKb: 100 },
];

const SIGN_PRESETS = [
  { label: "SSC / Bank Signature (140 x 60 px)", width: 140, height: 60, maxKb: 20 },
  { label: "UPSC / State PSC (300 x 120 px)", width: 300, height: 120, maxKb: 40 },
];

export function ImageToolsClient({ mode }: { mode: ImageToolMode }) {
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [previewSrc, setPreviewSrc] = useState<string>("");
  const [width, setWidth] = useState<number>(mode === "signature-resizer" ? 300 : 350);
  const [height, setHeight] = useState<number>(mode === "signature-resizer" ? 120 : 450);
  const [targetKb, setTargetKb] = useState<number>(mode === "signature-resizer" ? 30 : 50);
  const [quality, setQuality] = useState<number>(80);
  const [grayscale, setGrayscale] = useState<boolean>(mode === "signature-resizer");
  const [outputUrl, setOutputUrl] = useState<string>("");
  const [outputBytes, setOutputBytes] = useState<number>(0);
  const [error, setError] = useState<string>("");

  function handleFileChange(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please upload a valid image file (JPG, PNG, or WebP).");
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setError("Maximum supported local image size is 15 MB.");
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

    const canvas = document.createElement("canvas");
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, outW, outH);
    if (grayscale) {
      ctx.filter = "grayscale(100%) contrast(135%)";
    }
    ctx.drawImage(img, 0, 0, outW, outH);

    let bestBlob: Blob | null = null;
    if (mode === "image-compressor") {
      bestBlob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", quality / 100)
      );
    } else {
      // Binary search quality to fit under targetKb
      let low = 0.1;
      let high = 0.95;
      for (let i = 0; i < 7; i++) {
        const mid = (low + high) / 2;
        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, "image/jpeg", mid)
        );
        if (!blob) break;
        if (blob.size <= targetKb * 1024) {
          bestBlob = blob;
          low = mid;
        } else {
          high = mid;
        }
      }
      if (!bestBlob) {
        bestBlob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, "image/jpeg", 0.15)
        );
      }
    }

    if (bestBlob) {
      if (outputUrl) URL.revokeObjectURL(outputUrl);
      setOutputUrl(URL.createObjectURL(bestBlob));
      setOutputBytes(bestBlob.size);
    }
  }

  const presets = mode === "photo-resizer" ? PHOTO_PRESETS : mode === "signature-resizer" ? SIGN_PRESETS : [];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center">
        <label className="inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-xl bg-brand-blue px-5 font-bold text-white hover:bg-brand-blue-dark">
          <Upload className="h-5 w-5" />
          <span>{sourceFile ? `Selected: ${sourceFile.name}` : "Choose Image (JPG / PNG / WebP)"}</span>
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(e) => handleFileChange(e.target.files?.[0])}
          />
        </label>
        {sourceFile && (
          <p className="mt-2 text-xs text-slate-600">
            Original size: {(sourceFile.size / 1024).toFixed(1)} KB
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
                {p.label} • Max {p.maxKb} KB
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {mode !== "image-compressor" ? (
          <>
            <div>
              <label className="block text-xs font-bold text-slate-700">Width (px)</label>
              <input
                type="number"
                value={width}
                onChange={(e) => setWidth(Number(e.target.value))}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700">Height (px)</label>
              <input
                type="number"
                value={height}
                onChange={(e) => setHeight(Number(e.target.value))}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700">Max Target Size (KB)</label>
              <input
                type="number"
                value={targetKb}
                onChange={(e) => setTargetKb(Number(e.target.value))}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>
          </>
        ) : (
          <div className="sm:col-span-3">
            <label className="block text-sm font-bold text-slate-700">
              Compression Quality: {quality}%
            </label>
            <input
              type="range"
              min={15}
              max={95}
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
              className="mt-2 w-full"
            />
          </div>
        )}
      </div>

      {mode === "signature-resizer" && (
        <label className="flex items-center gap-2 text-sm font-semibold text-slate-800">
          <input
            type="checkbox"
            checked={grayscale}
            onChange={(e) => setGrayscale(e.target.checked)}
            className="h-4 w-4"
          />
          Enhance signature contrast (B&W clean scan look)
        </label>
      )}

      <button
        type="button"
        disabled={!previewSrc}
        onClick={processImage}
        className="min-h-[48px] rounded-xl bg-brand-emerald px-6 font-bold text-white hover:bg-brand-emerald-dark disabled:opacity-50"
      >
        Process Image Locally
      </button>

      {outputUrl && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
          <h2 className="text-base font-bold text-emerald-950">
            Ready! Output Size: {(outputBytes / 1024).toFixed(1)} KB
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
              download={`formkhojo-${mode}.jpg`}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-brand-blue px-5 font-bold text-white hover:bg-brand-blue-dark"
            >
              <Download className="h-5 w-5" /> Download JPG
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
