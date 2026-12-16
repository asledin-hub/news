"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ArrowUpRight, CalendarDays, Clock3, ExternalLink, Newspaper } from "lucide-react";
import { useDemo } from "@/lib/demo-store";
import { useLocale } from "@/components/locale-provider";
import { getCategory } from "@/lib/categories";
import { categoryName, formatMessage } from "@/lib/i18n";
import { formatDateTime, readingTime, cn } from "@/lib/utils";
import { SaveButton } from "@/components/news/save-button";
import { TimeAgo } from "@/components/news/time-ago";

export default function ArticlePage() {
  const params = useParams<{ id: string }>();
  const { articles } = useDemo();
  const { locale, dict, intl } = useLocale();
  const article = articles.find((a) => a.id === params.id);
  if (!article) {
    return (
      <div className="mx-auto max-w-2xl py-16 text-center">
        <h1 className="font-serif text-2xl font-semibold text-ink">Story not found</h1>
        <p className="mt-2 text-sm text-muted">This demo story may have been removed.</p>
        <Link href="/news" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand"><ArrowLeft className="size-4 rtl:rotate-180" />Back to news</Link>
      </div>
    );
  }
  const meta = getCategory(article.category);
  const Icon = meta.icon;
  const minutes = readingTime((article.summary || "") + " " + (article.content || ""));
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link href="/news" className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-muted transition hover:text-ink"><ArrowLeft className="size-3.5 rtl:rotate-180" />{dict.nav.news}</Link>
      <article className="overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
        <div className={cn("h-1.5 bg-gradient-to-r", meta.gradient)} />
        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted">
            <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold", meta.badge)}><Icon className="size-3" />{categoryName(locale, article.category)}</span>
            <span>{article.sourceName}</span>
            <span aria-hidden>·</span>
            <span className="inline-flex items-center gap-1"><CalendarDays className="size-3.5" /><TimeAgo date={article.publishedAt} /></span>
            <span aria-hidden>·</span>
            <span className="inline-flex items-center gap-1"><Clock3 className="size-3.5" />{formatMessage(dict.card.minRead, { count: minutes })}</span>
          </div>
          <h1 className="mt-4 font-serif text-[clamp(1.8rem,3vw,2.7rem)] font-semibold leading-tight tracking-[-0.02em] text-ink">{article.title}</h1>
          <p className="mt-4 text-[16px] leading-[1.9] text-muted">{article.summary}</p>
          {article.content ? <div className="mt-6 space-y-4 border-t border-line pt-6 text-[15px] leading-[1.95] text-ink-soft">{article.content.split("\n\n").map((p, i) => <p key={i}>{p}</p>)}</div> : null}
          <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-line pt-5">
            <SaveButton articleId={article.id} initialSaved={article.saved} variant="button" />
            <a href={article.link} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-elevated/60 px-4 py-2 text-[12px] font-semibold text-ink-soft transition hover:text-brand"><ExternalLink className="size-3.5" />{formatMessage(dict.card.openOn, { source: article.sourceName })}<ArrowUpRight className="size-3.5" /></a>
            <span className="ms-auto text-[10px] text-muted">{formatDateTime(article.publishedAt, intl)}</span>
          </div>
        </div>
      </article>
      <div className="rounded-2xl border border-line bg-surface/70 p-4 text-[11px] text-muted flex items-start gap-2"><Newspaper className="mt-0.5 size-4 shrink-0" /><p>Demo mode: stories are stored in your browser (localStorage) so you can explore and give feedback without a server database.</p></div>
    </div>
  );
}