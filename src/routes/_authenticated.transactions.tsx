import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/states/empty-state";

export const Route = createFileRoute("/_authenticated/transactions")({
  head: () => ({
    meta: [
      { title: "Transactions — SpendWise" },
      {
        name: "description",
        content: "Record, search, filter and edit every income and expense in one ledger.",
      },
      { property: "og:title", content: "Transactions — SpendWise" },
      {
        property: "og:description",
        content: "One ledger for income and expenses, with search, filters and quick entry.",
      },
    ],
  }),
  component: TransactionsPage,
});

function TransactionsPage() {
  return (
    <>
      <PageHeader
        title="Transactions"
        description="Every income and expense, in one ledger."
      />
      <EmptyState
        title="Transactions arrive in phase 7"
        description="The transaction table, list and entry drawer components are ready to wire up."
      />
    </>
  );
}
