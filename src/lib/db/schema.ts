import { relations, sql } from "drizzle-orm";
import { index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";
import { CATEGORY_SLUGS } from "@/lib/categories";

const timestamps = {
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
};

export const users = sqliteTable(
  "users",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    passwordHash: text("password_hash").notNull(),
    ...timestamps,
  },
  (table) => [uniqueIndex("users_email_unique").on(table.email)],
);

export const sources = sqliteTable(
  "sources",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    feedUrl: text("feed_url").notNull(),
    siteUrl: text("site_url"),
    category: text("category", { enum: CATEGORY_SLUGS }).notNull().default("other"),
    enabled: integer("enabled", { mode: "boolean" }).notNull().default(true),
    lastSyncedAt: integer("last_synced_at", { mode: "timestamp" }),
    lastError: text("last_error"),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("sources_feed_url_unique").on(table.feedUrl),
    index("sources_category_idx").on(table.category),
  ],
);

export const articles = sqliteTable(
  "articles",
  {
    id: text("id").primaryKey(),
    sourceId: text("source_id")
      .notNull()
      .references(() => sources.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    summary: text("summary").notNull(),
    content: text("content"),
    link: text("link").notNull(),
    author: text("author"),
    imageUrl: text("image_url"),
    category: text("category", { enum: CATEGORY_SLUGS }).notNull().default("other"),
    publishedAt: integer("published_at", { mode: "timestamp" }).notNull(),
    fetchedAt: integer("fetched_at", { mode: "timestamp" })
      .notNull()
      .default(sql`(unixepoch())`),
    hash: text("hash").notNull(),
  },
  (table) => [
    uniqueIndex("articles_hash_unique").on(table.hash),
    index("articles_published_idx").on(table.publishedAt),
    index("articles_category_idx").on(table.category),
    index("articles_source_idx").on(table.sourceId),
  ],
);

export const savedArticles = sqliteTable(
  "saved_articles",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    articleId: text("article_id")
      .notNull()
      .references(() => articles.id, { onDelete: "cascade" }),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("saved_articles_user_article_unique").on(table.userId, table.articleId),
    index("saved_articles_user_idx").on(table.userId),
  ],
);

export const usersRelations = relations(users, ({ many }) => ({
  savedArticles: many(savedArticles),
}));

export const sourcesRelations = relations(sources, ({ many }) => ({
  articles: many(articles),
}));

export const articlesRelations = relations(articles, ({ one, many }) => ({
  source: one(sources, {
    fields: [articles.sourceId],
    references: [sources.id],
  }),
  savedBy: many(savedArticles),
}));

export const savedArticlesRelations = relations(savedArticles, ({ one }) => ({
  user: one(users, {
    fields: [savedArticles.userId],
    references: [users.id],
  }),
  article: one(articles, {
    fields: [savedArticles.articleId],
    references: [articles.id],
  }),
}));

export type UserRow = typeof users.$inferSelect;
export type SourceRow = typeof sources.$inferSelect;
export type ArticleRow = typeof articles.$inferSelect;
export type SavedArticleRow = typeof savedArticles.$inferSelect;
