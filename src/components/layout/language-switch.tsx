"use client";

import { Globe } from "lucide-react";
import { useLocale } from "@/components/locale-provider";
import { LOCALES, LOCALE_META, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function LanguageSwitch({ className }: { className?: string }) {
  const { locale, dict, setLocale } = useLocale();

  return (
    <label
      className={cn(
        "inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface px-2.5 text-muted shadow-sm transition hover:border-line-strong",
        className,
      )}
      title={dict.language}
    >
      <Globe className="size-3.5 shrink-0" />
      <span className="sr-only">{dict.language}</span>
      <select
        value={locale}
        onChange={(e) => setLocale(e.target.value as Locale)}
        className="h-9 bg-transparent pe-1 text-[11px] font-semibold text-ink-soft outline-none"
        aria-label={dict.language}
      >
        {LOCALES.map((l) => (
          <option key={l} value={l}>
            {LOCALE_META[l].nativeLabel}
          </option>
        ))}
      </select>
    </label>
  );
}