"use client";

import { BarChart3, Bookmark, Clock3, Newspaper, Rss } from "lucide-react";
import { useDemo } from "@/lib/demo-store";
import { useLocale } from "@/components/locale-provider";
import { CATEGORIES, getCategory } from "@/lib/categories";
import { categoryName, formatMessage } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { TimeAgo } from "@/components/news/time-ago";

export default function ReportsPage() {
  const { articles, sources } = useDemo();
  const { locale, dict, intl } = useLocale();
  const total = articles.length;
  const saved = articles.filter((a) => a.saved).length;
  const savedRate = total ? Math.round((saved / total) * 100) : 0;
  const lastArticleAt = [...articles].sort((a,b)=>+new Date(b.publishedAt)-+new Date(a.publishedAt))[0]?.publishedAt ?? null;
  const lastSyncAt = sources.map((s)=>s.lastSyncedAt).filter(Boolean).sort().at(-1) ?? null;
  const categoryBreakdown = CATEGORIES.map((c) => {
    const list = articles.filter((a) => a.category === c.slug);
    return { category: c.slug, total: list.length, saved: list.filter((a)=>a.saved).length };
  }).sort((a,b)=>b.total-a.total);
  const max = Math.max(1, ...categoryBreakdown.map((c)=>c.total));

  const topSources = [...sources].map((s) => {
    const list = articles.filter((a) => a.sourceId === s.id);
    return { ...s, count: list.length, lastPublishedAt: list.sort((a,b)=>+new Date(b.publishedAt)-+new Date(a.publishedAt))[0]?.publishedAt ?? null };
  }).sort((a,b)=>b.count-a.count).slice(0,6);

  return (
    <div className="space-y-6">
      <header>
        <div className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-muted shadow-sm"><BarChart3 className="size-3" />{dict.reports.kicker}</div>
        <h1 className="mt-3 font-serif text-[clamp(1.8rem,2.6vw,2.3rem)] font-semibold leading-tight tracking-[-0.02em] text-ink">{dict.reports.heading}</h1>
        <p className="mt-1 text-[15px] text-muted">{dict.reports.sub}</p>
      </header>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Card icon={Newspaper} label={dict.reports.storiesLibrary} value={total.toLocaleString(intl)} />
        <Card icon={Bookmark} label={dict.reports.selectedNews} value={`${saved.toLocaleString(intl)} (${savedRate}%)`} />
        <Card icon={Rss} label={dict.settings.sources} value={`${sources.filter(s=>s.enabled).length}/${sources.length}`} />
        <Card icon={Clock3} label={dict.dashboard.lastRefresh} value={lastSyncAt ? <TimeAgo date={lastSyncAt} /> : dict.reports.never} />
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <div className="rounded-2xl border border-line bg-surface p-5 shadow-card">
          <h2 className="font-serif text-lg font-semibold text-ink">{dict.reports.deskMix}</h2>
          <div className="mt-4 space-y-3">
            {categoryBreakdown.map((row) => {
              const meta = getCategory(row.category);
              return (
                <div key={row.category}>
                  <div className="mb-1 flex items-center justify-between text-[11px]">
                    <span className="font-medium text-ink-soft">{categoryName(locale, row.category)}</span>
                    <span className="text-muted">{row.total.toLocaleString(intl)} · {row.saved.toLocaleString(intl)} saved</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-elevated">
                    <div className={cn("h-full rounded-full bg-gradient-to-r", meta.gradient)} style={{ width: `${(row.total / max) * 100}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-5 shadow-card">
          <h2 className="font-serif text-lg font-semibold text-ink">{dict.reports.topSources}</h2>
          <div className="mt-4 space-y-3">
            {topSources.map((s) => (
              <div key={s.id} className="flex items-center justify-between gap-3 border-b border-line/60 pb-3 last:border-0 last:pb-0">
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-medium text-ink">{s.name}</p>
                  <p className="text-[10px] text-muted">{categoryName(locale, s.category)}{s.lastPublishedAt ? <> · <TimeAgo date={s.lastPublishedAt} /></> : null}</p>
                </div>
                <span className="rounded-full bg-elevated px-2 py-0.5 text-[10px] font-semibold text-muted">{s.count}</span>
              </div>
            ))}
          </div>
          <p className="mt-4 text-[10px] text-muted">{dict.reports.latestStory}: {lastArticleAt ? <TimeAgo date={lastArticleAt} /> : "—"}</p>
        </div>
      </section>

      <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-[11px] leading-relaxed text-amber-900 dark:border-amber-400/20 dark:bg-amber-500/10 dark:text-amber-200">
        Demo mode: these numbers are based on sample stories stored in your browser. They reset if you clear site data or press “Reset demo”.
      </div>
    </div>
  );
}

function Card({ icon: Icon, label, value }: { icon: any; label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-4 shadow-card">
      <div className="flex items-center gap-2 text-muted"><Icon className="size-4" /><span className="text-[10px] font-semibold uppercase tracking-[0.12em]">{label}</span></div>
      <p className="mt-3 text-[24px] font-semibold tracking-tight text-ink">{value}</p>
    </div>
  );
}