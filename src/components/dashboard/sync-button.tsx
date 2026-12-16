"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";
import { refreshAllSources } from "@/actions/sources";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { useLocale } from "@/components/locale-provider";
import { formatMessage } from "@/lib/i18n";

export function SyncButton({
  label,
  variant = "primary",
  size = "md",
}: {
  label?: string;
  variant?: "primary" | "secondary" | "ghost" | "dark";
  size?: "sm" | "md" | "lg" | "icon";
}) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const { toast } = useToast();
  const { dict } = useLocale();

  function sync() {
    startTransition(async () => {
      try {
        const summary = await refreshAllSources();
        router.refresh();

        if (summary.sources === 0) {
          toast({
            variant: "info",
            title: dict.sync.noActiveTitle,
            description: dict.sync.noActiveDesc,
          });
          return;
        }

        if (summary.errors.length > 0 && summary.inserted === 0) {
          toast({
            variant: "error",
            title: dict.sync.failedTitle,
            description: summary.errors
              .map((error) => `${error.source}: ${error.message}`)
              .join(" · ")
              .slice(0, 240),
          });
          return;
        }

        const storyWord = summary.inserted === 1 ? dict.common.story : dict.common.stories;
        const sourceWord = summary.sources === 1 ? dict.common.source : dict.common.sources;
        const errors = summary.errors.length
          ? ` · ${formatMessage(dict.sync.failedCount, { count: summary.errors.length })}`
          : "";

        toast({
          variant: "success",
          title: formatMessage(dict.sync.addedTitle, {
            count: summary.inserted,
            stories: storyWord,
          }),
          description: formatMessage(dict.sync.addedDesc, {
            sources: `${summary.sources} ${sourceWord}`,
            errors,
          }),
        });
      } catch {
        toast({
          variant: "error",
          title: dict.sync.failed,
          description: dict.sync.failedDesc,
        });
      }
    });
  }

  return (
    <Button onClick={sync} disabled={pending} variant={variant} size={size}>
      <RefreshCw className={pending ? "size-4 animate-spin" : "size-4"} />
      {pending ? dict.sync.syncing : label ?? dict.sync.refresh}
    </Button>
  );
}
