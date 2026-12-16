"use client";

import { useEffect, useState } from "react";
import { useLocale } from "@/components/locale-provider";

export function DateClock() {
  const { intl, dict } = useLocale();
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const date = now
    ? new Intl.DateTimeFormat(intl, {
        weekday: "short",
        month: "short",
        day: "numeric",
      }).format(now)
    : "—";

  const time = now
    ? new Intl.DateTimeFormat(intl, {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }).format(now)
    : "--:--:--";

  return (
    <div className="hidden items-center gap-3 md:flex" aria-label={dict.topbar.currentDateTime}>
      <div className="text-end">
        <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted">{date}</p>
        <p className="text-[13px] font-semibold tabular-nums text-ink-soft">{time}</p>
      </div>
      <span aria-hidden className="flex items-end gap-[2px]">
        <span className="h-2 w-[3px] rounded-full bg-brand/30" />
        <span className="h-3 w-[3px] rounded-full bg-brand/50" />
        <span className="h-4 w-[3px] rounded-full bg-brand/80" />
      </span>
    </div>
  );
}
