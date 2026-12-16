"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { Bookmark, ChevronDown, LogOut, Settings } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { useLocale } from "@/components/locale-provider";

export function UserMenu({
  user,
}: {
  user: { name?: string | null; email?: string | null };
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const { dict } = useLocale();

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: MouseEvent | TouchEvent) {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const name = user.name ?? dict.topbar.editor;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={dict.topbar.profileMenu}
        className="flex items-center gap-2 rounded-xl border border-transparent p-0.5 transition hover:border-line hover:bg-surface sm:gap-2.5 sm:pe-2"
      >
        <Avatar name={name} size="md" className="size-9" />
        <span className="hidden min-w-0 text-start sm:block">
          <span className="block max-w-[120px] truncate text-xs font-semibold text-ink">{name}</span>
          <span className="block text-[10px] text-muted">{dict.topbar.editor}</span>
        </span>
        <ChevronDown
          className={`hidden size-3.5 text-muted transition-transform duration-200 sm:block ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute end-0 top-full z-50 mt-2 w-64 origin-top-right animate-fade-in overflow-hidden rounded-2xl border border-line bg-surface p-1.5 shadow-pop rtl:origin-top-left"
        >
          <div className="flex items-center gap-3 rounded-xl bg-elevated/80 p-3">
            <Avatar name={name} size="md" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-ink">{name}</p>
              <p className="truncate text-[11px] text-muted">{user.email}</p>
            </div>
          </div>

          <div className="my-1.5 h-px bg-line" />

          <Link
            href="/settings"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-ink-soft transition hover:bg-elevated hover:text-ink"
          >
            <Settings className="size-4 text-muted" />
            {dict.topbar.accountSettings}
          </Link>
          <Link
            href="/selected"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-ink-soft transition hover:bg-elevated hover:text-ink"
          >
            <Bookmark className="size-4 text-muted" />
            {dict.nav.selected}
          </Link>
          <button
            type="button"
            role="menuitem"
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
          >
            <LogOut className="size-4" />
            {dict.topbar.signOut}
          </button>
        </div>
      ) : null}
    </div>
  );
}
