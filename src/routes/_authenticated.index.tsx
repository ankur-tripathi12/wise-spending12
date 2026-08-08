import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, Section } from "@/components/layout/page-header";
import { EmptyState } from "@/components/states/empty-state";

export const Route = createFileRoute("/_authenticated/")({
  head: () => ({
    meta: [
      { title: "Dashboard — SpendWise" },
      {
        name: "description",
        content:
          "See income, expenses, savings, budget status and the insights that matter for the month.",
      },
      { property: "og:title", content: "Dashboard — SpendWise" },
      {
        property: "og:description",
        content: "Your monthly financial overview: income, expenses, savings and budget health.",
      },
    ],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Where your money came from, where it went, and what needs attention."
      />
      <Section>
        <EmptyState
          title="Dashboard comes next"
          description="The design system, data model and routing are in place. The dashboard is built in the next phase."
        />
      </Section>
    </>
  );
}
