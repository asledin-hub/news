"use client";

import { useDemo } from "@/lib/demo-store";
import { useLocale } from "@/components/locale-provider";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { Bookmark, BookmarkCheck } from "lucide-react";

export function SaveButton({
  articleId,
  initialSaved,
  title,
  variant = "icon",
  className,
}: {
  articleId: string;
  initialSaved: boolean;
  title?: string;
  variant?: "icon" | "button";
  className?: string;
}) {
  const { toggleSaved, articles } = useDemo();
  const { dict } = useLocale();
  const { toast } = useToast();
  const current = articles.find((a) => a.id === articleId);
  const saved = current ? current.saved : initialSaved;

  function handleClick(event: React.MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();
    const next = !saved;
    toggleSaved(articleId);
    toast({
      variant: "success",
      title: next ? dict.save.savedTitle : dict.save.removedTitle,
      description: next ? dict.save.savedDesc : dict.save.removedDesc,
    });
  }

  if (variant === "button") {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-pressed={saved}
        className={cn(
          "inline-flex h-10 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-medium transition",
          saved
            ? "border-brand/25 bg-brand-soft text-brand-ink dark:text-brand"
            : "border-line bg-surface text-ink-soft hover:border-brand/30 hover:text-brand",
          className,
        )}
      >
        {saved ? <BookmarkCheck className="size-4" /> : <Bookmark className="size-4" />}
        {saved ? dict.save.saved : dict.save.save}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={saved}
      aria-label={saved ? dict.save.remove : dict.save.saveTo}
      title={saved ? dict.save.remove : title ?? dict.save.saveTo}
      className={cn(
        "grid size-8.5 place-items-center rounded-lg border transition-all duration-200",
        saved
          ? "border-brand/30 bg-brand-soft text-brand"
          : "border-line/80 bg-surface text-muted hover:border-brand/30 hover:text-brand",
        className,
      )}
    >
      {saved ? <BookmarkCheck className="size-4" /> : <Bookmark className="size-4" />}
    </button>
  );
}
