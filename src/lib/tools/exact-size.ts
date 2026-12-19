import type { PDFDocument } from "pdf-lib";

/**
 * Inserts JPEG-spec compliant COM (0xFF 0xFE) comment marker(s) right before
 * the final EOI (0xFF 0xD9) marker so the resulting JPEG has exact byte length
 * without altering image pixels or breaking any decoder.
 */
export function padJpegToExactBytes(jpegBytes: Uint8Array, targetBytes: number): Uint8Array {
  if (targetBytes <= jpegBytes.length) return jpegBytes;
  if (jpegBytes.length < 4 || jpegBytes[0] !== 0xff || jpegBytes[1] !== 0xd8) {
    return jpegBytes;
  }

  // Locate EOI (FF D9) at the end
  let eoiIndex = jpegBytes.length - 2;
  if (jpegBytes[eoiIndex] !== 0xff || jpegBytes[eoiIndex + 1] !== 0xd9) {
    return jpegBytes;
  }

  let remaining = targetBytes - jpegBytes.length;
  if (remaining < 4) return jpegBytes;

  const segments: Uint8Array[] = [];
  while (remaining >= 4) {
    // Max COM segment total size is 65535 + 2 = 65537 bytes (length field max 65535)
    // Reserve 4 bytes if another segment is needed so remaining never gets stuck at 1..3 bytes
    let segTotal = Math.min(remaining, 65535);
    if (remaining - segTotal > 0 && remaining - segTotal < 4) {
      segTotal = remaining - 4;
    }
    const payloadLen = segTotal - 4; // excludes FF FE and 2-byte length? Length includes its own 2 bytes!
    const markerLength = payloadLen + 2;
    const seg = new Uint8Array(segTotal);
    seg[0] = 0xff;
    seg[1] = 0xfe;
    seg[2] = (markerLength >> 8) & 0xff;
    seg[3] = markerLength & 0xff;
    // Fill comment payload with ASCII space (0x20)
    seg.fill(0x20, 4);
    segments.push(seg);
    remaining -= segTotal;
  }

  const totalPad = segments.reduce((s, seg) => s + seg.length, 0);
  const out = new Uint8Array(jpegBytes.length + totalPad);
  out.set(jpegBytes.subarray(0, eoiIndex), 0);
  let offset = eoiIndex;
  for (const seg of segments) {
    out.set(seg, offset);
    offset += seg.length;
  }
  out.set(jpegBytes.subarray(eoiIndex), offset);
  return out;
}

/**
 * Calibrates a pdf-lib PDFDocument using its valid Info Keywords field so the saved
 * PDF lands accurately at targetBytes while maintaining 100% valid xref offsets.
 */
export async function savePdfAtTargetBytes(
  pdfDoc: PDFDocument,
  targetBytes: number,
  exactMatch: boolean
): Promise<Uint8Array> {
  if (!exactMatch || targetBytes <= 0) {
    return pdfDoc.save({ useObjectStreams: true });
  }

  pdfDoc.setKeywords([""]);
  let bytes = await pdfDoc.save({ useObjectStreams: false });
  if (bytes.length >= targetBytes) {
    // Try compressed object streams if uncompressed exceeded target
    const compressed = await pdfDoc.save({ useObjectStreams: true });
    return compressed.length < bytes.length ? compressed : bytes;
  }

  let padCount = Math.max(0, targetBytes - bytes.length - 8);
  for (let attempt = 0; attempt < 4; attempt++) {
    pdfDoc.setKeywords(["0".repeat(padCount)]);
    bytes = await pdfDoc.save({ useObjectStreams: false });
    const diff = targetBytes - bytes.length;
    if (Math.abs(diff) <= 12) break;
    padCount = Math.max(0, padCount + diff);
  }
  return bytes;
}
