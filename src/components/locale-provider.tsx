"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { DEFAULT_LOCALE, getDictionary, isLocale, LOCALE_META, type Locale } from "@/lib/i18n";

type LocaleContextValue = {
  locale: Locale;
  dict: ReturnType<typeof getDictionary>;
  meta: (typeof LOCALE_META)[Locale];
  intl: string;
  dir: "ltr" | "rtl";
  setLocale: (locale: Locale) => void;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);
const KEY = "newsroom-locale";

export function LocaleProvider({
  locale: initialLocale,
  children,
}: {
  locale: Locale;
  children: React.ReactNode;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  useEffect(() => {
    try {
      const v = localStorage.getItem(KEY);
      if (isLocale(v)) setLocaleState(v);
    } catch {}
  }, []);

  useEffect(() => {
    const meta = LOCALE_META[locale];
    document.documentElement.lang = locale;
    document.documentElement.dir = meta.dir;
    try { localStorage.setItem(KEY, locale); } catch {}
  }, [locale]);

  const value = useMemo<LocaleContextValue>(() => {
    const meta = LOCALE_META[locale];
    return {
      locale,
      dict: getDictionary(locale),
      meta,
      intl: meta.intl,
      dir: meta.dir,
      setLocale: (next) => setLocaleState(next),
    };
  }, [locale]);

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("useLocale must be used within LocaleProvider");
  return ctx;
}
