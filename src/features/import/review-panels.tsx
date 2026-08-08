import { Panel, Section } from "@/components/layout/page-header";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AmountText } from "@/components/finance/amount-text";
import { EmptyState } from "@/components/states/empty-state";
import { formatDate } from "@/lib/format";
import { PREVIEW_LIMIT } from "@/lib/import/csv";
import { PAYMENT_METHODS, type Category } from "@/lib/finance/types";
import type { RowStatus, ValidatedRow, ValidationSummary } from "@/lib/import/validate";
import { cn } from "@/lib/utils";

const STATUS_LABEL: Record<RowStatus, string> = {
  valid: "Valid",
  warning: "Warning",
  invalid: "Invalid",
  duplicate: "Possible duplicate",
};

const STATUS_CLASS: Record<RowStatus, string> = {
  valid: "text-positive",
  warning: "text-warning",
  invalid: "text-negative",
  duplicate: "text-warning",
};

function StatusTag({ status }: { status: RowStatus }) {
  return (
    <span className={cn("whitespace-nowrap text-xs font-medium", STATUS_CLASS[status])}>
      {STATUS_LABEL[status]}
    </span>
  );
}

const methodLabel = (value: string) =>
  PAYMENT_METHODS.find((m) => m.value === value)?.label ?? "Other";

