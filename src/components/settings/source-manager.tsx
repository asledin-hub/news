"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ExternalLink,
  Link2,
  Loader2,
  Plus,
  Power,
  RefreshCw,
  Rss,
  Trash2,
  X,
} from "lucide-react";
import { createSource, deleteSource, refreshSource, setSourceEnabled } from "@/actions/sources";
import type { SourceWithStats } from "@/lib/db/queries";
import { CATEGORIES, getCategory, type CategorySlug } from "@/lib/categories";
import { categoryName, categoryShortName, formatMessage } from "@/lib/i18n";
import { initialActionState } from "@/lib/action-state";
import { useLocale } from "@/components/locale-provider";
import { cn, initials, safeHostname } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Field, FormAlert, inputStyles } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { TimeAgo } from "@/components/news/time-ago";
import { SyncButton } from "@/components/dashboard/sync-button";

export function SourceManager({ sources }: { sources: SourceWithStats[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const { locale, intl, dict } = useLocale();
  const formRef = useRef<HTMLFormElement>(null);
  const [showForm, setShowForm] = useState(sources.length === 0);
  const [category, setCategory] = useState<CategorySlug>("politics");
  const [state, formAction, formPending] = useActionState(createSource, initialActionState);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  function storyCount(count: number) {
    return `${count.toLocaleString(intl)} ${count === 1 ? dict.common.story : dict.common.stories}`;
  }

  useEffect(() => {
    if (state.status === "success") {
      formRef.current?.reset();
      setCategory("politics");
      setShowForm(false);
      router.refresh();
      toast({ variant: "success", title: dict.settings.sourceAdded, description: state.message });
    } else if (state.status === "error" && state.message) {
      toast({
        variant: "error",
        title: dict.settings.sourceAddFailed,
        description: state.message,
      });
    }
    // Only react to state transitions.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  function toggleSource(source: SourceWithStats) {
    setBusyId(source.id);
    startTransition(async () => {
      await setSourceEnabled(source.id, !source.enabled);
      setBusyId(null);
      router.refresh();
      toast({
        variant: "info",
        title: formatMessage(
          source.enabled ? dict.settings.sourcePaused : dict.settings.sourceResumed,
          { name: source.name },
        ),
        description: source.enabled ? dict.settings.pausedDesc : dict.settings.resumedDesc,
      });
    });
  }

  function removeSource(source: SourceWithStats) {
    const confirmed = window.confirm(
      formatMessage(dict.settings.removeConfirm, {
        name: source.name,
        stories: storyCount(source.articleCount),
      }),
    );
    if (!confirmed) return;

    setBusyId(source.id);
    startTransition(async () => {
      await deleteSource(source.id);
      setBusyId(null);
      router.refresh();
      toast({
        variant: "success",
        title: formatMessage(dict.settings.sourceRemoved, { name: source.name }),
      });
    });
  }

  function refreshOne(source: SourceWithStats) {
    setBusyId(source.id);
    startTransition(async () => {
      const summary = await refreshSource(source.id);
      setBusyId(null);
      router.refresh();

      if (summary.errors.length > 0) {
        toast({
          variant: "error",
          title: formatMessage(dict.settings.sourceRefreshFailed, { name: source.name }),
          description: summary.errors[0]?.message,
        });
        return;
      }

      toast({
        variant: "success",
        title: formatMessage(dict.settings.newFrom, {
          stories: storyCount(summary.inserted),
          name: source.name,
        }),
        description: summary.inserted === 0 ? dict.settings.upToDate : undefined,
      });
    });
  }

  const enabledCount = sources.filter((source) => source.enabled).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4 shadow-card sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-serif text-lg font-semibold text-ink">{dict.settings.feedSources}</h3>
          <p className="text-[11px] text-muted">
            {sources.length === 0
              ? dict.settings.noSourcesYet
              : formatMessage(dict.settings.sourcesCount, {
                  active: enabledCount,
                  total: sources.length,
                })}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <SyncButton variant="secondary" size="sm" label={dict.settings.refreshAll} />
          <Button size="sm" onClick={() => setShowForm((value) => !value)}>
            {showForm ? <X className="size-4" /> : <Plus className="size-4" />}
            {showForm ? dict.settings.close : dict.settings.addSource}
          </Button>
        </div>
      </div>

      {showForm ? (
        <section className="animate-fade-in rounded-2xl border border-line bg-surface p-5 shadow-card">
          <div className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-xl bg-brand-soft text-brand ring-1 ring-brand/10">
              <Rss className="size-4" />
            </span>
            <div>
              <h4 className="font-serif text-base font-semibold text-ink">
                {dict.settings.connectFeed}
              </h4>
              <p className="text-[11px] text-muted">{dict.settings.connectFeedSub}</p>
            </div>
          </div>

          <form ref={formRef} action={formAction} className="mt-5 space-y-4">
            {state.status === "error" && state.message ? (
              <FormAlert tone="error">{state.message}</FormAlert>
            ) : null}

            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label={dict.settings.sourceName}
                htmlFor="source-name"
                error={state.fieldErrors?.name}
              >
                <input
                  id="source-name"
                  name="name"
                  required
                  minLength={2}
                  maxLength={80}
                  placeholder="The Economist — Finance"
                  className={cn(inputStyles, "h-11")}
                />
              </Field>

              <Field
                label={dict.settings.website}
                htmlFor="source-site"
                hint={dict.settings.optional}
                error={state.fieldErrors?.siteUrl}
              >
                <div className="relative">
                  <Link2 className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
                  <input
                    id="source-site"
                    name="siteUrl"
                    type="url"
                    placeholder="https://example.com"
                    className={cn(inputStyles, "h-11 ps-10")}
                  />
                </div>
              </Field>
            </div>

            <Field
              label={dict.settings.feedUrl}
              htmlFor="source-feed"
              error={state.fieldErrors?.feedUrl}
            >
              <div className="relative">
                <Rss className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
                <input
                  id="source-feed"
                  name="feedUrl"
                  type="url"
                  required
                  placeholder="https://example.com/rss.xml"
                  className={cn(inputStyles, "h-11 ps-10")}
                />
              </div>
            </Field>

            <Field label={dict.settings.desk} error={state.fieldErrors?.category}>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((item) => {
                  const Icon = item.icon;
                  const active = category === item.slug;
                  return (
                    <label
                      key={item.slug}
                      className={cn(
                        "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition",
                        active
                          ? "border-brand/30 bg-brand-soft text-brand"
                          : "border-line bg-elevated/60 text-muted hover:border-line-strong hover:text-ink",
                      )}
                    >
                      <input
                        type="radio"
                        name="category"
                        value={item.slug}
                        checked={active}
                        onChange={() => setCategory(item.slug)}
                        className="sr-only"
                      />
                      <Icon className="size-3.5" />
                      {categoryName(locale, item.slug)}
                    </label>
                  );
                })}
              </div>
            </Field>

            <div className="flex items-center justify-end gap-2 pt-1">
              <Button
                variant="secondary"
                type="button"
                onClick={() => setShowForm(false)}
                disabled={formPending}
              >
                {dict.settings.cancel}
              </Button>
              <Button type="submit" disabled={formPending}>
                {formPending ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}
                {formPending ? dict.settings.adding : dict.settings.add}
              </Button>
            </div>
          </form>
        </section>
      ) : null}

      {sources.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line-strong bg-surface/60 px-5 py-12 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-brand-soft text-brand">
            <Rss className="size-5" />
          </span>
          <p className="mt-3 font-serif text-lg font-semibold text-ink">{dict.settings.noFeeds}</p>
          <p className="mx-auto mt-1 max-w-sm text-[11px] leading-relaxed text-muted">
            {dict.settings.noFeedsBody}
          </p>
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {sources.map((source) => {
            const meta = getCategory(source.category);
            const Icon = meta.icon;
            const busy = busyId === source.id;

            return (
              <article
                key={source.id}
                className={cn(
                  "relative overflow-hidden rounded-2xl border bg-surface p-4 shadow-card transition",
                  source.enabled ? "border-line" : "border-line/60 opacity-75",
                )}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={cn(
                      "grid size-10 shrink-0 place-items-center rounded-full bg-gradient-to-br text-[11px] font-bold text-white shadow-sm",
                      meta.gradient,
                    )}
                    aria-hidden
                  >
                    {initials(source.name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h4 className="truncate text-[13px] font-semibold text-ink">{source.name}</h4>
                        <a
                          href={source.siteUrl ?? source.feedUrl}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="mt-0.5 inline-flex max-w-full items-center gap-1 text-[10px] text-muted transition hover:text-brand"
                        >
                          <span className="truncate">
                            {safeHostname(source.siteUrl ?? source.feedUrl) ?? source.feedUrl}
                          </span>
                          <ExternalLink className="size-2.5 shrink-0" />
                        </a>
                      </div>
                      <span
                        className={cn(
                          "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-semibold",
                          meta.badge,
                        )}
                      >
                        <Icon className="size-2.5" />
                        {categoryShortName(locale, source.category)}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-muted">
                      <span className="inline-flex items-center gap-1">
                        <Rss className="size-3" />
                        {storyCount(source.articleCount)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <RefreshCw className="size-3" />
                        {source.lastSyncedAt ? (
                          <TimeAgo date={source.lastSyncedAt} />
                        ) : (
                          dict.settings.neverSynced
                        )}
                      </span>
                      {source.latestArticleAt ? (
                        <span className="inline-flex items-center gap-1">
                          {dict.settings.latest} <TimeAgo date={source.latestArticleAt} />
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>

                {source.lastError ? (
                  <div className="mt-3 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-2 text-[10px] leading-relaxed text-rose-700 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-300">
                    <AlertTriangle className="mt-0.5 size-3 shrink-0" />
                    <span className="line-clamp-2">{source.lastError}</span>
                  </div>
                ) : null}

                <div className="mt-3 flex items-center justify-between gap-2 border-t border-line/70 pt-3">
                  <button
                    type="button"
                    onClick={() => toggleSource(source)}
                    disabled={busy}
                    aria-pressed={source.enabled}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[10px] font-semibold transition disabled:opacity-60",
                      source.enabled
                        ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-300 dark:hover:bg-emerald-500/15"
                        : "bg-elevated text-muted hover:bg-line/60 hover:text-ink",
                    )}
                  >
                    <Power className="size-3" />
                    {source.enabled ? dict.settings.active : dict.settings.paused}
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => refreshOne(source)}
                      disabled={busy || !source.enabled}
                      title={dict.settings.refreshSource}
                      aria-label={formatMessage(dict.settings.refreshOneAria, { name: source.name })}
                      className="grid size-8 place-items-center rounded-lg text-muted transition hover:bg-elevated hover:text-ink disabled:opacity-50"
                    >
                      {busy ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <RefreshCw className="size-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeSource(source)}
                      disabled={busy}
                      title={dict.settings.removeSource}
                      aria-label={formatMessage(dict.settings.removeOneAria, { name: source.name })}
                      className="grid size-8 place-items-center rounded-lg text-muted transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50 dark:hover:bg-rose-500/10 dark:hover:text-rose-300"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <details className="group rounded-2xl border border-line bg-surface/70 p-4">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-[11px] font-semibold text-ink-soft">
          <span className="inline-flex items-center gap-1.5">
            <Check className="size-3.5 text-emerald-500" />
            {dict.settings.tips}
          </span>
          <ChevronDown className="size-3.5 text-muted transition group-open:rotate-180" />
        </summary>
        <ul className="mt-3 space-y-1.5 text-[10.5px] leading-relaxed text-muted">
          <li>• {dict.settings.tip1}</li>
          <li>• {dict.settings.tip2}</li>
          <li>• {dict.settings.tip3}</li>
          <li>• {dict.settings.tip4}</li>
        </ul>
      </details>
    </div>
  );
}
