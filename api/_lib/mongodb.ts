import dns from "dns";
import { MongoClient, Db } from "mongodb";

const DEFAULT_DB_NAME = "Rent_Management";

// Safely set public DNS resolvers if supported and in local development environment only
if (!process.env.VERCEL) {
  try {
    dns.setServers(["8.8.8.8", "1.1.1.1"]);
  } catch {
    // Ignore DNS setServers errors in environments where restricted
  }
}

declare global {
  // eslint-disable-next-line no-var
  var _mongoClientPromise: Promise<MongoClient> | undefined;
  // eslint-disable-next-line no-var
  var _mongoDbCache: Db | undefined;
}

// Reuses the MongoClient/Db across warm serverless invocations and dev reloads
export async function getDb(): Promise<Db> {
  if (global._mongoDbCache) {
    return global._mongoDbCache;
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("Missing MONGODB_URI environment variable");
  }

  const dbName = process.env.MONGODB_DB || DEFAULT_DB_NAME;

  if (!global._mongoClientPromise) {
    const client = new MongoClient(uri, {
      maxPoolSize: 10,
      minPoolSize: 1,
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 5000,
      socketTimeoutMS: 10000,
    });
    global._mongoClientPromise = client.connect();
  }

  const client = await global._mongoClientPromise;
  global._mongoDbCache = client.db(dbName);
  return global._mongoDbCache;
}

