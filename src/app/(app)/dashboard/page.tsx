import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  Bookmark,
  Clock3,
  Database,
  Newspaper,
  Rss,
  Settings2,
  Sparkles,
} from "lucide-react";
import { requireUser } from "@/lib/auth/guards";
import { getDashboardOverview, getUserProfile } from "@/lib/db/queries";
import { getCategory } from "@/lib/categories";
import { categoryName, formatMessage, getDictionary, LOCALE_META } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { localizeArticles } from "@/lib/translate";
import { cn } from "@/lib/utils";
import { CategorySection } from "@/components/dashboard/category-section";
import { SyncButton } from "@/components/dashboard/sync-button";
import { TimeAgo } from "@/components/news/time-ago";
import { buttonStyles } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export async function generateMetadata(): Promise<Metadata> {
  const dict = getDictionary(await getLocale());
  return { title: dict.page.dashboard.title };
}

const statTones = {
  brand: {
    tile: "bg-indigo-50 text-indigo-600 ring-indigo-100 dark:bg-indigo-500/10 dark:text-indigo-300 dark:ring-indigo-400/15",
    glow: "from-indigo-500/[0.07]",
  },
  amber: {
    tile: "bg-amber-50 text-amber-600 ring-amber-100 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-400/15",
    glow: "from-amber-500/[0.07]",
  },
  emerald: {
    tile:
      "bg-emerald-50 text-emerald-600 ring-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/15",
    glow: "from-emerald-500/[0.07]",
  },
  violet: {
    tile:
      "bg-violet-50 text-violet-600 ring-violet-100 dark:bg-violet-500/10 dark:text-violet-300 dark:ring-violet-400/15",
    glow: "from-violet-500/[0.07]",
  },
} as const;

