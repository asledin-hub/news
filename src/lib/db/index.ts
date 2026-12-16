import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

const dataDir = join(process.cwd(), "data");
mkdirSync(dataDir, { recursive: true });

const url = process.env.DATABASE_URL ?? `file:${join(dataDir, "newsroom.db")}`;

const globalForDb = globalThis as unknown as {
  __newsroomClient?: ReturnType<typeof createClient>;
};

const client = globalForDb.__newsroomClient ?? createClient({ url });
globalForDb.__newsroomClient = client;

export const db = drizzle(client, { schema });
export { client };
export type Database = typeof db;
