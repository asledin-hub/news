import { randomUUID } from "node:crypto";
import { hashPassword } from "@/lib/auth/password";
import { client } from "./index";

let bootstrapped: Promise<void> | null = null;

const DEMO_EMAIL = "demo@newsdesk.app";
const DEMO_PASSWORD = "demo1234";
const DEMO_NAME = "Ada Lovelace";

const statements = [
  `CREATE TABLE IF NOT EXISTS users (
    id text PRIMARY KEY NOT NULL,
    name text NOT NULL,
    email text NOT NULL,
    password_hash text NOT NULL,
    created_at integer DEFAULT (unixepoch()) NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS users_email_unique ON users (email)`,
  `CREATE TABLE IF NOT EXISTS sources (
    id text PRIMARY KEY NOT NULL,
    name text NOT NULL,
    feed_url text NOT NULL,
    site_url text,
    category text DEFAULT 'other' NOT NULL,
    enabled integer DEFAULT true NOT NULL,
    last_synced_at integer,
    last_error text,
    created_at integer DEFAULT (unixepoch()) NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS sources_feed_url_unique ON sources (feed_url)`,
  `CREATE INDEX IF NOT EXISTS sources_category_idx ON sources (category)`,
  `CREATE TABLE IF NOT EXISTS articles (
    id text PRIMARY KEY NOT NULL,
    source_id text NOT NULL REFERENCES sources(id) ON DELETE CASCADE,
    title text NOT NULL,
    summary text NOT NULL,
    content text,
    link text NOT NULL,
    author text,
    image_url text,
    category text DEFAULT 'other' NOT NULL,
    published_at integer NOT NULL,
    fetched_at integer DEFAULT (unixepoch()) NOT NULL,
    hash text NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS articles_hash_unique ON articles (hash)`,
  `CREATE INDEX IF NOT EXISTS articles_published_idx ON articles (published_at)`,
  `CREATE INDEX IF NOT EXISTS articles_category_idx ON articles (category)`,
  `CREATE INDEX IF NOT EXISTS articles_source_idx ON articles (source_id)`,
  `CREATE TABLE IF NOT EXISTS saved_articles (
    id text PRIMARY KEY NOT NULL,
    user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    article_id text NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
    created_at integer DEFAULT (unixepoch()) NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS saved_articles_user_article_unique ON saved_articles (user_id, article_id)`,
  `CREATE INDEX IF NOT EXISTS saved_articles_user_idx ON saved_articles (user_id)`,
];

async function ensureDemoUser() {
  const existing = await client.execute({
    sql: "SELECT id FROM users WHERE email = ? LIMIT 1",
    args: [DEMO_EMAIL],
  });
  if (existing.rows.length > 0) return;

  await client.execute({
    sql: "INSERT INTO users (id, name, email, password_hash, created_at) VALUES (?, ?, ?, ?, unixepoch())",
    args: [randomUUID(), DEMO_NAME, DEMO_EMAIL, hashPassword(DEMO_PASSWORD)],
  });
}

async function ensureSchema() {
  // Minimal schema bootstrap for serverless/ephemeral SQLite (e.g. Vercel /tmp).
  // For persistent production use, point DATABASE_URL to a managed libSQL/Turso DB and run migrations.
  for (const statement of statements) {
    await client.execute(statement);
  }
  // A fresh /tmp database has no accounts, so make the documented demo login work online.
  await ensureDemoUser();
}

export function ensureDbReady() {
  if (!bootstrapped) {
    bootstrapped = ensureSchema().catch((err) => {
      bootstrapped = null;
      throw err;
    });
  }
  return bootstrapped;
}