export default async function DashboardPage() {
  const user = await requireUser();
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const intl = LOCALE_META[locale].intl;
  const [data, profile] = await Promise.all([
    getDashboardOverview(user.id),
    getUserProfile(user.id),
  ]);
  const { totals, categoryStats, lastSyncAt, latestArticles } = data;

  // Translate news content for the active locale.
  const [localizedLatest, localizedCategoryStats] = await Promise.all([
    localizeArticles(latestArticles, locale),
    Promise.all(
      categoryStats.map(async (stat) => ({
        ...stat,
        latest: await localizeArticles(stat.latest, locale),
      })),
    ),
  ]);

  const firstName = (profile?.name ?? user.name)?.trim().split(/\s+/)[0] || dict.topbar.editor;
  const activeCategories = categoryStats.filter((stat) => stat.total > 0).length;
  const storyWord = totals.today === 1 ? dict.common.story : dict.common.stories;
  const deskCount = activeCategories || totals.categories;

  return (
    <div className="space-y-9">
      <header className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-brand/15 bg-brand-soft/70 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-brand">
            <Sparkles className="size-3" />
            {dict.dashboard.dailyBriefing}
          </div>
          <h1 className="mt-3 font-serif text-[clamp(1.9rem,3vw,2.6rem)] font-semibold leading-tight tracking-[-0.02em] text-ink">
            {formatMessage(dict.dashboard.welcome, { name: firstName })}
          </h1>
          <p className="mt-1.5 max-w-xl text-[15px] leading-relaxed text-muted">
            {totals.today > 0
              ? formatMessage(dict.dashboard.todayLine, {
                  count: totals.today,
                  stories: storyWord,
                  desks: deskCount,
                })
              : dict.dashboard.quietLine}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SyncButton />
          <Link href="/settings" className={buttonStyles({ variant: "secondary", size: "md" })}>
            <Settings2 className="size-4" />
            {dict.dashboard.manageSources}
          </Link>
        </div>
      </header>

      <section
        aria-label={dict.dashboard.overview}
        className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        <div className="relative overflow-hidden rounded-2xl border border-line bg-surface p-4 shadow-card transition hover:border-line-strong">
          <div
            aria-hidden
            className={cn(
              "pointer-events-none absolute inset-0 bg-gradient-to-br to-transparent",
              statTones.brand.glow,
            )}
          />
          <div className="relative flex items-start justify-between">
            <span className={cn("grid size-9 place-items-center rounded-xl ring-1", statTones.brand.tile)}>
              <Newspaper className="size-4" />
            </span>
            <span className="rounded-full bg-elevated px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-muted">
              {dict.dashboard.allDesks}
            </span>
          </div>
          <p className="relative mt-4 text-[26px] font-semibold leading-none tracking-tight text-ink">
            {totals.articles.toLocaleString(intl)}
          </p>
          <p className="relative mt-1 text-[11px] font-medium text-muted">
            {dict.dashboard.storiesInFeed}
          </p>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-line bg-surface p-4 shadow-card transition hover:border-line-strong">
          <div
            aria-hidden
            className={cn(
              "pointer-events-none absolute inset-0 bg-gradient-to-br to-transparent",
              statTones.amber.glow,
            )}
          />
          <div className="relative flex items-start justify-between">
            <span className={cn("grid size-9 place-items-center rounded-xl ring-1", statTones.amber.tile)}>
              <Bookmark className="size-4" />
            </span>
            <Link
              href="/selected"
              className="inline-flex items-center gap-0.5 rounded-full bg-elevated px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-muted transition hover:text-brand"
            >
              {dict.dashboard.open}
              <ArrowUpRight className="size-2.5" />
            </Link>
          </div>
          <p className="relative mt-4 text-[26px] font-semibold leading-none tracking-tight text-ink">
            {totals.saved.toLocaleString(intl)}
          </p>
          <p className="relative mt-1 text-[11px] font-medium text-muted">
            {dict.dashboard.selectedStories}
          </p>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-line bg-surface p-4 shadow-card transition hover:border-line-strong">
          <div
            aria-hidden
            className={cn(
              "pointer-events-none absolute inset-0 bg-gradient-to-br to-transparent",
              statTones.emerald.glow,
            )}
          />
          <div className="relative flex items-start justify-between">
            <span
              className={cn("grid size-9 place-items-center rounded-xl ring-1", statTones.emerald.tile)}
            >
              <Rss className="size-4" />
            </span>
            <span className="rounded-full bg-elevated px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-muted">
              {totals.enabledSources}/{totals.sources} {dict.dashboard.active}
            </span>
          </div>
          <p className="relative mt-4 text-[26px] font-semibold leading-none tracking-tight text-ink">
            {totals.sources.toLocaleString(intl)}
          </p>
          <p className="relative mt-1 text-[11px] font-medium text-muted">
            {dict.dashboard.connectedSources}
          </p>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-line bg-surface p-4 shadow-card transition hover:border-line-strong">
          <div
            aria-hidden
            className={cn(
              "pointer-events-none absolute inset-0 bg-gradient-to-br to-transparent",
              statTones.violet.glow,
            )}
          />
          <div className="relative flex items-start justify-between">
            <span className={cn("grid size-9 place-items-center rounded-xl ring-1", statTones.violet.tile)}>
              <Clock3 className="size-4" />
            </span>
            <span className="rounded-full bg-elevated px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-muted">
              {totals.today} {dict.dashboard.today}
            </span>
          </div>
          <p className="relative mt-4 truncate text-[22px] font-semibold leading-none tracking-tight text-ink">
            {lastSyncAt ? <TimeAgo date={lastSyncAt} /> : dict.dashboard.notYet}
          </p>
          <p className="relative mt-1 text-[11px] font-medium text-muted">
            {dict.dashboard.lastRefresh}
          </p>
        </div>
      </section>

      {localizedLatest.length > 0 ? (
        <section
          aria-label={dict.dashboard.latestAcross}
          className="flex flex-col gap-2.5 rounded-2xl border border-line bg-surface/80 px-4 py-3 shadow-card sm:flex-row sm:items-center"
        >
          <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full bg-rose-50 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-rose-600 ring-1 ring-inset ring-rose-100 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-400/15">
            <span className="size-1.5 animate-soft-pulse rounded-full bg-rose-500" />
            {dict.dashboard.justIn}
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-6">
            {localizedLatest.slice(0, 3).map((article) => (
              <Link
                key={article.id}
                href={`/news/${article.id}`}
                className="group flex min-w-0 items-center gap-2 text-[11.5px] text-ink-soft transition hover:text-brand"
              >
                <span className="truncate font-medium">{article.title}</span>
                <span className="hidden shrink-0 text-[10px] text-muted md:inline">
                  <TimeAgo date={article.publishedAt} />
                </span>
              </Link>
            ))}
          </div>
          <Link
            href="/news"
            className="inline-flex shrink-0 items-center gap-1 self-start text-[10px] font-semibold text-brand transition hover:text-brand-strong sm:self-auto"
          >
            {dict.dashboard.allNews}
            <ArrowUpRight className="size-3 rtl:-rotate-90" />
          </Link>
        </section>
      ) : null}

      {totals.articles > 0 ? (
        <section aria-label={dict.dashboard.desksGlance} className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
              {dict.dashboard.desksGlance}
            </h2>
            <Link href="/reports" className="text-[10px] font-semibold text-brand hover:text-brand-strong">
              {dict.dashboard.coverageReport}
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
            {categoryStats.map((stat) => {
              const meta = getCategory(stat.category);
              const Icon = meta.icon;
              return (
                <Link
                  key={stat.category}
                  href={`/news?category=${stat.category}`}
                  className="group relative overflow-hidden rounded-2xl border border-line bg-surface p-4 shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-brand/25 hover:shadow-card-hover"
                >
                  <div
                    aria-hidden
                    className={cn(
                      "pointer-events-none absolute inset-0 bg-gradient-to-br to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100",
                      meta.soft,
                    )}
                  />
                  <div className="relative flex items-start justify-between">
                    <span
                      className={cn(
                        "grid size-9 place-items-center rounded-xl bg-gradient-to-br text-white shadow-sm",
                        meta.gradient,
                      )}
                    >
                      <Icon className="size-4" />
                    </span>
                    <ArrowUpRight className="size-3.5 text-muted transition group-hover:text-brand" />
                  </div>
                  <p className="relative mt-4 font-serif text-[25px] font-semibold leading-none tracking-tight text-ink">
                    {stat.total.toLocaleString(intl)}
                  </p>
                  <p className="relative mt-1 text-[11px] font-semibold text-ink-soft">
                    {categoryName(locale, stat.category)}
                  </p>
                  <p className="relative mt-0.5 truncate text-[10px] text-muted">
                    {stat.latest[0] ? (
                      <TimeAgo date={stat.latest[0].publishedAt} />
                    ) : (
                      dict.dashboard.awaiting
                    )}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>
      ) : null}

      {totals.articles === 0 ? (
        <EmptyState
          icon={Database}
          title={dict.dashboard.emptyTitle}
          description={dict.dashboard.emptyBody}
          actionHref="/settings"
          actionLabel={dict.dashboard.connectSource}
          secondary={<SyncButton label={dict.dashboard.refreshSeeded} variant="secondary" size="sm" />}
        />
      ) : (
        <div className="space-y-9">
          {localizedCategoryStats.map((stat) => (
            <CategorySection
              key={stat.category}
              category={stat.category}
              articles={stat.latest}
              total={stat.total}
              locale={locale}
            />
          ))}
        </div>
      )}
    </div>
  );
}
