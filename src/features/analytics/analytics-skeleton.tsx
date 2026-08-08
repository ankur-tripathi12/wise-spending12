import { Skeleton } from "@/components/ui/skeleton";
import { LoadingStats } from "@/components/states/loading-state";

/** Mirrors the analytics layout so nothing shifts when the data lands. */
export function AnalyticsSkeleton() {
  return (
    <div className="space-y-8">
      <div className="border-b border-border pb-6">
        <LoadingStats count={4} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Skeleton className="h-[340px] rounded-lg" />
        <Skeleton className="h-[340px] rounded-lg" />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Skeleton className="h-72 rounded-lg" />
        <Skeleton className="h-72 rounded-lg" />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Skeleton className="h-56 rounded-lg" />
        <Skeleton className="h-56 rounded-lg" />
      </div>
      <Skeleton className="h-64 rounded-lg" />
    </div>
  );
}
