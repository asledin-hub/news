import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Bookmark, Newspaper } from "lucide-react";
import { requireUser } from "@/lib/auth/guards";
import { getFeedArticles } from "@/lib/db/queries";
import { formatMessage, getDictionary, LOCALE_META } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { localizeArticles } from "@/lib/translate";
import { ArticleCard } from "@/components/news/article-card";
import { EmptyState } from "@/components/ui/empty-state";

export async function generateMetadata(): Promise<Metadata> {
  const dict = getDictionary(await getLocale());
  return { title: dict.page.selected.title };
}

export default async function SelectedNewsPage() {
  const user = await requireUser();
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const intl = LOCALE_META[locale].intl;
  const feed = await getFeedArticles({
    userId: user.id,
    savedOnly: true,
    pageSize: 50,
  });
  const items = await localizeArticles(feed.items, locale);

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/70 bg-amber-50 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-amber-700 dark:border-amber-400/20 dark:bg-amber-500/10 dark:text-amber-300">
            <Bookmark className="size-3" />
            {dict.selected.readingList}
          </div>
          <h1 className="mt-3 font-serif text-[clamp(1.8rem,2.6vw,2.3rem)] font-semibold leading-tight tracking-[-0.02em] text-ink">
            {dict.selected.heading}
          </h1>
          <p className="mt-1 text-[15px] text-muted">
            {feed.total === 0
              ? dict.selected.emptySub
              : formatMessage(dict.selected.sub, {
                  count: feed.total.toLocaleString(intl),
                  stories: feed.total === 1 ? dict.common.story : dict.common.stories,
                })}
          </p>
        </div>
        <Link
          href="/news"
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-line bg-surface px-3 text-[11px] font-semibold text-ink-soft shadow-sm transition hover:border-line-strong hover:text-ink"
        >
          <Newspaper className="size-3.5" />
          {dict.selected.browse}
        </Link>
      </header>

      {items.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {items.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Bookmark}
          title={dict.selected.emptyTitle}
          description={dict.selected.emptyBody}
          actionHref="/news"
          actionLabel={dict.selected.findSomething}
          secondary={
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand transition hover:text-brand-strong"
            >
              {dict.selected.backDashboard}
              <ArrowRight className="size-3.5 rtl:rotate-180" />
            </Link>
          }
        />
      )}
    </div>
  );
}
