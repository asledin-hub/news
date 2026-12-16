"use client";

import { useEffect, useState } from "react";
import { formatDateTime, formatRelative } from "@/lib/utils";
import { useLocale } from "@/components/locale-provider";

export function TimeAgo({
  date,
  className,
}: {
  date: Date | string | number;
  className?: string;
}) {
  const { intl } = useLocale();
  const iso = typeof date === "string" ? date : new Date(date).toISOString();
  const [label, setLabel] = useState(() => formatRelative(new Date(iso), intl));

  useEffect(() => {
    function update() {
      setLabel(formatRelative(new Date(iso), intl));
    }
    update();
    const timer = window.setInterval(update, 60_000);
    return () => window.clearInterval(timer);
  }, [iso, intl]);

  return (
    <time dateTime={iso} title={formatDateTime(iso, intl)} className={className} suppressHydrationWarning>
      {label}
    </time>
  );
}

export function ExactTime({
  date,
  className,
}: {
  date: Date | string | number;
  className?: string;
}) {
  const { intl } = useLocale();
  const iso = typeof date === "string" ? date : new Date(date).toISOString();
  return (
    <time dateTime={iso} className={className} suppressHydrationWarning>
      {formatDateTime(iso, intl)}
    </time>
  );
}
