"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bookmark, Newspaper, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLocale } from "@/components/locale-provider";
import { formatMessage } from "@/lib/i18n";
import { isNavActive, NAV_ITEMS, navLabel } from "./nav";

export function Sidebar({ savedCount }: { savedCount: number }) {
  const pathname = usePathname();
  const { locale, dict } = useLocale();
  const savedLabel = formatMessage(
    savedCount === 1 ? dict.nav.savedStory : dict.nav.savedStories,
    { count: savedCount },
  );

  return (
    <aside className="group fixed inset-y-0 start-0 z-40 hidden w-[76px] flex-col overflow-hidden border-e border-white/[0.06] bg-[#0b1220] text-slate-400 shadow-[8px_0_40px_-24px_rgba(2,6,23,0.8)] transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:w-[268px] lg:flex rtl:shadow-[-8px_0_40px_-24px_rgba(2,6,23,0.8)]">
      <Link
        href="/dashboard"
        className="flex h-[74px] shrink-0 items-center gap-3 border-b border-white/[0.06] px-[18px]"
        aria-label={dict.nav.dashboardAria}
      >
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-950/50 ring-1 ring-white/15">
          <Newspaper className="size-[19px] text-white" />
        </span>
        <span className="min-w-0 translate-x-1 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 rtl:-translate-x-1 rtl:group-hover:translate-x-0">
          <span className="block whitespace-nowrap text-[15px] font-semibold tracking-tight text-white">
            {dict.brand}
          </span>
          <span className="block whitespace-nowrap text-[9px] font-semibold uppercase tracking-[0.22em] text-slate-500">
            {dict.brandTagline}
          </span>
        </span>
      </Link>

      <nav className="flex-1 px-3 py-5" aria-label={dict.nav.mainNavigation}>
        <p className="mb-2.5 whitespace-nowrap px-3 text-[9px] font-semibold uppercase tracking-[0.22em] text-slate-600 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          {dict.nav.workspace}
        </p>
        <ul className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = isNavActive(pathname, item.href);
            const Icon = item.icon;
            const isSaved = item.href === "/selected";
            const label = navLabel(locale, item.key);

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  title={label}
                  className={cn(
                    "relative flex h-11 items-center gap-3 rounded-xl px-3 transition-colors duration-200",
                    active
                      ? "bg-white/[0.09] text-white shadow-inner shadow-white/5"
                      : "text-slate-400 hover:bg-white/[0.05] hover:text-slate-100",
                  )}
                >
                  {active ? (
                    <span
                      aria-hidden
                      className="absolute start-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-e-full bg-indigo-400"
                    />
                  ) : null}
                  <Icon
                    className={cn(
                      "size-[19px] shrink-0 transition-colors",
                      active ? "text-indigo-300" : "text-slate-500 group-hover:text-inherit",
                    )}
                  />
                  <span className="whitespace-nowrap text-[13px] font-medium opacity-0 transition-all duration-300 group-hover:opacity-100">
                    {label}
                  </span>
                  {isSaved && savedCount > 0 ? (
                    <>
                      <span className="ms-auto hidden rounded-full bg-indigo-500/20 px-2 py-0.5 text-[10px] font-semibold text-indigo-200 group-hover:inline-block">
                        {savedCount}
                      </span>
                      <span
                        aria-hidden
                        className="absolute end-2 top-2 size-1.5 rounded-full bg-indigo-400 group-hover:hidden"
                      />
                    </>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="shrink-0 p-3">
        <Link
          href="/selected"
          className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-gradient-to-br from-white/[0.06] to-white/[0.02] p-3 transition hover:border-white/15 hover:from-white/[0.09]"
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-amber-400/10 text-amber-300 ring-1 ring-amber-300/20">
            <Bookmark className="size-4" />
          </span>
          <span className="min-w-0 opacity-0 transition-all duration-300 group-hover:opacity-100">
            <span className="block whitespace-nowrap text-xs font-semibold text-slate-200">
              {savedLabel}
            </span>
            <span className="block whitespace-nowrap text-[10px] text-slate-500">
              {dict.nav.openReadingList}
            </span>
          </span>
        </Link>
        <div className="mt-3 flex items-center gap-2.5 px-3 py-1">
          <Sparkles className="size-3.5 shrink-0 text-indigo-400/70" />
          <span className="whitespace-nowrap text-[10px] text-slate-600 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            {dict.nav.hoverExpand}
          </span>
        </div>
      </div>
    </aside>
  );
}
