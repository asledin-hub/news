import { cache } from "react";
import { and, asc, desc, eq, gte, like, or, sql } from "drizzle-orm";
import { db } from "./index";
import { articles, savedArticles, sources, users } from "./schema";
import { CATEGORIES, type CategorySlug } from "@/lib/categories";

export type UserProfile = {
  id: string;
  name: string;
  email: string;
};

export const getUserProfile = cache(async (userId: string): Promise<UserProfile | null> => {
  const [row] = await db
    .select({ id: users.id, name: users.name, email: users.email })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  return row ?? null;
});

export type FeedArticle = {
  id: string;
  title: string;
  summary: string;
  content: string | null;
  link: string;
  author: string | null;
  imageUrl: string | null;
  category: CategorySlug;
  publishedAt: Date;
  sourceId: string;
  sourceName: string;
  sourceSiteUrl: string | null;
  saved: boolean;
};

export type FeedFilters = {
  userId: string;
  category?: CategorySlug;
  query?: string;
  savedOnly?: boolean;
  page?: number;
  pageSize?: number;
  sort?: "newest" | "oldest";
};

export type FeedPage = {
  items: FeedArticle[];
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
};

const feedColumns = {
  id: articles.id,
  title: articles.title,
  summary: articles.summary,
  content: articles.content,
  link: articles.link,
  author: articles.author,
  imageUrl: articles.imageUrl,
  category: articles.category,
  publishedAt: articles.publishedAt,
  sourceId: sources.id,
  sourceName: sources.name,
  sourceSiteUrl: sources.siteUrl,
  savedId: savedArticles.id,
};

type FeedRow = {
  id: string;
  title: string;
  summary: string;
  content: string | null;
  link: string;
  author: string | null;
  imageUrl: string | null;
  category: string;
  publishedAt: Date;
  sourceId: string;
  sourceName: string;
  sourceSiteUrl: string | null;
  savedId: string | null;
};

function mapArticle(row: FeedRow): FeedArticle {
  return {
    id: row.id,
    title: row.title,
    summary: row.summary,
    content: row.content,
    link: row.link,
    author: row.author,
    imageUrl: row.imageUrl,
    category: row.category as CategorySlug,
    publishedAt: row.publishedAt,
    sourceId: row.sourceId,
    sourceName: row.sourceName,
    sourceSiteUrl: row.sourceSiteUrl,
    saved: row.savedId !== null,
  };
}

function buildFilters(filters: FeedFilters) {
  const conditions = [];

  if (filters.category) conditions.push(eq(articles.category, filters.category));
  if (filters.savedOnly) conditions.push(sql`${savedArticles.id} is not null`);

  const query = filters.query?.trim();
  if (query) {
    const pattern = `%${query}%`;
    conditions.push(
      or(
        like(articles.title, pattern),
        like(articles.summary, pattern),
        like(sources.name, pattern),
      )!,
    );
  }

  return conditions.length ? and(...conditions) : undefined;
}

