import { cn, initials } from "@/lib/utils";

const sizes = {
  xs: "size-7 text-[10px]",
  sm: "size-8 text-[11px]",
  md: "size-10 text-xs",
  lg: "size-12 text-sm",
} as const;

export function Avatar({
  name,
  size = "md",
  className,
}: {
  name: string;
  size?: keyof typeof sizes;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 font-bold tracking-wide text-white ring-2 ring-white/70 dark:ring-white/10",
        sizes[size],
        className,
      )}
    >
      {initials(name) || "N"}
    </span>
  );
}
