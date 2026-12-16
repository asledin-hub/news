import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Clock3, ExternalLink } from "lucide-react";
import { requireUser } from "@/lib/auth/guards";
import { getArticleById } from "@/lib/db/queries";
import { getCategory } from "@/lib/categories";
import { categoryName, formatMessage, getDictionary } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { cn, initials, readingTime, safeHostname } from "@/lib/utils";
import { extractArticleContent, looksIncomplete } from "@/lib/article";
import { translateText } from "@/lib/translate";
import { ExactTime } from "@/components/news/time-ago";
import { SaveButton } from "@/components/news/save-button";

export async function generateMetadata(): Promise<Metadata> {
  const dict = getDictionary(await getLocale());
  return { title: dict.page.story.title };
}

export default async function StoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const article = await getArticleById(id, user.id);

  if (!article) notFound();

  const category = getCategory(article.category);
  const CategoryIcon = category.icon;
  const categoryLabel = categoryName(locale, article.category);

  let bodyText = (article.content || article.summary || "").trim();
  let fullContentLoaded = false;

  if (looksIncomplete(bodyText, article.summary)) {
    try {
      const extracted = await extractArticleContent(article.link);
      if (extracted && extracted.length > bodyText.length) {
        bodyText = extracted;
        fullContentLoaded = true;
      }
    } catch {
      // Fall back to the stored feed content.
    }
  } else {
    fullContentLoaded = true;
  }

  let displayTitle = article.title;
  let displayBody = bodyText;

  if (locale !== "en") {
    const [translatedTitle, translatedBody] = await Promise.all([
      translateText(article.title, locale),
      translateText(bodyText, locale),
    ]);
    displayTitle = translatedTitle;
    displayBody = translatedBody;
  }

  const paragraphs = displayBody
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  const sourceHost = safeHostname(article.link) ?? article.sourceName;
  const minutes = readingTime(displayBody);

  return (
    <article className="mx-auto max-w-3xl">
      <Link
        href="/news"
        className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-muted transition hover:text-ink"
      >
        <ArrowLeft className="size-3.5 rtl:rotate-180" />
        {dict.article.back}
      </Link>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold",
            category.badge,
          )}
        >
          <CategoryIcon className="size-3" />
          {categoryLabel}
        </span>
        <SaveButton articleId={article.id} initialSaved={article.saved} variant="button" />
      </div>

      <h1 className="mt-4 font-serif text-[clamp(2rem,4.4vw,3.2rem)] font-semibold leading-[1.08] tracking-[-0.025em] text-ink text-balance">
        {displayTitle}
      </h1>

      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-muted">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "grid size-8 place-items-center rounded-full bg-gradient-to-br text-[9px] font-bold text-white",
              category.gradient,
            )}
          >
            {initials(article.sourceName)}
          </span>
          <a
            href={article.link}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center gap-1 font-semibold text-ink-soft transition hover:text-brand"
          >
            {article.sourceName}
            <ExternalLink className="size-2.5" />
          </a>
        </div>
        <span aria-hidden className="h-3 w-px bg-line" />
        <ExactTime date={article.publishedAt} />
        <span aria-hidden className="h-3 w-px bg-line" />
        <span className="inline-flex items-center gap-1.5">
          <Clock3 className="size-3" />
          {formatMessage(dict.article.minRead, { count: minutes })}
        </span>
      </div>

      {article.imageUrl ? (
        <div className="mt-6 overflow-hidden rounded-2xl border border-line bg-elevated">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={article.imageUrl}
            alt=""
            className="max-h-[420px] w-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
      ) : null}

      <div className="mt-7 space-y-5 text-[17px] leading-[1.95] text-ink-soft sm:text-[18px]">
        {paragraphs.length > 0 ? (
          paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)
        ) : (
          <p className="text-muted">{dict.article.noContent}</p>
        )}
      </div>

      <div className="mt-9 flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5 shadow-card sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-muted">
            {dict.article.source}
          </p>
          <a
            href={article.link}
            target="_blank"
            rel="noreferrer noopener"
            className="mt-1 inline-flex max-w-full items-center gap-1 truncate text-sm font-semibold text-ink-soft transition hover:text-brand"
          >
            <span className="truncate">{sourceHost}</span>
            <ExternalLink className="size-3 shrink-0" />
          </a>
          <p className="mt-1 text-[10px] text-muted">
            {fullContentLoaded ? dict.article.fullLoaded : dict.article.partial}
          </p>
        </div>
        <a
          href={article.link}
          target="_blank"
          rel="noreferrer noopener"
          className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-brand px-4 text-sm font-medium text-white shadow-sm transition hover:bg-brand-strong"
        >
          {dict.article.openOriginal}
          <ArrowUpRight className="size-3.5 rtl:-rotate-90" />
        </a>
      </div>
    </article>
  );
}
