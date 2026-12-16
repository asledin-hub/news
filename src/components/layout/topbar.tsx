"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import { useLocale } from "@/components/locale-provider";
import { DateClock } from "./date-clock";
import { LanguageSwitch } from "./language-switch";
import { MobileNav } from "./mobile-nav";
import { PageTitle } from "./page-title";
import { ThemeToggle } from "./theme-toggle";
import { TopbarSearch } from "./topbar-search";
import { UserMenu } from "./user-menu";

type TopbarUser = {
  id: string;
  name?: string | null;
  email?: string | null;
};

export function Topbar({
  user,
  savedCount,
}: {
  user: TopbarUser;
  savedCount: number;
}) {
  const { dict } = useLocale();

  return (
    <header className="sticky top-0 z-30 border-b border-line/80 bg-canvas/80 backdrop-blur-xl">
      <div className="flex h-[74px] items-center gap-2.5 px-4 sm:gap-3 sm:px-6 lg:px-8">
        <MobileNav user={user} savedCount={savedCount} />

        <PageTitle />

        <div className="ms-auto flex items-center gap-1.5 sm:gap-2">
          <TopbarSearch />
          <Link
            href="/news"
            aria-label={dict.topbar.searchAria}
            className="grid size-10 place-items-center rounded-xl border border-line bg-surface text-muted shadow-sm transition hover:text-ink md:hidden"
          >
            <svg viewBox="0 0 24 24" fill="none" className="size-[18px]" aria-hidden>
              <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
              <path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </Link>
          <DateClock />
          <div aria-hidden className="mx-0.5 hidden h-7 w-px bg-line sm:block" />
          <LanguageSwitch />
          <ThemeToggle />
          <Link
            href="/settings"
            className={buttonStyles({ variant: "secondary", size: "md", className: "hidden sm:inline-flex" })}
            title={dict.topbar.addSourceTitle}
          >
            <Plus className="size-4" />
            <span className="hidden xl:inline">{dict.topbar.addSource}</span>
          </Link>
          <UserMenu user={user} />
        </div>
      </div>
    </header>
  );
}
