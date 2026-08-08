import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/states/empty-state";

export const Route = createFileRoute("/_authenticated/budgets")({
  head: () => ({
    meta: [
      { title: "Budgets — SpendWise" },
      {
        name: "description",
        content: "Set monthly category budgets and track performance and warnings.",
      },
      { property: "og:title", content: "Budgets — SpendWise" },
      {
        property: "og:description",
        content: "Monthly category budgets with utilisation tracking and early warnings.",
      },
    ],
  }),
  component: BudgetsPage,
});

function BudgetsPage() {
  return (
    <>
      <PageHeader title="Budgets" description="Monthly limits per category." />
      <EmptyState
        title="Budgets arrive in phase 8"
        description="The budget progress component and budgets table already exist."
      />
    </>
  );
}
