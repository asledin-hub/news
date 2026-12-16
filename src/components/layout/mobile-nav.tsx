"use client";

import { useEffect, useState } from "react";
import { Menu, X, Bookmark, LogOut, Settings } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/ui/avatar";
import { useLocale } from "@/components/locale-provider";
import { isNavActive, NAV_ITEMS, navLabel } from "./nav";

export function MobileNav({
  user,
  savedCount,
}: {
  user: { name?: string | null; email?: string | null };
  savedCount: number;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { locale, dict } = useLocale();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = original;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={dict.nav.openNav}
        aria-expanded={open}
        className="grid size-10 place-items-center rounded-xl border border-line bg-surface text-ink-soft shadow-sm transition hover:bg-elevated lg:hidden"
      >
        <Menu className="size-5" />
      </button>

      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label={dict.nav.closeNav}
            onClick={() => setOpen(false)}
            className="absolute inset-0 animate-fade-in bg-slate-950/60 backdrop-blur-sm"
          />
          <div className="absolute inset-y-0 start-0 flex h-full w-[290px] max-w-[85vw] animate-drawer-in flex-col bg-[#0b1220] text-slate-300 shadow-2xl">
            <div className="flex h-[74px] items-center justify-between border-b border-white/[0.06] px-5">
              <Link href="/dashboard" className="flex items-center gap-2.5">
                <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white">
                  <Bookmark className="size-4" />
                </span>
                <span className="text-sm font-semibold text-white">{dict.brand}</span>
              </Link>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={dict.nav.closeNav}
                className="grid size-9 place-items-center rounded-xl text-slate-400 transition hover:bg-white/5 hover:text-white"
              >
                <X className="size-5" />
              </button>
            </div>

            <nav
              className="flex-1 overflow-y-auto px-3 py-5"
              aria-label={dict.nav.mobileNavigation}
            >
              <p className="mb-2 px-3 text-[9px] font-semibold uppercase tracking-[0.22em] text-slate-600">
                {dict.nav.workspace}
              </p>
              <ul className="space-y-1">
                {NAV_ITEMS.map((item) => {
                  const active = isNavActive(pathname, item.href);
                  const Icon = item.icon;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex h-11 items-center gap-3 rounded-xl px-3 text-[13px] font-medium transition",
                          active
                            ? "bg-white/[0.09] text-white"
                            : "text-slate-400 hover:bg-white/[0.05] hover:text-slate-100",
                        )}
                      >
                        <Icon className={cn("size-[18px]", active && "text-indigo-300")} />
                        {navLabel(locale, item.key)}
                        {item.href === "/selected" && savedCount > 0 ? (
                          <span className="ms-auto rounded-full bg-indigo-500/20 px-2 py-0.5 text-[10px] font-semibold text-indigo-200">
                            {savedCount}
                          </span>
                        ) : null}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="border-t border-white/[0.06] p-4">
              <div className="mb-3 flex items-center gap-3 rounded-xl bg-white/[0.04] p-3">
                <Avatar name={user.name ?? dict.topbar.editor} size="sm" />
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-white">
                    {user.name ?? dict.topbar.editor}
                  </p>
                  <p className="truncate text-[10px] text-slate-500">{user.email}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Link
                  href="/settings"
                  className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-white/[0.06] text-[11px] font-medium text-slate-300 transition hover:bg-white/10"
                >
                  <Settings className="size-3.5" />
                  {dict.nav.settings}
                </Link>
                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: "/login" })}
                  className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-white/[0.06] text-[11px] font-medium text-rose-300 transition hover:bg-rose-500/10"
                >
                  <LogOut className="size-3.5" />
                  {dict.topbar.signOut}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
