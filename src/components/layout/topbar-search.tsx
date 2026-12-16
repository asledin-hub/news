"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { useLocale } from "@/components/locale-provider";

export function TopbarSearch() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const { dict } = useLocale();

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = query.trim();
    router.push(value ? `/news?q=${encodeURIComponent(value)}` : "/news");
  }

  return (
    <form onSubmit={onSubmit} className="relative hidden md:block" role="search">
      <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
      <input
        ref={inputRef}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        type="search"
        placeholder={dict.topbar.searchPlaceholder}
        aria-label={dict.topbar.searchAria}
        className="h-10 w-44 rounded-xl border border-line bg-surface ps-9 pe-14 text-sm text-ink shadow-sm outline-none transition placeholder:text-muted/70 focus:border-brand/40 focus:ring-4 focus:ring-brand/10 xl:w-64"
      />
      <kbd className="pointer-events-none absolute end-2.5 top-1/2 hidden -translate-y-1/2 items-center rounded-md border border-line bg-elevated px-1.5 py-0.5 text-[9px] font-semibold text-muted xl:inline-flex">
        ⌘K
      </kbd>
    </form>
  );
}
