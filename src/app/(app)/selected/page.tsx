"use client";

import { Bookmark } from "lucide-react";
import { useDemo } from "@/lib/demo-store";
import { useLocale } from "@/components/locale-provider";
import { ArticleCard } from "@/components/news/article-card";
import { EmptyState } from "@/components/ui/empty-state";
import { formatMessage } from "@/lib/i18n";

export default function SelectedPage() {
  const { articles } = useDemo();
  const { dict, intl } = useLocale();
  const saved = articles.filter((a) => a.saved).sort((a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt));
  const storyWord = saved.length === 1 ? dict.common.story : dict.common.stories;

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-amber-700 dark:border-amber-400/20 dark:bg-amber-500/10 dark:text-amber-300">
            <Bookmark className="size-3" />{dict.selected.readingList}
          </div>
          <h1 className="mt-3 font-serif text-[clamp(1.8rem,2.6vw,2.3rem)] font-semibold leading-tight tracking-[-0.02em] text-ink">{dict.selected.heading}</h1>
          <p className="mt-1 text-[15px] text-muted">{saved.length === 0 ? dict.selected.emptySub : formatMessage(dict.selected.sub, { count: saved.length.toLocaleString(intl), stories: storyWord })}</p>
        </div>
        {saved.length > 0 ? <div className="rounded-xl border border-line bg-surface px-3 py-2 text-[10px] font-semibold text-muted shadow-sm">{dict.selected.browse}</div> : null}
      </header>

      {saved.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">{saved.map((article) => <ArticleCard key={article.id} article={article} />)}</div>
      ) : (
        <EmptyState icon={Bookmark} title={dict.selected.emptyTitle} description={dict.selected.emptyBody} actionHref="/news" actionLabel={dict.selected.findSomething} />
      )}
    </div>
  );
}
