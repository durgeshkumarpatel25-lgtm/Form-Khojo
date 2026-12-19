export interface SnapshotMetadata {
  key: string;
  sourceId: string;
  contentHash: string;
  capturedAt: string;
  retainUntilIso: string;
  stored: boolean;
  reason?: string;
}

async function hmacSha256(key: ArrayBuffer | Uint8Array, message: string): Promise<ArrayBuffer> {
  const rawKey = key instanceof Uint8Array ? new Uint8Array(key).buffer : key;
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    rawKey,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  return crypto.subtle.sign("HMAC", cryptoKey, new TextEncoder().encode(message));
}

async function sha256HexBytes(data: Uint8Array): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new Uint8Array(data));
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function toHex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * Uploads private HTML/JSON snapshot to Cloudflare R2 using AWS Signature V4 (WebCrypto)
 * when credentials are configured, staying inside the 10 GB free tier via retention headers.
 */
export async function recordPrivateSnapshotMetadata(options: {
  sourceId: string;
  contentHash: string;
  byteLength: number;
  payloadText?: string;
}): Promise<SnapshotMetadata> {
  const retentionDays = Math.max(1, Number(process.env.SNAPSHOT_RETENTION_DAYS || "30"));
  const now = new Date();
  const retainUntil = new Date(now.getTime() + retentionDays * 86_400_000);
  const key = `snapshots/${options.sourceId}/${now.toISOString().slice(0, 10)}/${options.contentHash.slice(
    0,
    16
  )}.json`;

  const accountId = process.env.R2_ACCOUNT_ID?.trim();
  const accessKeyId = process.env.R2_ACCESS_KEY_ID?.trim();
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY?.trim();
  const bucketName = process.env.R2_BUCKET_NAME?.trim();

  if (!accountId || !accessKeyId || !secretAccessKey || !bucketName) {
    return {
      key,
      sourceId: options.sourceId,
      contentHash: options.contentHash,
      capturedAt: now.toISOString(),
      retainUntilIso: retainUntil.toISOString(),
      stored: false,
      reason: "R2 credentials not configured; metadata logged locally only",
    };
  }

  try {
    const bodyBytes = new TextEncoder().encode(
      options.payloadText ?? JSON.stringify({ sourceId: options.sourceId, contentHash: options.contentHash })
    );
    const payloadHash = await sha256HexBytes(bodyBytes);
    const host = `${accountId}.r2.cloudflarestorage.com`;
    const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
    const dateStamp = amzDate.slice(0, 8);
    const canonicalUri = `/${bucketName}/${key}`;
    const canonicalHeaders =
      `host:${host}\n` +
      `x-amz-content-sha256:${payloadHash}\n` +
      `x-amz-date:${amzDate}\n` +
      `x-amz-meta-retain-until:${retainUntil.toISOString()}\n`;
    const signedHeaders = "host;x-amz-content-sha256;x-amz-date;x-amz-meta-retain-until";
    const canonicalRequest = [
      "PUT",
      canonicalUri,
      "",
      canonicalHeaders,
      signedHeaders,
      payloadHash,
    ].join("\n");

    const scope = `${dateStamp}/auto/s3/aws4_request`;
    const canonicalReqHash = await sha256HexBytes(new TextEncoder().encode(canonicalRequest));
    const stringToSign = ["AWS4-HMAC-SHA256", amzDate, scope, canonicalReqHash].join("\n");

    const kDate = await hmacSha256(new TextEncoder().encode(`AWS4${secretAccessKey}`), dateStamp);
    const kRegion = await hmacSha256(kDate, "auto");
    const kService = await hmacSha256(kRegion, "s3");
    const kSigning = await hmacSha256(kService, "aws4_request");
    const signature = toHex(await hmacSha256(kSigning, stringToSign));

    const res = await fetch(`https://${host}${canonicalUri}`, {
      method: "PUT",
      headers: {
        Host: host,
        "Content-Type": "application/json",
        "x-amz-date": amzDate,
        "x-amz-content-sha256": payloadHash,
        "x-amz-meta-retain-until": retainUntil.toISOString(),
        Authorization: `AWS4-HMAC-SHA256 Credential=${accessKeyId}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`,
      },
      body: bodyBytes,
    });

    return {
      key,
      sourceId: options.sourceId,
      contentHash: options.contentHash,
      capturedAt: now.toISOString(),
      retainUntilIso: retainUntil.toISOString(),
      stored: res.ok,
      reason: res.ok
        ? `Uploaded to R2 (${bodyBytes.length} bytes, retain ${retentionDays}d)`
        : `R2 upload returned HTTP ${res.status}`,
    };
  } catch (err) {
    return {
      key,
      sourceId: options.sourceId,
      contentHash: options.contentHash,
      capturedAt: now.toISOString(),
      retainUntilIso: retainUntil.toISOString(),
      stored: false,
      reason: err instanceof Error ? err.message : "R2 upload failed",
    };
  }
}
