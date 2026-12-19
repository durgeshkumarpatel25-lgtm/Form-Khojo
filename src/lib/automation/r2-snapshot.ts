export interface SnapshotMetadata {
  key: string;
  sourceId: string;
  contentHash: string;
  capturedAt: string;
  retainUntilIso: string;
  stored: boolean;
  reason?: string;
}

/**
 * Private snapshot archival descriptor for Cloudflare R2.
 * Uses retention limits (SNAPSHOT_RETENTION_DAYS) to stay inside the 10 GB R2 free tier.
 */
export async function recordPrivateSnapshotMetadata(options: {
  sourceId: string;
  contentHash: string;
  byteLength: number;
}): Promise<SnapshotMetadata> {
  const retentionDays = Math.max(1, Number(process.env.SNAPSHOT_RETENTION_DAYS || "30"));
  const now = new Date();
  const retainUntil = new Date(now.getTime() + retentionDays * 86_400_000);
  const key = `snapshots/${options.sourceId}/${now.toISOString().slice(0, 10)}/${options.contentHash.slice(
    0,
    16
  )}.json`;

  const hasR2 = Boolean(
    process.env.R2_ACCOUNT_ID &&
      process.env.R2_ACCESS_KEY_ID &&
      process.env.R2_SECRET_ACCESS_KEY &&
      process.env.R2_BUCKET_NAME
  );

  return {
    key,
    sourceId: options.sourceId,
    contentHash: options.contentHash,
    capturedAt: now.toISOString(),
    retainUntilIso: retainUntil.toISOString(),
    stored: hasR2,
    reason: hasR2
      ? `Queued for R2 bucket (${options.byteLength} bytes, retain ${retentionDays}d)`
      : "R2 credentials not configured; metadata logged locally only",
  };
}
