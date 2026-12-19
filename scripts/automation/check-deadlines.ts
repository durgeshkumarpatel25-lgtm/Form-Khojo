import { checkAndExpireDeadlinesIst } from "../../src/lib/automation/pipeline";
import { closeMongoClient } from "../../src/lib/db/mongodb";

async function main() {
  console.log("[FormKhojo Deadlines] Checking Asia/Kolkata deadlines...");
  const result = await checkAndExpireDeadlinesIst();
  console.log(JSON.stringify(result, null, 2));
  await closeMongoClient();
}

main().catch((err) => {
  console.error("[FormKhojo Deadlines] Fatal error:", err);
  process.exit(1);
});
