import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Newspaper,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { requireUser } from "@/lib/auth/guards";
import { getCategoryCounts, getFeedArticles } from "@/lib/db/queries";
import { CATEGORIES, isCategorySlug, type CategorySlug } from "@/lib/categories";
import { categoryName, formatMessage, getDictionary, LOCALE_META } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { localizeArticles } from "@/lib/translate";
import { cn } from "@/lib/utils";
import { ArticleCard } from "@/components/news/article-card";
import { SyncButton } from "@/components/dashboard/sync-button";
import { EmptyState } from "@/components/ui/empty-state";

export async function generateMetadata(): Promise<Metadata> {
  const dict = getDictionary(await getLocale());
  return { title: dict.page.news.title };
}

type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function buildHref({
  q,
  category,
  sort,
  page,
}: {
  q?: string;
  category?: CategorySlug;
  sort?: "newest" | "oldest";
  page?: number;
}) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (category) params.set("category", category);
  if (sort === "oldest") params.set("sort", "oldest");
  if (page && page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/news?${query}` : "/news";
}

export default async function NewsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const user = await requireUser();
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const intl = LOCALE_META[locale].intl;
  const raw = await searchParams;

  const q = first(raw.q)?.trim().slice(0, 120) || undefined;
  const categoryValue = first(raw.category);
  const category = isCategorySlug(categoryValue) ? categoryValue : undefined;
  const sort = first(raw.sort) === "oldest" ? "oldest" : "newest";
  const requestedPage = Number.parseInt(first(raw.page) ?? "1", 10);
  const page = Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  const [feed, counts] = await Promise.all([
    getFeedArticles({
      userId: user.id,
      category,
      query: q,
      page,
      pageSize: 12,
      sort,
    }),
    getCategoryCounts(user.id),
  ]);

  const items = await localizeArticles(feed.items, locale);

  const countMap = new Map(counts.map((count) => [count.category, count.total]));
  const totalAll = counts.reduce((sum, item) => sum + item.total, 0);
  const activeCategoryName = category ? categoryName(locale, category) : null;

  const start = feed.total === 0 ? 0 : (feed.page - 1) * feed.pageSize + 1;
  const end = Math.min(feed.page * feed.pageSize, feed.total);
  const storyWord = feed.total === 1 ? dict.common.story : dict.common.stories;

  const pageWindow = Array.from({ length: Math.min(5, feed.pageCount) }, (_, index) => {
    const startPage = Math.max(1, Math.min(feed.page - 2, feed.pageCount - 4));
    return startPage + index;
  }).filter((value) => value <= feed.pageCount);

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-muted shadow-sm">
            <SlidersHorizontal className="size-3" />
            {dict.news.liveFeed}
          </div>
          <h1 className="mt-3 font-serif text-[clamp(1.8rem,2.6vw,2.3rem)] font-semibold leading-tight tracking-[-0.02em] text-ink">
            {dict.news.heading}
          </h1>
          <p className="mt-1 text-[15px] text-muted">
            {formatMessage(dict.news.sub, { count: totalAll.toLocaleString(intl) })}
          </p>
        </div>
        <SyncButton variant="secondary" label={dict.news.refresh} size="sm" />
      </header>

      <section
        aria-label={dict.news.filterLabel}
        className="space-y-3 rounded-2xl border border-line bg-surface p-3 shadow-card sm:p-4"
      >
        <form action="/news" className="flex flex-col gap-2 sm:flex-row">
          {category ? <input type="hidden" name="category" value={category} /> : null}
          {sort === "oldest" ? <input type="hidden" name="sort" value="oldest" /> : null}
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder={dict.news.searchPlaceholder}
              aria-label={dict.news.searchAria}
              className="h-11 w-full rounded-xl border border-line bg-elevated/60 ps-10 pe-24 text-sm text-ink outline-none transition placeholder:text-muted/70 focus:border-brand/40 focus:bg-surface focus:ring-4 focus:ring-brand/10"
            />
            <button
              type="submit"
              className="absolute end-1.5 top-1/2 h-8 -translate-y-1/2 rounded-lg bg-brand px-3 text-[11px] font-semibold text-white transition hover:bg-brand-strong"
            >
              {dict.news.search}
            </button>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex h-11 items-center gap-1 rounded-xl border border-line bg-elevated/60 p-1">
              <Link
                href={buildHref({ q, category, sort: "newest" })}
                className={cn(
                  "flex h-8 items-center rounded-lg px-3 text-[11px] font-semibold transition",
                  sort === "newest"
                    ? "bg-surface text-ink shadow-sm"
                    : "text-muted hover:text-ink",
                )}
              >
                {dict.news.newest}
              </Link>
              <Link
                href={buildHref({ q, category, sort: "oldest" })}
                className={cn(
                  "flex h-8 items-center rounded-lg px-3 text-[11px] font-semibold transition",
                  sort === "oldest"
                    ? "bg-surface text-ink shadow-sm"
                    : "text-muted hover:text-ink",
                )}
              >
                {dict.news.oldest}
              </Link>
            </div>
            {q || category ? (
              <Link
                href="/news"
                className="inline-flex h-11 items-center gap-1 rounded-xl border border-line bg-surface px-3 text-[11px] font-semibold text-muted transition hover:text-ink"
              >
                <X className="size-3.5" />
                {dict.news.clear}
              </Link>
            ) : null}
          </div>
        </form>

        <div className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-0.5 scrollbar-thin">
          <Link
            href={buildHref({ q, sort })}
            className={cn(
              "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[11px] font-semibold transition",
              !category
                ? "border-brand/25 bg-brand-soft text-brand"
                : "border-transparent text-muted hover:bg-elevated hover:text-ink",
            )}
          >
            <Newspaper className="size-3.5" />
            {dict.news.allNews}
            <span
              className={cn(
                "rounded-full px-1.5 py-0.5 text-[9px] tabular-nums",
                !category ? "bg-brand/10 text-brand" : "bg-elevated text-muted",
              )}
            >
              {totalAll}
            </span>
          </Link>
          {CATEGORIES.map((item) => {
            const Icon = item.icon;
            const active = category === item.slug;
            return (
              <Link
                key={item.slug}
                href={buildHref({ q, category: item.slug, sort })}
                className={cn(
                  "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[11px] font-semibold transition",
                  active
                    ? "border-brand/25 bg-brand-soft text-brand"
                    : "border-transparent text-muted hover:bg-elevated hover:text-ink",
                )}
              >
                <Icon className={cn("size-3.5", active ? "text-brand" : item.text)} />
                {categoryName(locale, item.slug)}
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[9px] tabular-nums",
                    active ? "bg-brand/10 text-brand" : "bg-elevated text-muted",
                  )}
                >
                  {countMap.get(item.slug) ?? 0}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11px] text-muted">
          {feed.total === 0 ? (
            dict.news.noMatch
          ) : (
            <>
              {dict.news.showing}{" "}
              <span className="font-semibold text-ink-soft">
                {start.toLocaleString(intl)}–{end.toLocaleString(intl)}
              </span>{" "}
              {dict.news.of}{" "}
              <span className="font-semibold text-ink-soft">{feed.total.toLocaleString(intl)}</span>{" "}
              {storyWord}
              {activeCategoryName ? (
                <>
                  {" "}
                  {dict.news.in}{" "}
                  <span className="font-semibold text-ink-soft">{activeCategoryName}</span>
                </>
              ) : null}
              {q ? (
                <>
                  {" "}
                  {dict.news.for} <span className="font-semibold text-ink-soft">“{q}”</span>
                </>
              ) : null}
            </>
          )}
        </p>
        {feed.total > 0 ? (
          <p className="text-[10px] text-muted">
            {dict.news.page} {feed.page.toLocaleString(intl)} {dict.news.of}{" "}
            {feed.pageCount.toLocaleString(intl)}
          </p>
        ) : null}
      </div>

      {items.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {items.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={q ? Search : CalendarDays}
          title={
            q
              ? formatMessage(dict.news.noMatchTitle, { q })
              : category
                ? dict.news.emptyDeskTitle
                : dict.news.noMatch
          }
          description={q ? dict.news.noMatchBody : dict.news.emptyDeskBody}
          actionHref={q || category ? "/news" : "/settings"}
          actionLabel={q || category ? dict.news.clearFilters : dict.news.manageSources}
          secondary={
            q || category ? undefined : (
              <SyncButton label={dict.news.refreshFeeds} variant="secondary" size="sm" />
            )
          }
        />
      )}

      {feed.pageCount > 1 ? (
        <nav
          aria-label={dict.news.pagination}
          className="flex items-center justify-between border-t border-line pt-5"
        >
          {feed.page > 1 ? (
            <Link
              href={buildHref({ q, category, sort, page: feed.page - 1 })}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line bg-surface px-3 text-[11px] font-semibold text-ink-soft shadow-sm transition hover:border-line-strong hover:text-ink"
            >
              <ArrowLeft className="size-3.5 rtl:rotate-180" />
              {dict.news.previous}
            </Link>
          ) : (
            <span className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line/60 px-3 text-[11px] font-semibold text-muted/50">
              <ArrowLeft className="size-3.5 rtl:rotate-180" />
              {dict.news.previous}
            </span>
          )}

          <div className="hidden items-center gap-1 sm:flex">
            {pageWindow.map((pageNumber) => (
              <Link
                key={pageNumber}
                href={buildHref({ q, category, sort, page: pageNumber })}
                aria-current={pageNumber === feed.page ? "page" : undefined}
                className={cn(
                  "grid size-8 place-items-center rounded-lg text-[11px] font-semibold transition",
                  pageNumber === feed.page
                    ? "bg-brand text-white shadow-sm"
                    : "text-muted hover:bg-elevated hover:text-ink",
                )}
              >
                {pageNumber.toLocaleString(intl)}
              </Link>
            ))}
          </div>

          {feed.page < feed.pageCount ? (
            <Link
              href={buildHref({ q, category, sort, page: feed.page + 1 })}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line bg-surface px-3 text-[11px] font-semibold text-ink-soft shadow-sm transition hover:border-line-strong hover:text-ink"
            >
              {dict.news.next}
              <ArrowRight className="size-3.5 rtl:rotate-180" />
            </Link>
          ) : (
            <span className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line/60 px-3 text-[11px] font-semibold text-muted/50">
              {dict.news.next}
              <ArrowRight className="size-3.5 rtl:rotate-180" />
            </span>
          )}
        </nav>
      ) : null}
    </div>
  );
}
