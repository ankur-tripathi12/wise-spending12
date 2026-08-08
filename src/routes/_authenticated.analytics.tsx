import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/states/empty-state";

export const Route = createFileRoute("/_authenticated/analytics")({
  head: () => ({
    meta: [
      { title: "Analytics — SpendWise" },
      {
        name: "description",
        content: "Category analysis, monthly trends and income versus expense comparisons.",
      },
      { property: "og:title", content: "Analytics — SpendWise" },
      {
        property: "og:description",
        content: "Understand spending patterns with category, trend and income-vs-expense views.",
      },
    ],
  }),
  component: AnalyticsPage,
});

function AnalyticsPage() {
  return (
    <>
      <PageHeader title="Analytics" description="Patterns behind the numbers." />
      <EmptyState
        title="Analytics arrives in phase 9"
        description="Chart container, axis and tooltip configuration are already standardised."
      />
    </>
  );
}
