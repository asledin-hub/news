"use client";

import { Moon, Sun } from "lucide-react";
import { useLocale } from "@/components/locale-provider";

export function ThemeToggle() {
  const { dict } = useLocale();

  function toggleTheme() {
    const root = document.documentElement;
    const isDark = root.classList.toggle("dark");
    try {
      localStorage.setItem("newsroom-theme", isDark ? "dark" : "light");
    } catch {
      // Storage may be unavailable in private modes; the toggle still works.
    }
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={dict.topbar.toggleTheme}
      title={dict.topbar.toggleTheme}
      className="grid size-10 place-items-center rounded-xl border border-line bg-surface text-muted shadow-sm transition hover:border-line-strong hover:text-ink"
    >
      <Moon className="size-[18px] dark:hidden" />
      <Sun className="hidden size-[18px] dark:block" />
    </button>
  );
}
