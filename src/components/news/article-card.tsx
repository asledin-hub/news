"use client";

import Link from "next/link";
import { ArrowUpRight, ExternalLink } from "lucide-react";
import type { FeedArticle } from "@/lib/db/queries";
import { getCategory } from "@/lib/categories";
import { categoryName, formatMessage } from "@/lib/i18n";
import { cn, initials, readingTime } from "@/lib/utils";
import { useLocale } from "@/components/locale-provider";
import { SaveButton } from "./save-button";
import { TimeAgo } from "./time-ago";

export function ArticleCard({
  article,
  className,
}: {
  article: FeedArticle;
  className?: string;
}) {
  const category = getCategory(article.category);
  const { locale, dict } = useLocale();
  const categoryLabel = categoryName(locale, article.category);
  const minutes = readingTime(article.summary);

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line/90 bg-surface p-5 shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-brand/25 hover:shadow-card-hover",
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          "absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r opacity-0 transition-opacity duration-300 group-hover:opacity-100",
          category.gradient,
        )}
      />

      <Link
        href={`/news/${article.id}`}
        aria-label={`${dict.card.openStory}: ${article.title}`}
        className="absolute inset-0 z-0 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
      />

      <div className="pointer-events-none relative z-10 flex h-full flex-col">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              className={cn(
                "grid size-8 shrink-0 place-items-center rounded-full bg-gradient-to-br text-[9px] font-bold tracking-wide text-white shadow-sm",
                category.gradient,
              )}
              aria-hidden
            >
              {initials(article.sourceName)}
            </span>
            <div className="min-w-0">
              <a
                href={article.link}
                target="_blank"
                rel="noreferrer noopener"
                className="pointer-events-auto inline-flex max-w-full items-center gap-1 text-[12px] font-semibold text-ink-soft transition hover:text-brand"
                title={formatMessage(dict.card.openOn, { source: article.sourceName })}
              >
                <span className="truncate">{article.sourceName}</span>
                <ExternalLink className="size-2.5 shrink-0 text-muted opacity-0 transition group-hover:opacity-100" />
              </a>
              <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted">
                <TimeAgo date={article.publishedAt} />
                <span aria-hidden className="size-[3px] rounded-full bg-current opacity-40" />
                <span>{formatMessage(dict.card.minRead, { count: minutes })}</span>
              </div>
            </div>
          </div>

          <div className="pointer-events-auto shrink-0">
            <SaveButton articleId={article.id} initialSaved={article.saved} />
          </div>
        </div>

        <h3 className="mt-3.5 font-serif text-[18px] font-semibold leading-[1.4] tracking-[-0.01em] text-ink transition-colors duration-200 group-hover:text-brand sm:text-[19px]">
          {article.title}
        </h3>

        <p className="mt-2 line-clamp-3 text-[14px] leading-[1.8] text-muted">{article.summary}</p>

        <div className="mt-auto flex items-center justify-between gap-2 pt-4">
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold",
                category.badge,
              )}
            >
              <span className={cn("size-1.5 rounded-full", category.dot)} />
              {categoryLabel}
            </span>
            <span aria-hidden className="text-[10px] text-muted/50">•</span>
            <a
              href={article.link}
              target="_blank"
              rel="noreferrer noopener"
              className="pointer-events-auto inline-flex max-w-full items-center gap-1 truncate text-[10px] font-semibold text-muted transition hover:text-brand"
              title={`${dict.article.source}: ${article.sourceName}`}
            >
              <span className="truncate">{article.sourceName}</span>
              <ExternalLink className="size-2.5 shrink-0 opacity-70" />
            </a>
            <span aria-hidden className="text-[10px] text-muted/50">•</span>
            <span className="text-[10px] text-muted">
              <TimeAgo date={article.publishedAt} />
            </span>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-brand opacity-0 transition-opacity duration-200 group-hover:opacity-100">
            {dict.card.read}
            <ArrowUpRight className="size-3 rtl:-rotate-90" />
          </span>
        </div>
      </div>
    </article>
  );
}
