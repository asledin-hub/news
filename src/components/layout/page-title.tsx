"use client";

import { usePathname } from "next/navigation";
import { useLocale } from "@/components/locale-provider";
import { pageMeta } from "./nav";

export function PageTitle() {
  const pathname = usePathname();
  const { locale } = useLocale();
  const meta = pageMeta(locale, pathname);

  return (
    <div className="min-w-0">
      <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-brand">{meta.eyebrow}</p>
      <p className="truncate text-[17px] font-semibold tracking-tight text-ink sm:text-lg">
        {meta.title}
      </p>
    </div>
  );
}
