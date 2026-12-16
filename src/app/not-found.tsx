import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { getDictionary } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";

export default async function NotFound() {
  const locale = await getLocale();
  const dict = getDictionary(locale);

  return (
    <div className="grid min-h-screen place-items-center bg-canvas px-4">
      <div className="w-full max-w-md rounded-3xl border border-line bg-surface p-8 text-center shadow-card">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand-soft text-brand ring-1 ring-brand/10">
          <Compass className="size-6" />
        </span>
        <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.2em] text-brand">
          {dict.common.notFoundKicker}
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-ink">
          {dict.common.notFoundTitle}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">{dict.common.notFoundBody}</p>
        <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
          <Link
            href="/dashboard"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-brand px-4 text-sm font-medium text-white shadow-sm transition hover:bg-brand-strong"
          >
            <ArrowLeft className="size-4 rtl:rotate-180" />
            {dict.common.backDashboard}
          </Link>
          <Link
            href="/news"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-line bg-surface px-4 text-sm font-medium text-ink-soft shadow-sm transition hover:border-line-strong hover:text-ink"
          >
            {dict.common.browseFeed}
          </Link>
        </div>
      </div>
    </div>
  );
}
