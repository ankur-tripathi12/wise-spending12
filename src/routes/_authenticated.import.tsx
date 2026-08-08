import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/states/empty-state";

export const Route = createFileRoute("/_authenticated/import")({
  head: () => ({
    meta: [
      { title: "Import transactions — SpendWise" },
      {
        name: "description",
        content: "Upload a CSV, map columns, validate rows and confirm the import.",
      },
      { property: "og:title", content: "Import transactions — SpendWise" },
      {
        property: "og:description",
        content: "Bring bank or wallet exports into SpendWise with a validated CSV import.",
      },
    ],
  }),
  component: ImportPage,
});

function ImportPage() {
  return (
    <>
      <PageHeader title="Import" description="Bring in transactions from a CSV export." />
      <EmptyState
        title="No file imported yet"
        description="Upload a CSV export from your bank to bring transactions into SpendWise."
        compact
      />
    </>
  );
}