export async function getFeedArticles(filters: FeedFilters): Promise<FeedPage> {
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = Math.min(50, Math.max(1, filters.pageSize ?? 12));
  const where = buildFilters(filters);
  const savedJoin = and(
    eq(savedArticles.articleId, articles.id),
    eq(savedArticles.userId, filters.userId),
  );

  const orderBy = filters.savedOnly
    ? desc(savedArticles.createdAt)
    : filters.sort === "oldest"
      ? asc(articles.publishedAt)
      : desc(articles.publishedAt);

  const [rows, totals] = await Promise.all([
    db
      .select(feedColumns)
      .from(articles)
      .innerJoin(sources, eq(articles.sourceId, sources.id))
      .leftJoin(savedArticles, savedJoin)
      .where(where)
      .orderBy(orderBy)
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    db
      .select({ value: sql<number>`count(*)` })
      .from(articles)
      .innerJoin(sources, eq(articles.sourceId, sources.id))
      .leftJoin(savedArticles, savedJoin)
      .where(where),
  ]);

  const total = Number(totals[0]?.value ?? 0);

  return {
    items: rows.map(mapArticle),
    total,
    page,
    pageSize,
    pageCount: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getArticleById(articleId: string, userId: string): Promise<FeedArticle | null> {
  const rows = await db
    .select(feedColumns)
    .from(articles)
    .innerJoin(sources, eq(articles.sourceId, sources.id))
    .leftJoin(
      savedArticles,
      and(eq(savedArticles.articleId, articles.id), eq(savedArticles.userId, userId)),
    )
    .where(eq(articles.id, articleId))
    .limit(1);

  return rows[0] ? mapArticle(rows[0]) : null;
}

export type CategoryCount = {
  category: CategorySlug;
  total: number;
  saved: number;
};

export async function getCategoryCounts(userId: string): Promise<CategoryCount[]> {
  const rows = await db
    .select({
      category: articles.category,
      total: sql<number>`count(*)`,
      saved: sql<number>`count(${savedArticles.id})`,
    })
    .from(articles)
    .leftJoin(
      savedArticles,
      and(eq(savedArticles.articleId, articles.id), eq(savedArticles.userId, userId)),
    )
    .groupBy(articles.category);

  return rows.map((row) => ({
    category: row.category as CategorySlug,
    total: Number(row.total ?? 0),
    saved: Number(row.saved ?? 0),
  }));
}

export async function getSavedCount(userId: string) {
  const [row] = await db
    .select({ value: sql<number>`count(*)` })
    .from(savedArticles)
    .where(eq(savedArticles.userId, userId));

  return Number(row?.value ?? 0);
}

export async function isArticleSaved(userId: string, articleId: string) {
  const [row] = await db
    .select({ id: savedArticles.id })
    .from(savedArticles)
    .where(and(eq(savedArticles.userId, userId), eq(savedArticles.articleId, articleId)))
    .limit(1);

  return Boolean(row);
}

export type CategoryStat = {
  category: CategorySlug;
  total: number;
  saved: number;
  latest: FeedArticle[];
};

export type DashboardOverview = {
  totals: {
    articles: number;
    today: number;
    saved: number;
    sources: number;
    enabledSources: number;
    categories: number;
  };
  lastSyncAt: Date | null;
  categoryStats: CategoryStat[];
  latestArticles: FeedArticle[];
};

function toDate(value: unknown): Date | null {
  if (value === null || value === undefined) return null;
  if (value instanceof Date) return value;
  if (typeof value === "number") return new Date(value > 1e12 ? value : value * 1000);
  if (typeof value === "string") {
    const numeric = Number(value);
    if (!Number.isNaN(numeric) && value.trim() !== "") {
      return new Date(numeric > 1e12 ? numeric : numeric * 1000);
    }
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }
  return null;
}

export async function getDashboardOverview(userId: string): Promise<DashboardOverview> {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const savedJoin = and(
    eq(savedArticles.articleId, articles.id),
    eq(savedArticles.userId, userId),
  );

  const [articleTotalsRows, sourceTotalsRows, categoryRows, latestRows] = await Promise.all([
    db
      .select({
        total: sql<number>`count(*)`,
        today: sql<number>`coalesce(sum(case when ${articles.publishedAt} >= ${Math.floor(
          startOfToday.getTime() / 1000,
        )} then 1 else 0 end), 0)`,
        saved: sql<number>`count(${savedArticles.id})`,
      })
      .from(articles)
      .leftJoin(savedArticles, savedJoin),
    db
      .select({
        total: sql<number>`count(*)`,
        enabled: sql<number>`coalesce(sum(case when ${sources.enabled} = 1 then 1 else 0 end), 0)`,
      })
      .from(sources),
    db
      .select({
        category: articles.category,
        total: sql<number>`count(*)`,
        saved: sql<number>`count(${savedArticles.id})`,
      })
      .from(articles)
      .leftJoin(savedArticles, savedJoin)
      .groupBy(articles.category),
    db
      .select({
        id: articles.id,
        title: articles.title,
        summary: articles.summary,
        content: articles.content,
        link: articles.link,
        author: articles.author,
        imageUrl: articles.imageUrl,
        category: articles.category,
        publishedAt: articles.publishedAt,
        sourceId: sources.id,
        sourceName: sources.name,
        sourceSiteUrl: sources.siteUrl,
        savedId: savedArticles.id,
      })
      .from(articles)
      .innerJoin(sources, eq(articles.sourceId, sources.id))
      .leftJoin(savedArticles, savedJoin)
      .orderBy(desc(articles.publishedAt))
      .limit(6),
  ]);

  const categoryMap = new Map(categoryRows.map((row) => [row.category, row]));

  const latestPerCategory = await Promise.all(
    CATEGORIES.map(async (category) => {
      const rows = await db
        .select(feedColumns)
        .from(articles)
        .innerJoin(sources, eq(articles.sourceId, sources.id))
        .leftJoin(savedArticles, savedJoin)
        .where(eq(articles.category, category.slug))
        .orderBy(desc(articles.publishedAt))
        .limit(4);

      return { category, rows };
    }),
  );

  const latestSync = await db
    .select({ lastSyncedAt: sources.lastSyncedAt })
    .from(sources)
    .where(sql`${sources.lastSyncedAt} is not null`)
    .orderBy(desc(sources.lastSyncedAt))
    .limit(1);

  const articleTotals = articleTotalsRows[0];
  const sourceTotals = sourceTotalsRows[0];
  const latestArticles = latestRows.map(mapArticle);

  return {
    totals: {
      articles: Number(articleTotals?.total ?? 0),
      today: Number(articleTotals?.today ?? 0),
      saved: Number(articleTotals?.saved ?? 0),
      sources: Number(sourceTotals?.total ?? 0),
      enabledSources: Number(sourceTotals?.enabled ?? 0),
      categories: CATEGORIES.length,
    },
    lastSyncAt: toDate(latestSync[0]?.lastSyncedAt),
    latestArticles,
    categoryStats: latestPerCategory.map(({ category, rows }) => {
      const stat = categoryMap.get(category.slug);
      return {
        category: category.slug,
        total: Number(stat?.total ?? 0),
        saved: Number(stat?.saved ?? 0),
        latest: rows.map(mapArticle),
      };
    }),
  };
}

export type SourceWithStats = {
  id: string;
  name: string;
  feedUrl: string;
  siteUrl: string | null;
  category: CategorySlug;
  enabled: boolean;
  lastSyncedAt: Date | null;
  lastError: string | null;
  articleCount: number;
  latestArticleAt: Date | null;
};

export async function getSourcesWithStats(): Promise<SourceWithStats[]> {
  const rows = await db
    .select({
      id: sources.id,
      name: sources.name,
      feedUrl: sources.feedUrl,
      siteUrl: sources.siteUrl,
      category: sources.category,
      enabled: sources.enabled,
      lastSyncedAt: sources.lastSyncedAt,
      lastError: sources.lastError,
      articleCount: sql<number>`count(${articles.id})`,
      latestArticleAt: sql<number | null>`max(${articles.publishedAt})`,
    })
    .from(sources)
    .leftJoin(articles, eq(articles.sourceId, sources.id))
    .groupBy(sources.id)
    .orderBy(asc(sources.name));

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    feedUrl: row.feedUrl,
    siteUrl: row.siteUrl,
    category: row.category as CategorySlug,
    enabled: row.enabled,
    lastSyncedAt: toDate(row.lastSyncedAt),
    lastError: row.lastError,
    articleCount: Number(row.articleCount ?? 0),
    latestArticleAt: toDate(row.latestArticleAt),
  }));
}

