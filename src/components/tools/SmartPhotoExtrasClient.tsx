"use client";

import React, { useState } from "react";
import { Download, Printer, Upload } from "lucide-react";
import { padJpegToExactBytes } from "@/lib/tools/exact-size";

type ExtraPhotoMode = "photo-date-stamper" | "photo-sheet-maker" | "photo-sign-combiner";

export function SmartPhotoExtrasClient({ mode }: { mode: ExtraPhotoMode }) {
  if (mode === "photo-date-stamper") return <PhotoDateStamper />;
  if (mode === "photo-sign-combiner") return <PhotoSignCombiner />;
  return <PhotoSheetMaker />;
}

function PhotoDateStamper() {
  const [previewSrc, setPreviewSrc] = useState("");
  const [candidateName, setCandidateName] = useState("RAHUL VERMA");
  const [photoDate, setPhotoDate] = useState(new Date().toISOString().slice(0, 10));
  const [targetKb, setTargetKb] = useState(50);
  const [outputUrl, setOutputUrl] = useState("");
  const [outputKb, setOutputKb] = useState(0);
  const [error, setError] = useState("");

  function handleFile(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please upload a valid JPG or PNG passport photo.");
      return;
    }
    setError("");
    setOutputUrl("");
    const reader = new FileReader();
    reader.onload = () => setPreviewSrc(String(reader.result || ""));
    reader.readAsDataURL(file);
  }

  async function generateStampedPhoto() {
    if (!previewSrc) return;
    const img = new Image();
    img.src = previewSrc;
    await new Promise((res) => {
      img.onload = res;
    });

    const width = 350;
    const height = 450;
    const stripHeight = 84;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height - stripHeight);

    // Crisp white footer strip with black border line & centered text
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, height - stripHeight, width, stripHeight);
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, height - stripHeight);
    ctx.lineTo(width, height - stripHeight);
    ctx.stroke();

    const formattedDate = photoDate.split("-").reverse().join("-");
    ctx.fillStyle = "#000000";
    ctx.textAlign = "center";
    ctx.font = "bold 20px Arial, sans-serif";
    ctx.fillText(candidateName.trim().toUpperCase().slice(0, 24), width / 2, height - 48);
    ctx.font = "bold 18px Arial, sans-serif";
    ctx.fillText(`DOP: ${formattedDate}`, width / 2, height - 18);

    let bestBytes: Uint8Array | null = null;
    const desiredBytes = Math.max(4096, Math.round(targetKb * 1024));
    let low = 0.1;
    let high = 0.98;
    for (let i = 0; i < 8; i++) {
      const mid = (low + high) / 2;
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", mid)
      );
      if (!blob) break;
      if (blob.size <= desiredBytes) {
        bestBytes = new Uint8Array(await blob.arrayBuffer());
        if (desiredBytes - blob.size < 4 && mid > 0.15) {
          high = mid - 0.01;
        } else {
          low = mid;
        }
      } else {
        high = mid;
      }
    }
    if (!bestBytes) {
      const fallback = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", 0.25)
      );
      if (fallback) bestBytes = new Uint8Array(await fallback.arrayBuffer());
    }

    if (bestBytes) {
      const exactBytes = padJpegToExactBytes(bestBytes, desiredBytes);
      const finalBlob = new Blob([new Uint8Array(exactBytes)], { type: "image/jpeg" });
      if (outputUrl) URL.revokeObjectURL(outputUrl);
      setOutputUrl(URL.createObjectURL(finalBlob));
      setOutputKb(Number((finalBlob.size / 1024).toFixed(2)));
    }
  }

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center">
        <label className="inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-xl bg-brand-blue px-5 font-bold text-white hover:bg-brand-blue-dark">
          <Upload className="h-5 w-5" />
          <span>{previewSrc ? "Change Passport Photo" : "Upload Passport Photo"}</span>
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
        </label>
        {error && <p className="mt-2 text-sm font-semibold text-red-700">{error}</p>}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className="block text-xs font-bold text-slate-700">Candidate Name</label>
          <input
            type="text"
            value={candidateName}
            onChange={(e) => setCandidateName(e.target.value)}
            className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700">Date of Photo (DOP)</label>
          <input
            type="date"
            value={photoDate}
            onChange={(e) => setPhotoDate(e.target.value)}
            className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700">Max File Size (KB)</label>
          <input
            type="number"
            min={15}
            max={200}
            value={targetKb}
            onChange={(e) => setTargetKb(Number(e.target.value))}
            className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
          />
        </div>
      </div>

      <button
        type="button"
        disabled={!previewSrc}
        onClick={generateStampedPhoto}
        className="min-h-[48px] rounded-xl bg-brand-emerald px-6 font-bold text-white hover:bg-brand-emerald-dark disabled:opacity-50"
      >
        Generate Name & Date Photo (350×450 px)
      </button>

      {outputUrl && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
          <div className="text-sm font-bold text-emerald-950">
            Ready! Size: {outputKb} KB (350 × 450 px)
          </div>
          <div className="mt-3 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={outputUrl}
              alt="Name and date stamped passport photo"
              className="h-44 rounded-lg border border-slate-300 bg-white"
            />
            <a
              href={outputUrl}
              download="formkhojo-photo-name-date.jpg"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-brand-blue px-5 font-bold text-white hover:bg-brand-blue-dark"
            >
              <Download className="h-5 w-5" /> Download Stamped JPG
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

function PhotoSheetMaker() {
  const [previewSrc, setPreviewSrc] = useState("");
  const [sheetSize, setSheetSize] = useState<"4x6" | "a4">("4x6");
  const [count, setCount] = useState<6 | 8 | 12>(8);
  const [outputUrl, setOutputUrl] = useState("");

  function handleFile(file?: File) {
    if (!file || !file.type.startsWith("image/")) return;
    setOutputUrl("");
    const reader = new FileReader();
    reader.onload = () => setPreviewSrc(String(reader.result || ""));
    reader.readAsDataURL(file);
  }

  async function buildSheet() {
    if (!previewSrc) return;
    const img = new Image();
    img.src = previewSrc;
    await new Promise((res) => {
      img.onload = res;
    });

    // 300 DPI dimensions
    const canvasW = sheetSize === "4x6" ? 1800 : 2480;
    const canvasH = sheetSize === "4x6" ? 1200 : 3508;
    const photoW = 413; // ~3.5cm @ 300dpi
    const photoH = 531; // ~4.5cm @ 300dpi

    const cols = sheetSize === "4x6" ? 4 : 4;
    const gap = 28;

    const canvas = document.createElement("canvas");
    canvas.width = canvasW;
    canvas.height = canvasH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvasW, canvasH);

    const startX = Math.max(20, (canvasW - (cols * photoW + (cols - 1) * gap)) / 2);
    const startY = 40;

    for (let i = 0; i < count; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = startX + col * (photoW + gap);
      const y = startY + row * (photoH + gap);
      if (y + photoH > canvasH - 20) break;

      ctx.drawImage(img, x, y, photoW, photoH);
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, photoW, photoH);
    }

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.92)
    );
    if (blob) {
      if (outputUrl) URL.revokeObjectURL(outputUrl);
      setOutputUrl(URL.createObjectURL(blob));
    }
  }

  return (
    <div className="space-y-5">
      <div className="no-print rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center">
        <label className="inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-xl bg-brand-blue px-5 font-bold text-white hover:bg-brand-blue-dark">
          <Upload className="h-5 w-5" />
          <span>{previewSrc ? "Change Passport Photo" : "Upload 1 Passport Photo"}</span>
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
        </label>
      </div>

      <div className="no-print grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-bold text-slate-700">Paper Size</label>
          <select
            value={sheetSize}
            onChange={(e) => setSheetSize(e.target.value as "4x6" | "a4")}
            className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold"
          >
            <option value="4x6">4 × 6 Inch Photo Paper (Up to 8 photos)</option>
            <option value="a4">A4 Sheet (Up to 12+ photos)</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700">Number of Copies</label>
          <select
            value={count}
            onChange={(e) => setCount(Number(e.target.value) as 6 | 8 | 12)}
            className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold"
          >
            <option value={6}>6 Passport Photos</option>
            <option value={8}>8 Passport Photos</option>
            <option value={12}>12 Passport Photos (Use A4)</option>
          </select>
        </div>
      </div>

      <button
        type="button"
        disabled={!previewSrc}
        onClick={buildSheet}
        className="no-print min-h-[48px] rounded-xl bg-brand-emerald px-6 font-bold text-white hover:bg-brand-emerald-dark disabled:opacity-50"
      >
        Create Printable Photo Sheet
      </button>

      {outputUrl && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={outputUrl}
            alt="Printable passport photo sheet"
            className="max-h-96 rounded-lg border border-slate-300 bg-white"
          />
          <div className="no-print mt-4 flex flex-wrap gap-3">
            <a
              href={outputUrl}
              download={`formkhojo-photo-sheet-${sheetSize}.jpg`}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-brand-blue px-5 text-sm font-bold text-white"
            >
              <Download className="h-4 w-4" /> Download Print Sheet (JPG)
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 text-sm font-bold text-slate-800"
            >
              <Printer className="h-4 w-4" /> Print Directly
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function PhotoSignCombiner() {
  const [photoSrc, setPhotoSrc] = useState("");
  const [signSrc, setSignSrc] = useState("");
  const [layout, setLayout] = useState<"vertical" | "horizontal">("vertical");
  const [targetKb, setTargetKb] = useState(50);
  const [outputUrl, setOutputUrl] = useState("");
  const [outputKb, setOutputKb] = useState(0);

  function loadImage(file: File | undefined, setter: (val: string) => void) {
    if (!file || !file.type.startsWith("image/")) return;
    setOutputUrl("");
    const reader = new FileReader();
    reader.onload = () => setter(String(reader.result || ""));
    reader.readAsDataURL(file);
  }

  async function combineFiles() {
    if (!photoSrc || !signSrc) return;
    const pImg = new Image();
    const sImg = new Image();
    pImg.src = photoSrc;
    sImg.src = signSrc;
    await Promise.all([
      new Promise((r) => {
        pImg.onload = r;
      }),
      new Promise((r) => {
        sImg.onload = r;
      }),
    ]);

    const canvas = document.createElement("canvas");
    if (layout === "vertical") {
      canvas.width = 350;
      canvas.height = 550;
    } else {
      canvas.width = 650;
      canvas.height = 350;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (layout === "vertical") {
      ctx.drawImage(pImg, 25, 20, 300, 370);
      ctx.strokeStyle = "#cbd5e1";
      ctx.strokeRect(25, 20, 300, 370);
      ctx.drawImage(sImg, 25, 410, 300, 115);
      ctx.strokeRect(25, 410, 300, 115);
    } else {
      ctx.drawImage(pImg, 20, 20, 260, 310);
      ctx.strokeStyle = "#cbd5e1";
      ctx.strokeRect(20, 20, 260, 310);
      ctx.drawImage(sImg, 305, 110, 320, 130);
      ctx.strokeRect(305, 110, 320, 130);
    }

    const desiredBytes = Math.max(4096, Math.round(targetKb * 1024));
    let bestBytes: Uint8Array | null = null;
    let low = 0.1;
    let high = 0.98;
    for (let i = 0; i < 8; i++) {
      const mid = (low + high) / 2;
      const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/jpeg", mid));
      if (!blob) break;
      if (blob.size <= desiredBytes) {
        bestBytes = new Uint8Array(await blob.arrayBuffer());
        low = mid;
      } else {
        high = mid;
      }
    }
    if (!bestBytes) {
      const fb = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/jpeg", 0.25));
      if (fb) bestBytes = new Uint8Array(await fb.arrayBuffer());
    }

    if (bestBytes) {
      const exact = padJpegToExactBytes(bestBytes, desiredBytes);
      const outBlob = new Blob([new Uint8Array(exact)], { type: "image/jpeg" });
      if (outputUrl) URL.revokeObjectURL(outputUrl);
      setOutputUrl(URL.createObjectURL(outBlob));
      setOutputKb(Number((outBlob.size / 1024).toFixed(2)));
    }
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="flex min-h-[96px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-4 text-center text-sm font-bold text-brand-blue hover:border-brand-blue">
          <Upload className="mb-1 h-5 w-5" />
          <span>{photoSrc ? "Passport Photo Ready ✓" : "1. Upload Passport Photo"}</span>
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(e) => loadImage(e.target.files?.[0], setPhotoSrc)}
          />
        </label>
        <label className="flex min-h-[96px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-4 text-center text-sm font-bold text-brand-emerald hover:border-brand-emerald">
          <Upload className="mb-1 h-5 w-5" />
          <span>{signSrc ? "Signature Ready ✓" : "2. Upload Signature"}</span>
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(e) => loadImage(e.target.files?.[0], setSignSrc)}
          />
        </label>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-bold text-slate-700">Merge Layout</label>
          <select
            value={layout}
            onChange={(e) => setLayout(e.target.value as "vertical" | "horizontal")}
            className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold"
          >
            <option value="vertical">Vertical (Photo on Top, Signature Below)</option>
            <option value="horizontal">Horizontal (Side by Side)</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700">Exact Target Size (KB)</label>
          <input
            type="number"
            min={10}
            max={500}
            value={targetKb}
            onChange={(e) => setTargetKb(Number(e.target.value))}
            className="mt-1 min-h-[44px] w-full rounded-xl border border-brand-blue px-3 text-sm font-bold text-brand-blue"
          />
        </div>
      </div>

      <button
        type="button"
        disabled={!photoSrc || !signSrc}
        onClick={combineFiles}
        className="min-h-[48px] rounded-xl bg-brand-emerald px-6 font-bold text-white hover:bg-brand-emerald-dark disabled:opacity-50"
      >
        Combine Photo + Signature ({targetKb} KB)
      </button>

      {outputUrl && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
          <div className="text-sm font-bold text-emerald-950">
            Combined Image Ready ({outputKb} KB)
          </div>
          <div className="mt-3 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={outputUrl}
              alt="Combined photo and signature"
              className="max-h-56 rounded-lg border border-slate-300 bg-white"
            />
            <a
              href={outputUrl}
              download={`formkhojo-photo-sign-${targetKb}kb.jpg`}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-brand-blue px-5 font-bold text-white"
            >
              <Download className="h-5 w-5" /> Download Combined JPG
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
