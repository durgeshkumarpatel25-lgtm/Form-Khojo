import { MongoClient, type Db } from "mongodb";

let cachedClient: MongoClient | null = null;
let cachedDb: Db | null = null;
let indexesEnsured = false;

export async function getMongoDb(): Promise<Db | null> {
  const uri = process.env.MONGODB_URI;
  if (!uri) return null;

  if (cachedDb) return cachedDb;

  const client = new MongoClient(uri, {
    maxPoolSize: 5,
    serverSelectionTimeoutMS: 5000,
  });

  await client.connect();
  const dbName = process.env.MONGODB_DB_NAME || "formkhojo";
  const db = client.db(dbName);
  cachedClient = client;
  cachedDb = db;

  if (!indexesEnsured) {
    indexesEnsured = true;
    await ensureMongoIndexes(db).catch(() => {
      indexesEnsured = false;
    });
  }

  return db;
}

export async function ensureMongoIndexes(db: Db): Promise<void> {
  await Promise.all([
    db.collection("opportunities").createIndex({ slug: 1 }, { unique: true }),
    db.collection("opportunities").createIndex({ canonicalKey: 1 }, { unique: true }),
    db.collection("opportunities").createIndex({ category: 1, verificationStatus: 1 }),
    db.collection("opportunities").createIndex({ state: 1, applicationDeadline: 1 }),
    db.collection("opportunities").createIndex({ recruitmentId: 1 }),
    db.collection("opportunities").createIndex({
      title: "text",
      titleHi: "text",
      organization: "text",
      tags: "text",
    }),
    db.collection("users").createIndex({ email: 1 }, { unique: true }),
    db.collection("automation_logs").createIndex({ startedAt: -1 }),
    db.collection("audit_logs").createIndex({ createdAt: -1 }),
    db.collection("job_locks").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
  ]);
}

export async function closeMongoClient(): Promise<void> {
  if (cachedClient) {
    await cachedClient.close();
    cachedClient = null;
    cachedDb = null;
  }
}
