"use client";

import { useEffect, useState, useTransition } from "react";
import { Bookmark, BookmarkCheck, Loader2 } from "lucide-react";
import { toggleSavedArticle } from "@/actions/articles";
import { useLocale } from "@/components/locale-provider";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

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
  const [saved, setSaved] = useState(initialSaved);
  const [pending, startTransition] = useTransition();
  const { toast } = useToast();
  const { dict } = useLocale();

  useEffect(() => {
    setSaved(initialSaved);
  }, [initialSaved]);

  function handleClick(event: React.MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();

    startTransition(async () => {
      const result = await toggleSavedArticle(articleId);

      if (!result.ok) {
        toast({ variant: "error", title: dict.save.errorTitle, description: result.error });
        return;
      }

      setSaved(result.saved);
      toast({
        variant: "success",
        title: result.saved ? dict.save.savedTitle : dict.save.removedTitle,
        description: result.saved ? dict.save.savedDesc : dict.save.removedDesc,
      });
    });
  }

  if (variant === "button") {
    return (
      <button
        type="button"
        onClick={handleClick}
        disabled={pending}
        aria-pressed={saved}
        className={cn(
          "inline-flex h-10 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-medium transition",
          saved
            ? "border-brand/25 bg-brand-soft text-brand-ink dark:text-brand"
            : "border-line bg-surface text-ink-soft hover:border-brand/30 hover:text-brand",
          className,
        )}
      >
        {pending ? (
          <Loader2 className="size-4 animate-spin" />
        ) : saved ? (
          <BookmarkCheck className="size-4" />
        ) : (
          <Bookmark className="size-4" />
        )}
        {saved ? dict.save.saved : dict.save.save}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={pending}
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
      {pending ? (
        <Loader2 className="size-4 animate-spin" />
      ) : saved ? (
        <BookmarkCheck className="size-4" />
      ) : (
        <Bookmark className="size-4" />
      )}
    </button>
  );
}
