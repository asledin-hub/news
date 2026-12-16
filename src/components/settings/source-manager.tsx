"use client";

import { useState } from "react";
import { AlertTriangle, ExternalLink, Link2, Plus, Power, RefreshCw, Rss, Trash2, X } from "lucide-react";
import { useDemo, type DemoSource } from "@/lib/demo-store";
import { CATEGORIES, getCategory, type CategorySlug } from "@/lib/categories";
import { categoryName, categoryShortName, formatMessage } from "@/lib/i18n";
import { useLocale } from "@/components/locale-provider";
import { cn, initials, safeHostname } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Field, FormAlert, inputStyles } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { TimeAgo } from "@/components/news/time-ago";
import { SyncButton } from "@/components/dashboard/sync-button";

export function SourceManager({ sources }: { sources: DemoSource[] }) {
  const { toast } = useToast();
  const { locale, intl, dict } = useLocale();
  const { addSource, removeSource, setSourceEnabled, refreshSource } = useDemo();
  const [showForm, setShowForm] = useState(sources.length === 0);
  const [category, setCategory] = useState<CategorySlug>("politics");
  const [name, setName] = useState("");
  const [feedUrl, setFeedUrl] = useState("");
  const [siteUrl, setSiteUrl] = useState("");
  const [error, setError] = useState<string | null>(null);

  function storyCount(count: number) { return `${count.toLocaleString(intl)} ${count === 1 ? dict.common.story : dict.common.stories}`; }

  function onAdd(e: React.FormEvent) {
    e.preventDefault();
    const res = addSource({ name, feedUrl, siteUrl, category });
    if (!res.ok) { setError(res.error); return; }
    setError(null); setName(""); setFeedUrl(""); setSiteUrl(""); setCategory("politics"); setShowForm(false);
    toast({ variant: "success", title: dict.settings.sourceAdded, description: "Source saved to this browser demo." });
  }

  const enabledCount = sources.filter((s) => s.enabled).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4 shadow-card sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-serif text-lg font-semibold text-ink">{dict.settings.feedSources}</h3>
          <p className="text-[11px] text-muted">{sources.length === 0 ? dict.settings.noSourcesYet : formatMessage(dict.settings.sourcesCount, { active: enabledCount, total: sources.length })}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <SyncButton variant="secondary" size="sm" label={dict.settings.refreshAll} />
          <Button size="sm" onClick={() => setShowForm((v) => !v)}>{showForm ? <X className="size-4" /> : <Plus className="size-4" />}{showForm ? dict.settings.close : dict.settings.addSource}</Button>
        </div>
      </div>

      {showForm ? (
        <section className="animate-fade-in rounded-2xl border border-line bg-surface p-5 shadow-card">
          <div className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-xl bg-brand-soft text-brand ring-1 ring-brand/10"><Rss className="size-4" /></span>
            <div>
              <h4 className="font-serif text-base font-semibold text-ink">{dict.settings.connectFeed}</h4>
              <p className="text-[11px] text-muted">{dict.settings.connectFeedSub}</p>
            </div>
          </div>
          <form onSubmit={onAdd} className="mt-5 space-y-4">
            {error ? <FormAlert tone="error">{error}</FormAlert> : null}
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={dict.settings.sourceName} htmlFor="source-name">
                <input id="source-name" value={name} onChange={(e)=>setName(e.target.value)} required minLength={2} maxLength={80} placeholder="The Economist" className={cn(inputStyles, "h-11")} />
              </Field>
              <Field label={dict.settings.website} htmlFor="source-site" hint={dict.settings.optional}>
                <div className="relative">
                  <Link2 className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
                  <input id="source-site" value={siteUrl} onChange={(e)=>setSiteUrl(e.target.value)} type="url" placeholder="https://example.com" className={cn(inputStyles, "h-11 ps-10")} />
                </div>
              </Field>
            </div>
            <Field label={dict.settings.feedUrl} htmlFor="source-feed">
              <div className="relative">
                <Rss className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
                <input id="source-feed" value={feedUrl} onChange={(e)=>setFeedUrl(e.target.value)} type="url" required placeholder="https://example.com/rss.xml" className={cn(inputStyles, "h-11 ps-10")} />
              </div>
            </Field>
            <Field label={dict.settings.desk}>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((item) => { const Icon = item.icon; const active = category === item.slug; return (
                  <label key={item.slug} className={cn("inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition", active ? "border-brand/30 bg-brand-soft text-brand" : "border-line bg-elevated/60 text-muted hover:border-line-strong hover:text-ink")}>
                    <input type="radio" name="category" value={item.slug} checked={active} onChange={() => setCategory(item.slug)} className="sr-only" />
                    <Icon className="size-3.5" />{categoryName(locale, item.slug)}
                  </label>
                ); })}
              </div>
            </Field>
            <div className="flex items-center justify-end gap-2 pt-1">
              <Button variant="secondary" type="button" onClick={() => setShowForm(false)}>{dict.settings.cancel}</Button>
              <Button type="submit"><Plus className="size-4" />{dict.settings.add}</Button>
            </div>
          </form>
        </section>
      ) : null}

      {sources.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line-strong bg-surface/60 px-5 py-12 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-brand-soft text-brand"><Rss className="size-5" /></span>
          <p className="mt-3 font-serif text-lg font-semibold text-ink">{dict.settings.noFeeds}</p>
          <p className="mx-auto mt-1 max-w-sm text-[11px] leading-relaxed text-muted">{dict.settings.noFeedsBody}</p>
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {sources.map((source) => {
            const meta = getCategory(source.category); const Icon = meta.icon;
            return (
              <article key={source.id} className={cn("relative overflow-hidden rounded-2xl border bg-surface p-4 shadow-card transition", source.enabled ? "border-line" : "border-line/60 opacity-75")}>
                <div className="flex items-start gap-3">
                  <span className={cn("grid size-10 shrink-0 place-items-center rounded-full bg-gradient-to-br text-[11px] font-bold text-white shadow-sm", meta.gradient)} aria-hidden>{initials(source.name)}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h4 className="truncate text-[13px] font-semibold text-ink">{source.name}</h4>
                        <a href={source.siteUrl ?? source.feedUrl} target="_blank" rel="noreferrer noopener" className="mt-0.5 inline-flex max-w-full items-center gap-1 text-[10px] text-muted transition hover:text-brand">
                          <span className="truncate">{safeHostname(source.siteUrl ?? source.feedUrl) ?? source.feedUrl}</span><ExternalLink className="size-2.5 shrink-0" />
                        </a>
                      </div>
                      <span className={cn("inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-semibold", meta.badge)}><Icon className="size-2.5" />{categoryShortName(locale, source.category)}</span>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-muted">
                      <span className="inline-flex items-center gap-1"><Rss className="size-3" />{storyCount(source.articleCount)}</span>
                      <span className="inline-flex items-center gap-1"><RefreshCw className="size-3" />{source.lastSyncedAt ? <TimeAgo date={source.lastSyncedAt} /> : dict.settings.neverSynced}</span>
                    </div>
                  </div>
                </div>
                {source.lastError ? <div className="mt-3 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-2 text-[10px] leading-relaxed text-rose-700 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-300"><AlertTriangle className="mt-0.5 size-3 shrink-0" /><span className="line-clamp-2">{source.lastError}</span></div> : null}
                <div className="mt-3 flex items-center justify-between gap-2 border-t border-line/70 pt-3">
                  <button type="button" onClick={() => { setSourceEnabled(source.id, !source.enabled); toast({ variant: "info", title: formatMessage(source.enabled ? dict.settings.sourcePaused : dict.settings.sourceResumed, { name: source.name }) }); }} className={cn("inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[10px] font-semibold transition", source.enabled ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-300 dark:hover:bg-emerald-500/15" : "bg-elevated text-muted hover:bg-line/60 hover:text-ink")}>
                    <Power className="size-3" />{source.enabled ? dict.settings.active : dict.settings.paused}
                  </button>
                  <div className="flex items-center gap-1">
                    <button type="button" onClick={() => { refreshSource(source.id); toast({ variant: "success", title: formatMessage(dict.settings.newFrom, { stories: storyCount(0), name: source.name }), description: dict.settings.upToDate }); }} disabled={!source.enabled} title={dict.settings.refreshSource} className="grid size-8 place-items-center rounded-lg text-muted transition hover:bg-elevated hover:text-ink disabled:opacity-50"><RefreshCw className="size-3.5" /></button>
                    <button type="button" onClick={() => { if (confirm(formatMessage(dict.settings.removeConfirm, { name: source.name, stories: storyCount(source.articleCount) }))) { removeSource(source.id); toast({ variant: "success", title: formatMessage(dict.settings.sourceRemoved, { name: source.name }) }); } }} title={dict.settings.removeSource} className="grid size-8 place-items-center rounded-lg text-muted transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-300"><Trash2 className="size-3.5" /></button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}