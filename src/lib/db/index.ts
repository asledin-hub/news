import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

const configuredUrl = process.env.DATABASE_URL;
const isServerless = !!process.env.VERCEL;
const defaultPath = isServerless
  ? join("/tmp", "newsroom.db")
  : join(process.cwd(), "data", "newsroom.db");
let url = configuredUrl ?? `file:${defaultPath}`;

if (url.startsWith("file:")) {
  const filePath = url.slice("file:".length);
  const dir = dirname(filePath);

  // On Vercel, only /tmp is writable. Proactively avoid read-only project paths.
  if (isServerless && dir !== "/tmp") {
    url = `file:${join("/tmp", "newsroom.db")}`;
  } else if (dir !== "/tmp") {
    try {
      mkdirSync(dir, { recursive: true });
    } catch {
      // Serverless/read-only filesystem fallback.
      url = `file:${join("/tmp", "newsroom.db")}`;
    }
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
