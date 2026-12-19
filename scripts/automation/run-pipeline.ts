import { runAutomationBatch } from "../../src/lib/automation/pipeline";
import { closeMongoClient } from "../../src/lib/db/mongodb";

async function main() {
  const argSource = process.argv.find((a) => a.startsWith("--source="))?.split("=")[1];
  const ids = argSource ? argSource.split(",").map((s) => s.trim()) : undefined;

  console.log(`[FormKhojo Automation] Starting ingestion batch...`);
  const logs = await runAutomationBatch(ids);
  console.log(JSON.stringify({ ranAt: new Date().toISOString(), results: logs }, null, 2));

  const failed = logs.filter((l) => l.status === "failed");
  if (failed.length > 0) {
    console.warn(`[FormKhojo Automation] ${failed.length} source(s) failed independently.`);
  }
  await closeMongoClient();
}

main().catch((err) => {
  console.error("[FormKhojo Automation] Fatal runner error:", err);
  process.exit(1);
});
