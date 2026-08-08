import type { Category, PaymentMethod, TransactionType } from "@/lib/finance/types";
import {
  parseAmount,
  parseDate,
  parsePaymentMethod,
  parseType,
  TYPE_FROM_SIGN,
  type ColumnMap,
  type DateFormat,
} from "./mapping";

export type RowStatus = "valid" | "warning" | "invalid" | "duplicate";

export interface ValidatedRow {
  /** 1-based data row number as it appears in the CSV (excluding the header). */
  line: number;
  date: string | null;
  description: string;
  amount: number | null;
  type: TransactionType | null;
  categoryId: string | null;
  categoryRaw: string;
  paymentMethod: PaymentMethod;
  status: RowStatus;
  duplicateOf: "existing" | "file" | null;
  errors: string[];
  warnings: string[];
}

export interface ValidationSummary {
  total: number;
  valid: number;
  warnings: number;
  invalid: number;
  duplicates: number;
}

export interface ExistingTransaction {
  date: string;
  amount: number;
  type: TransactionType;
  category_id: string | null;
}

export interface ValidateOptions {
  rows: string[][];
  map: ColumnMap;
  dateFormat: DateFormat;
  categories: Category[];
  /** Raw CSV category value (lowercased) → SpendWise category id. */
  categoryOverrides: Record<string, string>;
  existing: ExistingTransaction[];
  /** Warn above this amount; 0 disables the check. */
  largeAmount?: number;
}

const key = (date: string, amount: number, type: TransactionType, categoryId: string | null) =>
  `${date}|${amount.toFixed(2)}|${type}|${categoryId ?? ""}`;

const cell = (row: string[], index: number) => (index >= 0 ? (row[index] ?? "") : "");

export function validateRows({
  rows,
  map,
  dateFormat,
  categories,
  categoryOverrides,
  existing,
  largeAmount = 100000,
}: ValidateOptions): { rows: ValidatedRow[]; summary: ValidationSummary } {
  const byName = new Map<string, Category>();
  for (const category of categories) byName.set(category.name.trim().toLowerCase(), category);

  const existingKeys = new Set(
    existing.map((t) => key(t.date, Number(t.amount), t.type, t.category_id)),
  );
  const seenInFile = new Set<string>();

  const validated: ValidatedRow[] = rows.map((row, index) => {
    const errors: string[] = [];
    const warnings: string[] = [];

    const amountResult = parseAmount(cell(row, map.amount));
    if (amountResult.error) errors.push(amountResult.error);

    const dateResult = parseDate(cell(row, map.date), dateFormat);
    if (dateResult.error) errors.push(dateResult.error);

    let type: TransactionType | null = null;
    if (map.type === TYPE_FROM_SIGN) {
      if (amountResult.value !== undefined) type = amountResult.negative ? "EXPENSE" : "INCOME";
    } else {
      const raw = cell(row, map.type).trim();
      type = parseType(raw);
      if (!type) errors.push(raw ? `Invalid type: "${raw}"` : "Missing type");
    }

    const categoryRaw = cell(row, map.category).trim();
    let categoryId: string | null = null;
    if (!categoryRaw) errors.push("Missing category");
    else {
      const override = categoryOverrides[categoryRaw.toLowerCase()];
      const matched = override
        ? categories.find((c) => c.id === override)
        : byName.get(categoryRaw.toLowerCase());
      if (matched) {
        categoryId = matched.id;
        if (type && matched.type !== type)
          warnings.push(
            `Category "${matched.name}" is normally used for ${matched.type.toLowerCase()}`,
          );
      } else errors.push(`Category not found: "${categoryRaw}"`);
    }

    const description = cell(row, map.description).trim();
    if (!description) warnings.push("Missing description");

    const methodResult = parsePaymentMethod(cell(row, map.payment_method));
    if (map.payment_method >= 0 && methodResult.fallback && cell(row, map.payment_method).trim())
      warnings.push(`Payment method mapped to Other: "${cell(row, map.payment_method).trim()}"`);

    if (amountResult.value !== undefined && largeAmount > 0 && amountResult.value >= largeAmount)
      warnings.push("Unusually large amount");

    let duplicateOf: ValidatedRow["duplicateOf"] = null;
    if (errors.length === 0 && dateResult.value && amountResult.value !== undefined && type) {
      const rowKey = key(dateResult.value, amountResult.value, type, categoryId);
      if (existingKeys.has(rowKey)) duplicateOf = "existing";
      else if (seenInFile.has(rowKey)) duplicateOf = "file";
      seenInFile.add(rowKey);
    }

    const status: RowStatus =
      errors.length > 0
        ? "invalid"
        : duplicateOf
          ? "duplicate"
          : warnings.length > 0
            ? "warning"
            : "valid";

    return {
      line: index + 1,
      date: dateResult.value ?? null,
      description,
      amount: amountResult.value ?? null,
      type,
      categoryId,
      categoryRaw,
      paymentMethod: methodResult.method,
      status,
      duplicateOf,
      errors,
      warnings,
    };
  });

  const summary: ValidationSummary = {
    total: validated.length,
    valid: validated.filter((r) => r.status === "valid").length,
    warnings: validated.filter((r) => r.status === "warning").length,
    invalid: validated.filter((r) => r.status === "invalid").length,
    duplicates: validated.filter((r) => r.status === "duplicate").length,
  };

  return { rows: validated, summary };
}

/** Distinct category values in the file that don't resolve to a category yet. */
export function unresolvedCategories(rows: ValidatedRow[]): string[] {
  const values = new Set<string>();
  for (const row of rows) {
    if (!row.categoryId && row.categoryRaw) values.add(row.categoryRaw);
  }
  return [...values].sort((a, b) => a.localeCompare(b));
}

export function importableRows(rows: ValidatedRow[], includeDuplicates: boolean): ValidatedRow[] {
  return rows.filter(
    (row) =>
      row.status === "valid" ||
      row.status === "warning" ||
      (includeDuplicates && row.status === "duplicate"),
  );
}
