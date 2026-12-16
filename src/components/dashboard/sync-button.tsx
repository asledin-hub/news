"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { useDemo } from "@/lib/demo-store";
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
  const [pending, setPending] = useState(false);
  const { refreshAll } = useDemo();
  const { toast } = useToast();
  const { dict } = useLocale();

  function sync() {
    setPending(true);
    setTimeout(() => {
      const summary = refreshAll();
      setPending(false);
      if (summary.sources === 0) {
        toast({ variant: "info", title: dict.sync.noActiveTitle, description: dict.sync.noActiveDesc });
        return;
      }
      const storyWord = summary.inserted === 1 ? dict.common.story : dict.common.stories;
      const sourceWord = summary.sources === 1 ? dict.common.source : dict.common.sources;
      toast({
        variant: "success",
        title: formatMessage(dict.sync.addedTitle, { count: summary.inserted, stories: storyWord }),
        description: formatMessage(dict.sync.addedDesc, { sources: `${summary.sources} ${sourceWord}`, errors: "" }),
      });
    }, 500);
  }

  return (
    <Button onClick={sync} disabled={pending} variant={variant} size={size}>
      <RefreshCw className={pending ? "size-4 animate-spin" : "size-4"} />
      {pending ? dict.sync.syncing : label ?? dict.sync.refresh}
    </Button>
  );
}
