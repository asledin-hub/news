import type { Metadata } from "next";
import { Rss, Settings2, ShieldCheck, UserRound } from "lucide-react";
import { requireUser } from "@/lib/auth/guards";
import { getSourcesWithStats, getUserProfile } from "@/lib/db/queries";
import { getCategory } from "@/lib/categories";
import { categoryName, getDictionary } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { cn } from "@/lib/utils";
import { ProfileForm } from "@/components/settings/profile-form";
import { SourceManager } from "@/components/settings/source-manager";

export async function generateMetadata(): Promise<Metadata> {
  const dict = getDictionary(await getLocale());
  return { title: dict.page.settings.title };
}

export default async function SettingsPage() {
  const sessionUser = await requireUser();
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const [sources, profile] = await Promise.all([
    getSourcesWithStats(),
    getUserProfile(sessionUser.id),
  ]);
  const user = profile ?? sessionUser;
  const enabledSources = sources.filter((source) => source.enabled).length;

  const categoryCounts = sources.reduce<Record<string, number>>((acc, source) => {
    acc[source.category] = (acc[source.category] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-7">
      <header>
        <div className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-muted shadow-sm">
          <Settings2 className="size-3" />
          {dict.settings.kicker}
        </div>
        <h1 className="mt-3 font-serif text-[clamp(1.8rem,2.6vw,2.3rem)] font-semibold leading-tight tracking-[-0.02em] text-ink">
          {dict.settings.heading}
        </h1>
        <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted">{dict.settings.sub}</p>
      </header>

      <section aria-label={dict.settings.account} className="grid gap-3 sm:grid-cols-3">
        <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-4 shadow-card">
          <span className="grid size-10 place-items-center rounded-xl bg-brand-soft text-brand ring-1 ring-brand/10">
            <UserRound className="size-4" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-[13px] font-semibold text-ink">
              {user.name ?? dict.topbar.editor}
            </p>
            <p className="truncate text-[10.5px] text-muted">{user.email}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-4 shadow-card">
          <span className="grid size-10 place-items-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/15">
            <Rss className="size-4" />
          </span>
          <div>
            <p className="text-[13px] font-semibold text-ink">
              {sources.length} {sources.length === 1 ? dict.settings.sourceSingular : dict.settings.sourcePlural}
            </p>
            <p className="text-[10.5px] text-muted">
              {enabledSources} {dict.settings.activeNow}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-4 shadow-card">
          <span className="grid size-10 place-items-center rounded-xl bg-violet-50 text-violet-600 ring-1 ring-violet-100 dark:bg-violet-500/10 dark:text-violet-300 dark:ring-violet-400/15">
            <ShieldCheck className="size-4" />
          </span>
          <div>
            <p className="text-[13px] font-semibold text-ink">{dict.settings.private}</p>
            <p className="text-[10.5px] text-muted">{dict.settings.privateSub}</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="account-heading" className="space-y-3">
        <div className="flex items-baseline justify-between">
          <h2
            id="account-heading"
            className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted"
          >
            {dict.settings.account}
          </h2>
          <span className="text-[10px] text-muted">{dict.settings.accountHint}</span>
        </div>
        <ProfileForm user={user} />
      </section>

      <section aria-labelledby="sources-heading" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="sources-heading"
            className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted"
          >
            {dict.settings.sources}
          </h2>
          <div className="flex flex-wrap items-center gap-1.5">
            {Object.entries(categoryCounts).map(([slug, count]) => {
              const meta = getCategory(slug);
              const Icon = meta.icon;
              return (
                <span
                  key={slug}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-semibold",
                    meta.badge,
                  )}
                >
                  <Icon className="size-2.5" />
                  {categoryName(locale, slug)} {count}
                </span>
              );
            })}
          </div>
        </div>
        <SourceManager sources={sources} />
      </section>
    </div>
  );
}
