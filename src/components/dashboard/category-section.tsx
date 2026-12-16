import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { FeedArticle } from "@/lib/db/queries";
import { getCategory, type CategorySlug } from "@/lib/categories";
import {
  categoryName,
  categoryTagline,
  formatMessage,
  getDictionary,
  LOCALE_META,
  type Locale,
} from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { ArticleCard } from "@/components/news/article-card";

export function CategorySection({
  category,
  articles,
  total,
  locale,
}: {
  category: CategorySlug;
  articles: FeedArticle[];
  total: number;
  locale: Locale;
}) {
  const meta = getCategory(category);
  const Icon = meta.icon;
  const dict = getDictionary(locale);
  const name = categoryName(locale, category);
  const tagline = categoryTagline(locale, category);
  const countLabel = total === 1 ? dict.common.story : dict.common.stories;
  const totalLabel = total.toLocaleString(LOCALE_META[locale].intl);

  return (
    <section id={category} className="scroll-mt-28" aria-labelledby={`desk-${category}`}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className={cn(
              "grid size-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-white shadow-sm",
              meta.gradient,
            )}
          >
            <Icon className="size-5" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id={`desk-${category}`}
                className="font-serif text-[22px] font-semibold tracking-tight text-ink"
              >
                {name}
              </h2>
              <span className="rounded-full border border-line bg-surface px-2 py-0.5 text-[10px] font-semibold text-muted shadow-sm">
                {totalLabel} {countLabel}
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-muted">{tagline}</p>
          </div>
        </div>

        <Link
          href={`/news?category=${category}`}
          className="group inline-flex items-center gap-1.5 text-[11px] font-semibold text-brand transition hover:text-brand-strong"
        >
          {dict.common.viewAll}
          <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
        </Link>
      </div>

      {articles.length > 0 ? (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {articles.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      ) : (
        <div className="mt-4 flex items-center justify-between gap-4 rounded-2xl border border-dashed border-line-strong bg-surface/60 px-5 py-6">
          <div>
            <p className="text-[15px] font-medium text-ink-soft">
              {formatMessage(dict.common.noStoriesIn, { name })}
            </p>
            <p className="mt-0.5 text-[13px] text-muted">{dict.common.addSourceDesk}</p>
          </div>
          <Link
            href="/settings"
            className="shrink-0 rounded-xl border border-line bg-surface px-3 py-2 text-[11px] font-semibold text-ink-soft shadow-sm transition hover:border-line-strong hover:text-ink"
          >
            {dict.common.addSource}
          </Link>
        </div>
      )}
    </section>
  );
}
