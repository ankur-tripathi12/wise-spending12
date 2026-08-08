import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function ErrorState({
  title = "Couldn't load this",
  description = "Something went wrong while fetching your data.",
  onRetry,
  className,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-start gap-1 rounded-md border border-border bg-negative-subtle/50 p-5 text-left",
        className,
      )}
    >
      <p className="text-sm font-medium text-negative">{title}</p>
      <p className="max-w-sm text-xs text-muted-foreground">{description}</p>
      {onRetry ? (
        <Button variant="outline" size="sm" className="mt-3" onClick={onRetry}>
          Try again
        </Button>
      ) : null}
    </div>
  );
}

export function InlineFieldError({
  message,
  id,
}: {
  message?: string | undefined;
  id?: string;
}) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1 text-xs text-negative">
      {message}
    </p>
  );
}