export function SummaryCounts({ summary }: { summary: ValidationSummary }) {
  const items: { label: string; value: number; className?: string }[] = [
    { label: "Rows", value: summary.total },
    { label: "Valid", value: summary.valid, className: "text-positive" },
    { label: "Warnings", value: summary.warnings, className: "text-warning" },
    { label: "Invalid", value: summary.invalid, className: "text-negative" },
    { label: "Possible duplicates", value: summary.duplicates, className: "text-warning" },
  ];
  return (
    <Panel>
      <dl className="grid grid-cols-2 gap-4 sm:grid-cols-5">
        {items.map((item) => (
          <div key={item.label}>
            <dt className="text-xs text-muted-foreground">{item.label}</dt>
            <dd className={cn("mt-0.5 text-lg font-semibold tabular", item.className)}>
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
}

export function CategoryResolution({
  values,
  categories,
  overrides,
  onChange,
}: {
  values: string[];
  categories: Category[];
  overrides: Record<string, string>;
  onChange: (raw: string, categoryId: string) => void;
}) {
  if (values.length === 0) return null;
  return (
    <Section
      title="Categories not found"
      description="Map each unknown value to an existing SpendWise category. Import never creates categories."
    >
      <Panel>
        <div className="grid gap-4 sm:grid-cols-2">
          {values.map((value) => (
            <div key={value}>
              <Label htmlFor={`cat-${value}`} className="text-xs">
                “{value}” in your file
              </Label>
              <Select
                value={overrides[value.toLowerCase()] ?? ""}
                onValueChange={(next) => onChange(value, next)}
              >
                <SelectTrigger id={`cat-${value}`} className="mt-1.5">
                  <SelectValue placeholder="Choose a category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name} · {category.type === "INCOME" ? "Income" : "Expense"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ))}
        </div>
      </Panel>
    </Section>
  );
}

export function IssueList({ rows }: { rows: ValidatedRow[] }) {
  const invalid = rows.filter((row) => row.status === "invalid");
  const flagged = rows.filter((row) => row.status === "warning" || row.status === "duplicate");
  if (invalid.length === 0 && flagged.length === 0) return null;

  const line = (row: ValidatedRow, messages: string[], tone: string) => (
    <li key={row.line} className="flex gap-3 border-b border-border py-2 last:border-0">
      <span className="w-16 shrink-0 text-xs tabular text-muted-foreground">Row {row.line}</span>
      <span className={cn("text-xs", tone)}>{messages.join(" · ")}</span>
    </li>
  );

  return (
    <>
      {invalid.length > 0 ? (
        <Section
          title={`${invalid.length} row${invalid.length === 1 ? "" : "s"} can't be imported`}
          description="These rows are skipped. Fix them in your CSV and upload again, or continue without them."
        >
          <Panel>
            <ul className="max-h-64 overflow-y-auto">
              {invalid.slice(0, 200).map((row) => line(row, row.errors, "text-negative"))}
            </ul>
            {invalid.length > 200 ? (
              <p className="mt-2 text-xs text-muted-foreground">
                Showing the first 200 of {invalid.length} invalid rows.
              </p>
            ) : null}
          </Panel>
        </Section>
      ) : null}

      {flagged.length > 0 ? (
        <Section
          title={`${flagged.length} row${flagged.length === 1 ? "" : "s"} need attention`}
          description="These can still be imported — review them first."
        >
          <Panel>
            <ul className="max-h-64 overflow-y-auto">
              {flagged
                .slice(0, 200)
                .map((row) =>
                  line(
                    row,
                    row.status === "duplicate"
                      ? [
                          row.duplicateOf === "existing"
                            ? "Possible duplicate of an existing transaction"
                            : "Repeated row inside this file",
                          ...row.warnings,
                        ]
                      : row.warnings,
                    "text-warning",
                  ),
                )}
            </ul>
            {flagged.length > 200 ? (
              <p className="mt-2 text-xs text-muted-foreground">
                Showing the first 200 of {flagged.length} flagged rows.
              </p>
            ) : null}
          </Panel>
        </Section>
      ) : null}
    </>
  );
}

export function DuplicateToggle({
  count,
  includeDuplicates,
  onChange,
}: {
  count: number;
  includeDuplicates: boolean;
  onChange: (value: boolean) => void;
}) {
  if (count === 0) return null;
  return (
    <Section title="Duplicates">
      <Panel>
        <div className="flex items-start justify-between gap-4">
          <div>
            <Label htmlFor="include-duplicates" className="text-sm">
              Import possible duplicates
            </Label>
            <p className="mt-1 max-w-prose text-xs text-muted-foreground">
              {count} row{count === 1 ? "" : "s"} {count === 1 ? "matches" : "match"} a transaction
              you already have, or repeats inside this file. They are skipped by default.
            </p>
          </div>
          <Switch id="include-duplicates" checked={includeDuplicates} onCheckedChange={onChange} />
        </div>
      </Panel>
    </Section>
  );
}

export function PreviewTable({
  rows,
  categories,
  currency,
}: {
  rows: ValidatedRow[];
  categories: Category[];
  currency: string;
}) {
  if (rows.length === 0) {
    return (
      <EmptyState
        title="No valid transactions were found."
        description="Check your column mapping, or upload a different CSV file."
        compact
      />
    );
  }

  const shown = rows.slice(0, PREVIEW_LIMIT);
  const categoryName = (row: ValidatedRow) =>
    categories.find((c) => c.id === row.categoryId)?.name ?? (row.categoryRaw || "—");

  return (
    <>
      <div className="hidden sm:block">
        <table className="w-full">
          <caption className="sr-only">Preview of transactions detected in your CSV file</caption>
          <thead>
            <tr className="border-b border-border text-left text-xs font-medium uppercase tracking-wide text-subtle-foreground">
              <th scope="col" className="pb-2 pr-3">
                Row
              </th>
              <th scope="col" className="pb-2 pr-3">
                Date
              </th>
              <th scope="col" className="pb-2 pr-3">
                Description
              </th>
              <th scope="col" className="pb-2 pr-3">
                Category
              </th>
              <th scope="col" className="pb-2 pr-3">
                Method
              </th>
              <th scope="col" className="pb-2 pr-3 text-right">
                Amount
              </th>
              <th scope="col" className="pb-2 text-right">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {shown.map((row) => (
              <tr key={row.line} className="border-b border-border last:border-0">
                <td className="py-2.5 pr-3 text-xs tabular text-muted-foreground">{row.line}</td>
                <td className="whitespace-nowrap py-2.5 pr-3 text-sm tabular text-muted-foreground">
                  {row.date ? formatDate(row.date) : "—"}
                </td>
                <td className="py-2.5 pr-3 text-sm">
                  {row.description || (
                    <span className="text-subtle-foreground">No description</span>
                  )}
                </td>
                <td className="py-2.5 pr-3 text-sm">{categoryName(row)}</td>
                <td className="py-2.5 pr-3 text-xs text-muted-foreground">
                  {methodLabel(row.paymentMethod)}
                </td>
                <td className="py-2.5 pr-3 text-right text-sm font-medium">
                  {row.amount !== null && row.type ? (
                    <AmountText
                      value={row.type === "INCOME" ? row.amount : -row.amount}
                      currency={currency}
                      signed
                      decimals
                    />
                  ) : (
                    "—"
                  )}
                </td>
                <td className="py-2.5 text-right">
                  <StatusTag status={row.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="sm:hidden">
        {shown.map((row) => (
          <li key={row.line} className="border-b border-border py-3 last:border-0">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-sm">{row.description || categoryName(row)}</p>
                <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                  <span className="tabular">Row {row.line}</span>
                  <span className="text-subtle-foreground">·</span>
                  <span className="tabular">{row.date ? formatDate(row.date) : "No date"}</span>
                  <span className="text-subtle-foreground">·</span>
                  <span className="truncate">{categoryName(row)}</span>
                  <span className="text-subtle-foreground">·</span>
                  <span>{methodLabel(row.paymentMethod)}</span>
                </p>
              </div>
              <div className="shrink-0 text-right">
                {row.amount !== null && row.type ? (
                  <AmountText
                    value={row.type === "INCOME" ? row.amount : -row.amount}
                    currency={currency}
                    signed
                    className="text-sm font-medium"
                  />
                ) : (
                  <span className="text-sm">—</span>
                )}
                <p className="mt-0.5">
                  <StatusTag status={row.status} />
                </p>
              </div>
            </div>
            {row.errors.length > 0 ? (
              <p className="mt-1 text-xs text-negative">{row.errors.join(" · ")}</p>
            ) : row.warnings.length > 0 ? (
              <p className="mt-1 text-xs text-warning">{row.warnings.join(" · ")}</p>
            ) : null}
          </li>
        ))}
      </ul>

      {rows.length > shown.length ? (
        <p className="mt-3 text-xs text-muted-foreground">
          Showing the first {shown.length} of {rows.length} rows. Every row in the file is validated
          and counted.
        </p>
      ) : null}
    </>
  );
}
