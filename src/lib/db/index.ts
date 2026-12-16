import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

const configuredUrl = process.env.DATABASE_URL;
const defaultPath = join(process.cwd(), "data", "newsroom.db");
let url = configuredUrl ?? `file:${defaultPath}`;

if (url.startsWith("file:")) {
  const filePath = url.slice("file:".length);
  try {
    mkdirSync(dirname(filePath), { recursive: true });
  } catch {
    // Serverless bundles (e.g. Vercel) run on a read-only filesystem.
    // Fall back to ephemeral /tmp storage; use a remote libSQL/Turso DATABASE_URL for persistence.
    url = `file:${join("/tmp", "newsroom.db")}`;
  }
}

const globalForDb = globalThis as unknown as {
  __newsroomClient?: ReturnType<typeof createClient>;
};

const client =
  globalForDb.__newsroomClient ??
  createClient({
    url,
    authToken: process.env.DATABASE_AUTH_TOKEN,
  });
globalForDb.__newsroomClient = client;

export const db = drizzle(client, { schema });
export { client };
export type Database = typeof db;
