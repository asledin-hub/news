import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  BarChart3,
  Bookmark,
  CalendarClock,
  Clock3,
  Layers,
  RefreshCw,
  Rss,
  TrendingUp,
} from "lucide-react";
import { requireUser } from "@/lib/auth/guards";
import { getReportsData } from "@/lib/db/queries";
import { getCategory } from "@/lib/categories";
import { categoryName, formatMessage, getDictionary, LOCALE_META } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { cn, initials } from "@/lib/utils";
import { SyncButton } from "@/components/dashboard/sync-button";
import { TimeAgo } from "@/components/news/time-ago";
import { EmptyState } from "@/components/ui/empty-state";

export async function generateMetadata(): Promise<Metadata> {
  const dict = getDictionary(await getLocale());
  return { title: dict.page.reports.title };
}

export default async function ReportsPage() {
  const user = await requireUser();
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const intl = LOCALE_META[locale].intl;
  const data = await getReportsData(user.id, intl);

  const weekTotal = data.daily.reduce((sum, day) => sum + day.count, 0);
  const maxDay = Math.max(1, ...data.daily.map((day) => day.count));
  const averagePerDay = Math.round((weekTotal / 7) * 10) / 10;
  const maxSource = Math.max(1, ...data.topSources.map((source) => source.count));
  const categoriesCovered = data.categoryBreakdown.length;
  const quietestDay =
    data.daily.reduce((min, day) => (day.count < min.count ? day : min), data.daily[0])?.label ?? "—";

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-muted shadow-sm">
            <BarChart3 className="size-3" />
            {dict.reports.kicker}
          </div>
          <h1 className="mt-3 font-serif text-[clamp(1.8rem,2.6vw,2.3rem)] font-semibold leading-tight tracking-[-0.02em] text-ink">
            {dict.reports.heading}
          </h1>
          <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted">{dict.reports.sub}</p>
        </div>
        <SyncButton variant="secondary" label={dict.reports.refresh} size="sm" />
      </header>

      {data.totals.articles === 0 ? (
        <EmptyState
          icon={BarChart3}
          title={dict.reports.emptyTitle}
          description={dict.reports.emptyBody}
          actionHref="/settings"
          actionLabel={dict.reports.manageSources}
          secondary={<SyncButton label={dict.reports.refreshFeeds} variant="secondary" size="sm" />}
        />
      ) : (
        <>
          <section aria-label={dict.reports.kicker} className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: dict.reports.storiesLibrary,
                value: data.totals.articles.toLocaleString(intl),
                hint: formatMessage(dict.reports.inLast7, { count: weekTotal.toLocaleString(intl) }),
                icon: Layers,
                tone: "bg-indigo-50 text-indigo-600 ring-indigo-100 dark:bg-indigo-500/10 dark:text-indigo-300 dark:ring-indigo-400/15",
              },
              {
                label: dict.reports.selectedNews,
                value: data.totals.saved.toLocaleString(intl),
                hint: formatMessage(dict.reports.savedOfAll, { rate: data.savedRate }),
                icon: Bookmark,
                tone: "bg-amber-50 text-amber-600 ring-amber-100 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-400/15",
              },
              {
                label: dict.reports.activeSources,
                value: `${data.totals.enabledSources}/${data.totals.sources}`,
                hint: formatMessage(dict.reports.desksCovered, { covered: categoriesCovered }),
                icon: Rss,
                tone: "bg-emerald-50 text-emerald-600 ring-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/15",
              },
              {
                label: dict.reports.latestStory,
                value: data.lastArticleAt ? <TimeAgo date={data.lastArticleAt} /> : "—",
                hint: dict.reports.newestInLibrary,
                icon: Clock3,
                tone: "bg-violet-50 text-violet-600 ring-violet-100 dark:bg-violet-500/10 dark:text-violet-300 dark:ring-violet-400/15",
              },
            ].map((metric) => {
              const Icon = metric.icon;
              return (
                <div
                  key={metric.label}
                  className="rounded-2xl border border-line bg-surface p-4 shadow-card"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={cn("grid size-9 place-items-center rounded-xl ring-1", metric.tone)}>
                      <Icon className="size-4" />
                    </span>
                    <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-muted">
                      {metric.label}
                    </span>
                  </div>
                  <p className="mt-3 truncate text-[24px] font-semibold leading-none tracking-tight text-ink">
                    {metric.value}
                  </p>
                  <p className="mt-1.5 text-[10.5px] font-medium text-muted">{metric.hint}</p>
                </div>
              );
            })}
          </section>

          <div className="grid gap-4 xl:grid-cols-5">
            <section className="rounded-2xl border border-line bg-surface p-5 shadow-card xl:col-span-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-serif text-lg font-semibold text-ink">
                    {dict.reports.publishingRhythm}
                  </h2>
                  <p className="mt-0.5 text-[11px] text-muted">{dict.reports.volume7}</p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-elevated px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-muted">
                  <CalendarClock className="size-3" />
                  {dict.reports.days7}
                </span>
              </div>

              <div className="mt-6 flex h-52 items-end gap-2 sm:gap-4">
                {data.daily.map((day, index) => {
                  const isToday = index === data.daily.length - 1;
                  return (
                    <div key={day.key} className="group flex h-full flex-1 flex-col items-center justify-end gap-2">
                      <span
                        className={cn(
                          "text-[10px] font-semibold tabular-nums transition",
                          isToday ? "text-brand" : "text-muted",
                        )}
                      >
                        {day.count}
                      </span>
                      <div className="relative flex w-full flex-1 items-end justify-center">
                        <div
                          role="img"
                          aria-label={formatMessage(dict.reports.storiesOn, {
                            count: day.count,
                            day: day.label,
                          })}
                          title={formatMessage(dict.reports.storiesCount, { count: day.count })}
                          style={{ height: `${Math.max(5, (day.count / maxDay) * 100)}%` }}
                          className={cn(
                            "w-full max-w-[46px] rounded-lg transition-all duration-300",
                            isToday
                              ? "bg-gradient-to-t from-indigo-600 to-violet-400 shadow-md shadow-indigo-500/20"
                              : "bg-gradient-to-t from-slate-200 to-slate-100 group-hover:from-indigo-200 group-hover:to-indigo-100 dark:from-slate-700 dark:to-slate-800 dark:group-hover:from-indigo-500/50 dark:group-hover:to-indigo-400/30",
                          )}
                        />
                      </div>
                      <span
                        className={cn(
                          "text-[10px] font-medium",
                          isToday ? "text-ink" : "text-muted",
                        )}
                      >
                        {isToday ? dict.dashboard.today : day.label}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4 text-[10px] text-muted">
                <span>
                  {dict.reports.weeklyAvg}{" "}
                  <span className="font-semibold text-ink-soft">
                    {formatMessage(dict.reports.storiesPerDay, { count: averagePerDay })}
                  </span>
                </span>
                <span>
                  {dict.reports.quietestDay}{" "}
                  <span className="font-semibold text-ink-soft">{quietestDay}</span>
                </span>
              </div>
            </section>

            <section className="rounded-2xl border border-line bg-surface p-5 shadow-card xl:col-span-2">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-serif text-lg font-semibold text-ink">{dict.reports.deskMix}</h2>
                  <p className="mt-0.5 text-[11px] text-muted">{dict.reports.whereCoverage}</p>
                </div>
                <TrendingUp className="size-4 text-muted" />
              </div>

              <ul className="mt-5 space-y-4">
                {data.categoryBreakdown.map((item) => {
                  const meta = getCategory(item.category);
                  const Icon = meta.icon;
                  const share = Math.round((item.total / data.totals.articles) * 100);
                  return (
                    <li key={item.category}>
                      <div className="flex items-center gap-2.5">
                        <span
                          className={cn(
                            "grid size-7 place-items-center rounded-lg bg-gradient-to-br text-white",
                            meta.gradient,
                          )}
                        >
                          <Icon className="size-3.5" />
                        </span>
                        <span className="text-[11px] font-semibold text-ink-soft">
                          {categoryName(locale, item.category)}
                        </span>
                        <span className="ms-auto text-[10px] text-muted">
                          {item.total} · {share}%
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-elevated">
                        <div
                          className={cn("h-full rounded-full", meta.bar)}
                          style={{ width: `${Math.max(3, share)}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>

          <div className="grid gap-4 xl:grid-cols-2">
            <section className="rounded-2xl border border-line bg-surface p-5 shadow-card">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-serif text-lg font-semibold text-ink">
                    {dict.reports.topSources}
                  </h2>
                  <p className="mt-0.5 text-[11px] text-muted">{dict.reports.topPublishers}</p>
                </div>
                <Link
                  href="/settings"
                  className="inline-flex items-center gap-1 text-[10px] font-semibold text-brand transition hover:text-brand-strong"
                >
                  {dict.reports.manage}
                  <ArrowUpRight className="size-3 rtl:-rotate-90" />
                </Link>
              </div>

              <ul className="mt-4 divide-y divide-line/70">
                {data.topSources.map((source) => {
                  const meta = getCategory(source.category);
                  return (
                    <li key={source.id} className="flex items-center gap-3 py-3 first:pt-1 last:pb-0">
                      <span
                        className={cn(
                          "grid size-8 shrink-0 place-items-center rounded-full bg-gradient-to-br text-[9px] font-bold text-white",
                          meta.gradient,
                        )}
                      >
                        {initials(source.name)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <p className="truncate text-[11.5px] font-semibold text-ink-soft">
                            {source.name}
                          </p>
                          <span className="shrink-0 text-[10px] font-semibold tabular-nums text-muted">
                            {source.count}
                          </span>
                        </div>
                        <div className="mt-1.5 flex items-center gap-2">
                          <div className="h-1 flex-1 overflow-hidden rounded-full bg-elevated">
                            <div
                              className={cn("h-full rounded-full", meta.bar)}
                              style={{ width: `${Math.max(4, (source.count / maxSource) * 100)}%` }}
                            />
                          </div>
                          <span className="w-20 shrink-0 text-end text-[9px] text-muted">
                            {source.lastPublishedAt ? (
                              <TimeAgo date={source.lastPublishedAt} />
                            ) : (
                              dict.reports.noStories
                            )}
                          </span>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section className="rounded-2xl border border-line bg-surface p-5 shadow-card">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-serif text-lg font-semibold text-ink">
                    {dict.reports.libraryHealth}
                  </h2>
                  <p className="mt-0.5 text-[11px] text-muted">{dict.reports.syncStatus}</p>
                </div>
                <RefreshCw className="size-4 text-muted" />
              </div>

              <div className="mt-5 flex flex-col items-center gap-6 sm:flex-row">
                <div
                  className="relative grid size-28 shrink-0 place-items-center rounded-full"
                  style={{
                    background: `conic-gradient(var(--brand) ${data.savedRate}%, var(--line) ${data.savedRate}% 100%)`,
                  }}
                  role="img"
                  aria-label={formatMessage(dict.reports.savedOfAll, { rate: data.savedRate })}
                >
                  <div className="grid size-[88px] place-items-center rounded-full bg-surface text-center">
                    <div>
                      <p className="text-xl font-semibold leading-none text-ink">{data.savedRate}%</p>
                      <p className="mt-1 text-[8px] font-semibold uppercase tracking-[0.14em] text-muted">
                        {dict.reports.saved}
                      </p>
                    </div>
                  </div>
                </div>

                <ul className="w-full flex-1 space-y-2.5 text-[11px]">
                  <li className="flex items-center justify-between gap-2 border-b border-line/60 pb-2.5">
                    <span className="text-muted">{dict.reports.lastRefresh}</span>
                    <span className="font-semibold text-ink-soft">
                      {data.lastSyncAt ? <TimeAgo date={data.lastSyncAt} /> : dict.reports.never}
                    </span>
                  </li>
                  <li className="flex items-center justify-between gap-2 border-b border-line/60 pb-2.5">
                    <span className="text-muted">{dict.reports.newestStory}</span>
                    <span className="font-semibold text-ink-soft">
                      {data.lastArticleAt ? <TimeAgo date={data.lastArticleAt} /> : "—"}
                    </span>
                  </li>
                  <li className="flex items-center justify-between gap-2 border-b border-line/60 pb-2.5">
                    <span className="text-muted">{dict.reports.active}</span>
                    <span className="font-semibold text-ink-soft">
                      {data.totals.enabledSources} / {data.totals.sources}
                    </span>
                  </li>
                  <li className="flex items-center justify-between gap-2">
                    <span className="text-muted">{dict.reports.desks}</span>
                    <span className="font-semibold text-ink-soft">
                      {categoriesCovered} {dict.reports.of5}
                    </span>
                  </li>
                </ul>
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
