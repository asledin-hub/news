"use client";

import { Rss, Settings2, Shield, User } from "lucide-react";
import { useDemo } from "@/lib/demo-store";
import { useLocale } from "@/components/locale-provider";
import { ProfileForm } from "@/components/settings/profile-form";
import { SourceManager } from "@/components/settings/source-manager";

export default function SettingsPage() {
  const { user, sources } = useDemo();
  const { dict } = useLocale();
  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-muted shadow-sm"><Settings2 className="size-3" />{dict.settings.kicker}</div>
          <h1 className="mt-3 font-serif text-[clamp(1.8rem,2.6vw,2.3rem)] font-semibold leading-tight tracking-[-0.02em] text-ink">{dict.settings.heading}</h1>
          <p className="mt-1 text-[15px] text-muted">{dict.settings.sub}</p>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2 shadow-sm">
          <span className="grid size-8 place-items-center rounded-lg bg-brand-soft text-brand"><Rss className="size-4" /></span>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">{dict.settings.sources}</p>
            <p className="text-sm font-semibold text-ink">{sources.filter((s)=>s.enabled).length}/{sources.length} {dict.settings.active.toLowerCase()}</p>
          </div>
        </div>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        <InfoCard icon={<User className="size-4" />} title={dict.settings.profile} body={dict.settings.profileSub} tone="bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-300" />
        <InfoCard icon={<Rss className="size-4" />} title={dict.settings.feedSources} body={dict.settings.connectFeedSub} tone="bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300" />
        <InfoCard icon={<Shield className="size-4" />} title={dict.settings.password} body={dict.settings.passwordSub} tone="bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300" />
      </div>

      <ProfileForm user={user} />
      <SourceManager sources={sources as any} />

      <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-[11px] leading-relaxed text-amber-900 dark:border-amber-400/20 dark:bg-amber-500/10 dark:text-amber-200">
        Demo mode: your name and sources are saved only in this browser (localStorage). No account or server database is used.
      </div>
    </div>
  );
}

function InfoCard({ icon, title, body, tone }: { icon: React.ReactNode; title: string; body: string; tone: string }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-4 shadow-card">
      <span className={`grid size-9 place-items-center rounded-xl ${tone}`}>{icon}</span>
      <p className="mt-3 text-[13px] font-semibold text-ink">{title}</p>
      <p className="mt-0.5 text-[10.5px] leading-relaxed text-muted">{body}</p>
    </div>
  );
}