export async function getSourceById(sourceId: string) {
  const [row] = await db.select().from(sources).where(eq(sources.id, sourceId)).limit(1);
  return row ?? null;
}

export type ReportsData = {
  totals: {
    articles: number;
    saved: number;
    sources: number;
    enabledSources: number;
  };
  lastSyncAt: Date | null;
  lastArticleAt: Date | null;
  categoryBreakdown: Array<{ category: CategorySlug; total: number; saved: number }>;
  topSources: Array<{
    id: string;
    name: string;
    category: CategorySlug;
    count: number;
    lastPublishedAt: Date | null;
  }>;
  daily: Array<{ key: string; label: string; count: number }>;
  savedRate: number;
};

export async function getReportsData(userId: string, locale = "en-US"): Promise<ReportsData> {
  const savedJoin = and(
    eq(savedArticles.articleId, articles.id),
    eq(savedArticles.userId, userId),
  );

  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - 6);

  const [articleTotalsRows, sourceTotalsRows, categoryRows, topSourceRows, activityRows, savedRows, lastSyncRows] =
    await Promise.all([
      db
        .select({
          total: sql<number>`count(*)`,
          latest: sql<number | null>`max(${articles.publishedAt})`,
        })
        .from(articles),
      db
        .select({
          total: sql<number>`count(*)`,
          enabled: sql<number>`coalesce(sum(case when ${sources.enabled} = 1 then 1 else 0 end), 0)`,
        })
        .from(sources),
      db
        .select({
          category: articles.category,
          total: sql<number>`count(*)`,
          saved: sql<number>`count(${savedArticles.id})`,
        })
        .from(articles)
        .leftJoin(savedArticles, savedJoin)
        .groupBy(articles.category),
      db
        .select({
          id: sources.id,
          name: sources.name,
          category: sources.category,
          count: sql<number>`count(${articles.id})`,
          lastPublishedAt: sql<number | null>`max(${articles.publishedAt})`,
        })
        .from(sources)
        .leftJoin(articles, eq(articles.sourceId, sources.id))
        .groupBy(sources.id)
        .orderBy(desc(sql`count(${articles.id})`))
        .limit(6),
      db
        .select({ publishedAt: articles.publishedAt })
        .from(articles)
        .where(gte(articles.publishedAt, start)),
      db
        .select({ total: sql<number>`count(*)` })
        .from(savedArticles)
        .where(eq(savedArticles.userId, userId)),
      db
        .select({ lastSyncedAt: sources.lastSyncedAt })
        .from(sources)
        .where(sql`${sources.lastSyncedAt} is not null`)
        .orderBy(desc(sources.lastSyncedAt))
        .limit(1),
    ]);

  const buckets = new Map<string, { label: string; count: number }>();
  for (let index = 0; index < 7; index += 1) {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    buckets.set(dayKey(date), {
      label: new Intl.DateTimeFormat(locale, { weekday: "short" }).format(date),
      count: 0,
    });
  }

  for (const row of activityRows) {
    const key = dayKey(new Date(row.publishedAt));
    const bucket = buckets.get(key);
    if (bucket) bucket.count += 1;
  }

  const total = Number(articleTotalsRows[0]?.total ?? 0);
  const saved = Number(savedRows[0]?.total ?? 0);

  return {
    totals: {
      articles: total,
      saved,
      sources: Number(sourceTotalsRows[0]?.total ?? 0),
      enabledSources: Number(sourceTotalsRows[0]?.enabled ?? 0),
    },
    lastSyncAt: toDate(lastSyncRows[0]?.lastSyncedAt),
    lastArticleAt: toDate(articleTotalsRows[0]?.latest),
    categoryBreakdown: categoryRows
      .map((row) => ({
        category: row.category as CategorySlug,
        total: Number(row.total ?? 0),
        saved: Number(row.saved ?? 0),
      }))
      .sort((a, b) => b.total - a.total),
    topSources: topSourceRows.map((row) => ({
      id: row.id,
      name: row.name,
      category: row.category as CategorySlug,
      count: Number(row.count ?? 0),
      lastPublishedAt: toDate(row.lastPublishedAt),
    })),
    daily: Array.from(buckets.entries()).map(([key, value]) => ({
      key,
      label: value.label,
      count: value.count,
    })),
    savedRate: total === 0 ? 0 : Math.round((saved / total) * 100),
  };
}

function dayKey(date: Date) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}
