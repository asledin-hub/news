"use client";

import { createContext, useContext } from "react";
import { DEFAULT_LOCALE, getDictionary, LOCALE_META, type Locale } from "@/lib/i18n";

type LocaleContextValue = {
  locale: Locale;
  dir: "ltr" | "rtl";
  intl: string;
  dict: ReturnType<typeof getDictionary>;
  meta: typeof LOCALE_META;
};

const LocaleContext = createContext<LocaleContextValue>({
  locale: DEFAULT_LOCALE,
  dir: "ltr",
  intl: "en-US",
  dict: getDictionary(DEFAULT_LOCALE),
  meta: LOCALE_META,
});

export function LocaleProvider({
  locale,
  children,
}: {
  locale: Locale;
  children: React.ReactNode;
}) {
  const meta = LOCALE_META[locale];
  return (
    <LocaleContext.Provider
      value={{
        locale,
        dir: meta.dir,
        intl: meta.intl,
        dict: getDictionary(locale),
        meta: LOCALE_META,
      }}
    >
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  return useContext(LocaleContext);
}
