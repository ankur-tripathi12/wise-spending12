import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/states/empty-state";

export const Route = createFileRoute("/_authenticated/insights")({
  head: () => ({
    meta: [
      { title: "Insights — SpendWise" },
      {
        name: "description",
        content:
          "Month-over-month changes, budget alerts, unusual spending and spending forecasts.",
      },
      { property: "og:title", content: "Insights — SpendWise" },
      {
        property: "og:description",
        content: "Actionable financial insights derived from your transactions and budgets.",
      },
    ],
  }),
  component: InsightsPage,
});

function InsightsPage() {
  return (
    <>
      <PageHeader title="Insights" description="What changed, and what needs attention." />
      <EmptyState
        title="Nothing stands out yet"
        description="Insights appear once there is enough recorded activity to compare against."
        compact
      />
    </>
  );
}
