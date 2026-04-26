import mongoose from "mongoose";

function getMongoUri(): string {
  const value = process.env.MONGODB_URI;
  if (!value) {
    throw new Error("Missing MONGODB_URI in environment variables.");
  }
  return value;
}

/**
 * On Windows the default DNS resolver often can't handle Atlas SRV records
 * (`querySrv ECONNREFUSED`). This helper manually resolves `mongodb+srv://`
 * URIs using Google/Cloudflare public DNS, then returns a standard
 * `mongodb://` URI that bypasses the driver's broken SRV path entirely.
 */
async function resolveSrvUri(uri: string): Promise<string> {
  if (!uri.startsWith("mongodb+srv://")) return uri;

  const { Resolver } = await import("node:dns/promises");
  const resolver = new Resolver();
  resolver.setServers(["8.8.8.8", "8.8.4.4", "1.1.1.1"]);

  const parsed = new URL(uri.replace("mongodb+srv://", "https://"));
  const srvHost = parsed.hostname;

  const srvRecords = await resolver.resolveSrv(`_mongodb._tcp.${srvHost}`);
  const hosts = srvRecords.map((r) => `${r.name}:${r.port}`).join(",");

  let txtOptions = "";
  try {
    const txtRecords = await resolver.resolveTxt(srvHost);
    txtOptions = txtRecords.flat().join("");
  } catch {
    // TXT records are optional
  }

  const auth = parsed.username
    ? `${parsed.username}:${parsed.password}@`
    : "";
  const db = parsed.pathname || "";
  const existingParams = parsed.search ? parsed.search.slice(1) : "";
  const allParams = [existingParams, txtOptions, "tls=true"]
    .filter(Boolean)
    .join("&");

  const resolved = `mongodb://${auth}${hosts}${db}?${allParams}`;
  console.log(`🔗 Resolved SRV → ${srvRecords.length} hosts`);
  return resolved;
}

type MongooseCache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

declare global {
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = global.mongooseCache ?? {
  conn: null,
  promise: null,
};

if (!global.mongooseCache) {
  global.mongooseCache = cached;
}

export async function connectDB() {
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    console.log("⏳ Connecting to MongoDB...");

    cached.promise = (async () => {
      const rawUri = getMongoUri();
      const uri = await resolveSrvUri(rawUri);

      return mongoose
        .connect(uri, { dbName: "school-db" })
        .then((inst) => {
          console.log("✅ MongoDB connected successfully (db: school-db)");
          return inst;
        });
    })().catch((error) => {
      cached.promise = null;
      const message = String(error);
      const fullMsg = `❌ MongoDB connection failed: ${message}`;
      console.error(fullMsg);
      throw new Error(fullMsg);
    });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
