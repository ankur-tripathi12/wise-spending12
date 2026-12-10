import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { PageHeader, Panel, Section } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/states/empty-state";
import { ErrorState } from "@/components/states/error-state";
import { LoadingRows } from "@/components/states/loading-state";
import { ImportSteps, type ImportStep } from "@/features/import/import-steps";
import { UploadPanel } from "@/features/import/upload-panel";
import { MappingPanel } from "@/features/import/mapping-panel";
import {
  CategoryResolution,
  DuplicateToggle,
  IssueList,
  PreviewTable,
  SummaryCounts,
} from "@/features/import/review-panels";
import { useCategories, useImportTransactions, useTransactionsInRange } from "@/hooks/use-finance";
import { useCurrency } from "@/hooks/use-profile";
import type { ParsedCsv } from "@/lib/import/csv";
import {
  autoMap,
  parseDate,
  TYPE_FROM_SIGN,
  type ColumnMap,
  type DateFormat,
  type ImportField,
} from "@/lib/import/mapping";
import { importableRows, unresolvedCategories, validateRows } from "@/lib/import/validate";

export const Route = createFileRoute("/_authenticated/import")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { name: "twitter:card", content: "summary" },
      { property: "og:type", content: "website" },
      { title: "Import transactions — SpendWise" },
      {
        name: "description",
        content:
          "Upload a CSV, map columns, review validation results and confirm before anything is saved.",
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

interface ImportResult {
  imported: number;
  skippedDuplicates: number;
  skippedInvalid: number;
}

function ImportPage() {
  const currency = useCurrency();
  const { data: categories = [], isLoading: loadingCategories } = useCategories();
  const importMutation = useImportTransactions();

  const [step, setStep] = useState<ImportStep>("Upload");
  const [fileName, setFileName] = useState<string | null>(null);
  const [parsed, setParsed] = useState<ParsedCsv | null>(null);
  const [map, setMap] = useState<ColumnMap>(autoMap([]));
  const [dateFormat, setDateFormat] = useState<DateFormat>("auto");
  const [categoryOverrides, setCategoryOverrides] = useState<Record<string, string>>({});
  const [includeDuplicates, setIncludeDuplicates] = useState(false);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [failure, setFailure] = useState<string | null>(null);

  /** Narrow the duplicate check to the date span actually present in the file. */
  const range = useMemo(() => {
    if (!parsed || map.date < 0) return { from: null, to: null };
    let from: string | null = null;
    let to: string | null = null;
    for (const row of parsed.rows) {
      const parsedDate = parseDate(row[map.date] ?? "", dateFormat).value;
      if (!parsedDate) continue;
      if (!from || parsedDate < from) from = parsedDate;
      if (!to || parsedDate > to) to = parsedDate;
    }
    return { from, to };
  }, [parsed, map.date, dateFormat]);

  const existingQuery = useTransactionsInRange(range.from, range.to);

  const validation = useMemo(() => {
    if (!parsed) return null;
    return validateRows({
      rows: parsed.rows,
      map,
      dateFormat,
      categories,
      categoryOverrides,
      existing: existingQuery.data ?? [],
    });
  }, [parsed, map, dateFormat, categories, categoryOverrides, existingQuery.data]);

  const unresolved = validation ? unresolvedCategories(validation.rows) : [];
  const toImport = validation ? importableRows(validation.rows, includeDuplicates) : [];
  const duplicateCount = validation?.summary.duplicates ?? 0;
  const mappingComplete =
    map.date >= 0 &&
    map.amount >= 0 &&
    map.category >= 0 &&
    (map.type >= 0 || map.type === TYPE_FROM_SIGN);

  const reset = () => {
    setStep("Upload");
    setFileName(null);
    setParsed(null);
    setMap(autoMap([]));
    setDateFormat("auto");
    setCategoryOverrides({});
    setIncludeDuplicates(false);
    setResult(null);
    setFailure(null);
  };

  const runImport = async () => {
    if (!validation) return;
    setFailure(null);
    const rows = toImport
      .filter((row) => row.date && row.amount !== null && row.type && row.categoryId)
      .map((row) => ({
        type: row.type!,
        amount: row.amount!,
        category_id: row.categoryId!,
        description: row.description,
        date: row.date!,
        payment_method: row.paymentMethod,
      }));
    try {
      const outcome = await importMutation.mutateAsync(rows);
      setResult({
        imported: outcome.inserted,
        skippedDuplicates: includeDuplicates ? 0 : duplicateCount,
        skippedInvalid: validation.summary.invalid,
      });
      setStep("Confirm");
      toast.success(`${outcome.inserted} transaction${outcome.inserted === 1 ? "" : "s"} imported`);
    } catch (error) {
      const partial = (error as { inserted?: number }).inserted ?? 0;
      setFailure(
        partial > 0
          ? `Import stopped after ${partial} of ${rows.length} transactions were saved. The ${partial} saved transactions are in your ledger; the rest were not imported.`
          : "Import couldn't be completed. Nothing was saved.",
      );
    }
  };

  if (loadingCategories) {
    return (
      <>
        <PageHeader
          title="Import transactions"
          description="Bring your existing transaction history into SpendWise."
        />
        <LoadingRows rows={4} />
      </>
    );
  }

  if (result) {
    return (
      <>
        <PageHeader
          title="Import transactions"
          description="Bring your existing transaction history into SpendWise."
        />
        <Section title="Import complete">
          <Panel>
            <p className="text-sm font-medium">
              {result.imported} transaction{result.imported === 1 ? "" : "s"} imported successfully.
            </p>
            <dl className="mt-4 grid gap-3 border-t border-border pt-4 text-xs sm:grid-cols-3">
              <div>
                <dt className="text-muted-foreground">Imported</dt>
                <dd className="mt-0.5 text-base font-semibold tabular text-positive">
                  {result.imported}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Skipped duplicates</dt>
                <dd className="mt-0.5 text-base font-semibold tabular">
                  {result.skippedDuplicates}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Skipped invalid rows</dt>
                <dd className="mt-0.5 text-base font-semibold tabular">{result.skippedInvalid}</dd>
              </div>
            </dl>
            <div className="mt-5 flex flex-wrap gap-2">
              <Button asChild>
                <Link to="/transactions">View transactions</Link>
              </Button>
              <Button variant="outline" onClick={reset}>
                Import another CSV
              </Button>
            </div>
          </Panel>
        </Section>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Import transactions"
        description="Bring your existing transaction history into SpendWise."
        actions={
          fileName ? (
            <Button variant="outline" size="sm" onClick={reset}>
              Start over
            </Button>
          ) : undefined
        }
      />
      <ImportSteps current={step} />

      {step === "Upload" ? (
        <>
          {categories.length === 0 ? (
            <EmptyState
              title="Add categories first"
              description="Import maps your CSV categories onto existing SpendWise categories, so create those before importing."
              compact
              className="mb-4"
              action={
                <Button asChild size="sm" variant="outline">
                  <Link to="/settings/categories">Manage categories</Link>
                </Button>
              }
            />
          ) : null}
          <UploadPanel
            onParsed={(name, next) => {
              setFileName(name);
              setParsed(next);
              setMap(autoMap(next.headers));
              setCategoryOverrides({});
              setIncludeDuplicates(false);
              setStep("Map");
            }}
          />
        </>
      ) : null}

      {parsed && step === "Map" ? (
        <>
          <p className="mb-4 text-sm text-muted-foreground">
            <span className="font-medium text-foreground">{fileName}</span> ·{" "}
            <span className="tabular">{parsed.rows.length}</span> transaction
            {parsed.rows.length === 1 ? "" : "s"} detected
          </p>
          <MappingPanel
            headers={parsed.headers}
            rows={parsed.rows}
            map={map}
            dateFormat={dateFormat}
            onMapChange={(field: ImportField, index) =>
              setMap((current) => ({ ...current, [field]: index }))
            }
            onDateFormatChange={setDateFormat}
          />
          <div className="flex flex-wrap gap-2 pb-2">
            <Button onClick={() => setStep("Review")} disabled={!mappingComplete}>
              Validate rows
            </Button>
            <Button variant="outline" onClick={reset}>
              Choose another file
            </Button>
          </div>
          {!mappingComplete ? (
            <p className="mt-2 text-xs text-muted-foreground">
              Map date, amount, type and category to continue.
            </p>
          ) : null}
        </>
      ) : null}

      {parsed && validation && step === "Review" ? (
        <>
          <Section
            title={`${validation.summary.total} transaction${validation.summary.total === 1 ? "" : "s"} detected`}
            description={
              existingQuery.isLoading
                ? "Checking your existing transactions for duplicates…"
                : "Nothing is saved yet. Review the results below before importing."
            }
          >
            <SummaryCounts summary={validation.summary} />
          </Section>

          <CategoryResolution
            values={unresolved}
            categories={categories}
            overrides={categoryOverrides}
            onChange={(raw, categoryId) =>
              setCategoryOverrides((current) => ({ ...current, [raw.toLowerCase()]: categoryId }))
            }
          />

          <IssueList rows={validation.rows} />

          <DuplicateToggle
            count={duplicateCount}
            includeDuplicates={includeDuplicates}
            onChange={setIncludeDuplicates}
          />

          <Section title="Preview">
            <Panel padded={false} className="px-4 py-3 sm:px-5">
              <PreviewTable rows={validation.rows} categories={categories} currency={currency} />
            </Panel>
          </Section>

          <div className="flex flex-wrap gap-2 pb-2">
            <Button variant="outline" onClick={() => setStep("Map")}>
              Back
            </Button>
            <Button onClick={() => setStep("Confirm")} disabled={toImport.length === 0}>
              Continue
            </Button>
          </div>
        </>
      ) : null}

      {parsed && validation && step === "Confirm" ? (
        <Section title="Ready to import">
          <Panel>
            <p className="text-sm">
              <span className="font-semibold tabular">{toImport.length}</span> transaction
              {toImport.length === 1 ? "" : "s"} will be added to your ledger.
            </p>
            <ul className="mt-3 space-y-1 text-xs text-muted-foreground">
              <li>
                <span className="tabular text-foreground">
                  {toImport.filter((row) => row.status !== "duplicate").length}
                </span>{" "}
                new
              </li>
              <li>
                <span className="tabular text-foreground">{duplicateCount}</span> possible duplicate
                {duplicateCount === 1 ? "" : "s"} — {includeDuplicates ? "included" : "skipped"}
              </li>
              <li>
                <span className="tabular text-foreground">{validation.summary.invalid}</span>{" "}
                invalid row{validation.summary.invalid === 1 ? "" : "s"} — skipped
              </li>
            </ul>
            <p className="mt-4 max-w-prose text-xs text-muted-foreground">
              Importing creates these transactions in your account. Existing transactions, budgets
              and categories are never changed.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Button
                variant="outline"
                onClick={() => setStep("Review")}
                disabled={importMutation.isPending}
              >
                Back
              </Button>
              <Button onClick={() => void runImport()} disabled={importMutation.isPending}>
                {importMutation.isPending ? "Importing…" : "Import transactions"}
              </Button>
            </div>
            {failure ? (
              <ErrorState
                title="Import couldn't be completed"
                description={failure}
                className="mt-4"
                onRetry={() => void runImport()}
              />
            ) : null}
          </Panel>
        </Section>
      ) : null}
    </>
  );
}
