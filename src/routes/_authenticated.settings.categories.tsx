import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Panel } from "@/components/layout/page-header";
import { CategoryBadge } from "@/components/finance/category-badge";
import { EmptyState } from "@/components/states/empty-state";
import { LoadingRows } from "@/components/states/loading-state";
import { ErrorState } from "@/components/states/error-state";
import { supabase } from "@/integrations/supabase/client";
import type { Category } from "@/lib/finance/types";

export const Route = createFileRoute("/_authenticated/settings/categories")({
  head: () => ({
    meta: [
      { title: "Categories — SpendWise" },
      {
        name: "description",
        content: "Review the income and expense categories used to organise transactions.",
      },
      { property: "og:title", content: "Categories — SpendWise" },
      { property: "og:description", content: "Manage SpendWise income and expense categories." },
    ],
  }),
  component: CategoriesSettings,
});

function CategoriesSettings() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["categories"],
    queryFn: async (): Promise<Category[]> => {
      const { data: rows, error: queryError } = await supabase
        .from("categories")
        .select("id, user_id, name, type, icon")
        .order("type")
        .order("name");
      if (queryError) throw queryError;
      return (rows ?? []) as Category[];
    },
  });

  if (isLoading) return <LoadingRows rows={6} />;
  if (error) return <ErrorState onRetry={() => void refetch()} />;

  const income = (data ?? []).filter((c) => c.type === "INCOME");
  const expense = (data ?? []).filter((c) => c.type === "EXPENSE");

  if ((data ?? []).length === 0) {
    return (
      <EmptyState
        title="No categories yet"
        description="Categories are created automatically with your account."
      />
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {[
        { title: "Income", items: income },
        { title: "Expense", items: expense },
      ].map((group) => (
        <Panel key={group.title}>
          <h3 className="mb-3 text-sm font-semibold tracking-tight">{group.title}</h3>
          <div className="flex flex-wrap gap-1.5">
            {group.items.map((category) => (
              <CategoryBadge key={category.id} name={category.name} />
            ))}
          </div>
        </Panel>
      ))}
    </div>
  );
}
