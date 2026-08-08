import { cn } from "@/lib/utils";

export function CategoryBadge({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border border-border bg-elevated px-1.5 py-0.5 text-xs text-muted-foreground",
        className,
      )}
    >
      {name}
    </span>
  );
}
