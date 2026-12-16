"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Globe } from "lucide-react";
import { useLocale } from "@/components/locale-provider";
import { setLocaleAction } from "@/actions/locale";
import { LOCALES, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function LanguageSwitch({ className }: { className?: string }) {
  const { locale, meta, dict } = useLocale();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function onChange(next: string) {
    const value = next as Locale;
    if (value === locale) return;
    startTransition(async () => {
      await setLocaleAction(value);
      router.refresh();
    });
  }

  return (
    <label
      className={cn(
        "inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface px-2.5 text-muted shadow-sm transition hover:border-line-strong",
        pending && "opacity-70",
        className,
      )}
      title={dict.language}
    >
      <Globe className="size-3.5 shrink-0" />
      <span className="sr-only">{dict.language}</span>
      <select
        value={locale}
        onChange={(e) => onChange(e.target.value)}
        disabled={pending}
        className="h-9 bg-transparent pe-1 text-[11px] font-semibold text-ink-soft outline-none"
        aria-label={dict.language}
      >
        {LOCALES.map((l) => (
          <option key={l} value={l}>
            {meta[l].nativeLabel}
          </option>
        ))}
      </select>
    </label>
  );
}
