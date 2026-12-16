import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "./db";
import { articles, sources, type SourceRow } from "./db/schema";
import { fetchFeed } from "./rss";

export type SyncError = { source: string; message: string };

export type SyncSummary = {
  sources: number;
  inserted: number;
  skipped: number;
  errors: SyncError[];
};

async function mapWithLimit<T, R>(
  items: T[],
  limit: number,
  worker: (item: T) => Promise<R>,
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let cursor = 0;

  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      results[index] = await worker(items[index]);
    }
  });

  await Promise.all(runners);
  return results;
}

async function syncOne(source: SourceRow): Promise<{
  inserted: number;
  skipped: number;
  error?: SyncError;
}> {
  try {
    const feed = await fetchFeed(source.feedUrl);
    const now = new Date();
    const rows = feed.items.slice(0, 60).map((item) => ({
      id: randomUUID(),
      sourceId: source.id,
      title: item.title,
      summary: item.summary,
      content: item.content,
      link: item.link,
      author: item.author,
      imageUrl: item.imageUrl,
      category: source.category,
      publishedAt: item.publishedAt,
      fetchedAt: now,
      hash: item.hash,
    }));

    let inserted = 0;
    if (rows.length > 0) {
      const created = await db
        .insert(articles)
        .values(rows)
        .onConflictDoNothing({ target: articles.hash })
        .returning({ id: articles.id });
      inserted = created.length;
    }

    await db
      .update(sources)
      .set({ lastSyncedAt: now, lastError: null })
      .where(eq(sources.id, source.id));

    return { inserted, skipped: feed.skipped };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown feed error";

    await db
      .update(sources)
      .set({ lastError: message.slice(0, 400) })
      .where(eq(sources.id, source.id));

    return {
      inserted: 0,
      skipped: 0,
      error: { source: source.name, message },
    };
  }
}

export async function syncAllSources(): Promise<SyncSummary> {
  const enabled = await db.select().from(sources).where(eq(sources.enabled, true));

  const results = await mapWithLimit(enabled, 4, syncOne);

  return {
    sources: enabled.length,
    inserted: results.reduce((sum, result) => sum + result.inserted, 0),
    skipped: results.reduce((sum, result) => sum + result.skipped, 0),
    errors: results.flatMap((result) => (result.error ? [result.error] : [])),
  };
}

export async function syncSourceById(sourceId: string): Promise<SyncSummary> {
  const [source] = await db.select().from(sources).where(eq(sources.id, sourceId)).limit(1);

  if (!source) {
    return {
      sources: 0,
      inserted: 0,
      skipped: 0,
      errors: [{ source: "Unknown source", message: "This source no longer exists" }],
    };
  }

  const result = await syncOne(source);

  return {
    sources: 1,
    inserted: result.inserted,
    skipped: result.skipped,
    errors: result.error ? [result.error] : [],
  };
}
