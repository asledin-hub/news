import { Newspaper, Sparkles } from "lucide-react";
import { CATEGORIES } from "@/lib/categories";
import { categoryName, getDictionary } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { LanguageSwitch } from "@/components/layout/language-switch";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  const dict = getDictionary(locale);

  return (
    <div className="min-h-screen bg-[#070b13] lg:grid lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(80%_60%_at_20%_0%,rgba(79,70,229,0.4),transparent_60%),radial-gradient(60%_50%_at_80%_100%,rgba(217,70,239,0.22),transparent_60%)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.18] [background-image:linear-gradient(to_right,rgba(148,163,184,0.16)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.16)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]"
        />

        <div className="relative flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-950/50 ring-1 ring-white/20">
            <Newspaper className="size-5 text-white" />
          </span>
          <div>
            <p className="text-[15px] font-semibold tracking-tight text-white">{dict.brand}</p>
            <p className="text-[9px] font-semibold uppercase tracking-[0.24em] text-indigo-200/50">
              {dict.brandTagline}
            </p>
          </div>
        </div>

        <div className="relative max-w-xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-indigo-200/80">
            <Sparkles className="size-3.5" />
            {dict.auth.heroKicker}
          </div>
          <h1 className="mt-6 font-serif text-[clamp(2.6rem,4.2vw,4.2rem)] font-medium leading-[1.04] tracking-[-0.02em] text-white text-balance">
            {dict.auth.heroTitle1}
            <br />
            <span className="italic text-indigo-200/90">{dict.auth.heroTitle2}</span>
          </h1>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-slate-400">{dict.auth.heroBody}</p>

          <div className="mt-9 flex flex-wrap gap-2">
            {CATEGORIES.map((category) => {
              const Icon = category.icon;
              return (
                <span
                  key={category.slug}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px] font-medium text-slate-300"
                >
                  <Icon className="size-3.5 text-indigo-300/80" />
                  {categoryName(locale, category.slug)}
                </span>
              );
            })}
          </div>
        </div>

        <div className="relative grid grid-cols-3 gap-4 border-t border-white/10 pt-7">
          {[
            { value: "5", label: dict.auth.statDesks },
            { value: "RSS", label: dict.auth.statRss },
            { value: "1", label: dict.auth.statList },
          ].map((stat) => (
            <div key={stat.label}>
              <p className="font-serif text-2xl text-white">{stat.value}</p>
              <p className="mt-0.5 text-[10px] uppercase tracking-[0.16em] text-slate-500">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </aside>

      <main className="relative flex min-h-screen items-center justify-center bg-canvas px-4 py-10 sm:px-8 lg:rounded-s-[2.5rem] lg:px-12">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-white/40 to-transparent dark:from-white/[0.02]"
        />
        <div className="absolute end-4 top-4 z-10">
          <LanguageSwitch />
        </div>
        <div className="relative w-full max-w-[420px]">{children}</div>
      </main>
    </div>
  );
}
