import type { PaymentMethod, TransactionType } from "@/lib/finance/types";

export const IMPORT_FIELDS = [
  { key: "date", label: "Date", required: true },
  { key: "amount", label: "Amount", required: true },
  { key: "type", label: "Type", required: true },
  { key: "category", label: "Category", required: true },
  { key: "description", label: "Description", required: false },
  { key: "payment_method", label: "Payment method", required: false },
] as const;

export type ImportField = (typeof IMPORT_FIELDS)[number]["key"];

/** -1 = not mapped. Type may use the sentinel below instead of a column. */
export type ColumnMap = Record<ImportField, number>;

/** Type derived from the sign of the amount instead of a dedicated column. */
export const TYPE_FROM_SIGN = -2;

export type DateFormat = "auto" | "dmy" | "mdy";

export const DATE_FORMATS: { value: DateFormat; label: string }[] = [
  { value: "auto", label: "Detect automatically" },
  { value: "dmy", label: "Day first (DD/MM/YYYY)" },
  { value: "mdy", label: "Month first (MM/DD/YYYY)" },
];

const HEADER_HINTS: Record<ImportField, string[]> = {
  date: ["date", "transaction date", "txn date", "value date", "posted date", "date of transaction"],
  amount: ["amount", "value", "transaction amount", "amt", "debit/credit amount"],
  type: ["type", "transaction type", "debit/credit", "dr/cr", "direction", "cr/dr"],
  category: ["category", "categories", "expense category", "tag"],
  description: ["description", "narration", "details", "particulars", "note", "notes", "remarks", "memo"],
  payment_method: ["payment method", "payment mode", "method", "mode", "paid via", "payment", "instrument"],
};

export function emptyColumnMap(): ColumnMap {
  return { date: -1, amount: -1, type: -1, category: -1, description: -1, payment_method: -1 };
}

/** Best-effort header match; the user can always override it. */
export function autoMap(headers: string[]): ColumnMap {
  const map = emptyColumnMap();
  const normalised = headers.map((h) => h.trim().toLowerCase());
  for (const field of IMPORT_FIELDS) {
    const hints = HEADER_HINTS[field.key];
    let index = normalised.findIndex((h) => hints.includes(h));
    if (index === -1) index = normalised.findIndex((h) => h !== "" && hints.some((hint) => h.includes(hint)));
    if (index !== -1 && !Object.values(map).includes(index)) map[field.key] = index;
  }
  return map;
}

/* ---------------------------------- amount --------------------------------- */

export interface AmountResult {
  value?: number;
  negative?: boolean;
  error?: string;
}

export function parseAmount(raw: string): AmountResult {
  const text = (raw ?? "").trim();
  if (!text) return { error: "Missing amount" };
  const parenthesised = /^\(.*\)$/.test(text);
  let body = text.replace(/^\(|\)$/g, "");
  const explicitMinus = /^-/.test(body) || /-$/.test(body);
  body = body.replace(/[₹$€£]|inr|rs\.?|usd|eur|gbp/gi, "");
  body = body.replace(/[,\s]/g, "").replace(/^[+-]|[+-]$/g, "");
  if (body === "" || !/^\d+(\.\d+)?$/.test(body)) return { error: `Invalid amount: "${text}"` };
  const value = Number(body);
  if (!Number.isFinite(value)) return { error: `Invalid amount: "${text}"` };
  if (value === 0) return { error: "Amount must be greater than 0" };
  if (Math.round(value * 100) !== Number((value * 100).toFixed(4)))
    return { error: "Amount has more than two decimal places" };
  if (Math.abs(value * 100 - Math.round(value * 100)) > 1e-6)
    return { error: "Amount has more than two decimal places" };
  return { value: Math.round(value * 100) / 100, negative: explicitMinus || parenthesised };
}

/* ----------------------------------- date ---------------------------------- */

export interface DateResult {
  value?: string;
  error?: string;
}

const isValidYmd = (y: number, m: number, d: number) => {
  if (m < 1 || m > 12 || d < 1) return false;
  return d <= new Date(y, m, 0).getDate();
};
const iso = (y: number, m: number, d: number) =>
  `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

export function parseDate(raw: string, format: DateFormat): DateResult {
  const text = (raw ?? "").trim();
  if (!text) return { error: "Missing date" };

  const isoMatch = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/.exec(text);
  if (isoMatch) {
    const [y, m, d] = [Number(isoMatch[1]), Number(isoMatch[2]), Number(isoMatch[3])];
    return isValidYmd(y, m, d) ? { value: iso(y, m, d) } : { error: `Invalid date: "${text}"` };
  }

  const parts = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})$/.exec(text);
  if (parts) {
    const a = Number(parts[1]);
    const b = Number(parts[2]);
    let y = Number(parts[3]);
    if (y < 100) y += y < 70 ? 2000 : 1900;

    const dmyOk = isValidYmd(y, b, a);
    const mdyOk = isValidYmd(y, a, b);
    if (format === "dmy") return dmyOk ? { value: iso(y, b, a) } : { error: `Invalid date: "${text}"` };
    if (format === "mdy") return mdyOk ? { value: iso(y, a, b) } : { error: `Invalid date: "${text}"` };
    if (dmyOk && mdyOk && a !== b)
      return { error: `Ambiguous date: "${text}" — choose a date format above` };
    if (dmyOk) return { value: iso(y, b, a) };
    if (mdyOk) return { value: iso(y, a, b) };
    return { error: `Invalid date: "${text}"` };
  }

  return { error: `Unrecognised date: "${text}"` };
}

/* ----------------------------------- type ---------------------------------- */

const INCOME_WORDS = ["income", "credit", "cr", "in", "deposit", "received", "inflow", "+"];
const EXPENSE_WORDS = ["expense", "debit", "dr", "out", "withdrawal", "paid", "spend", "outflow", "-"];

export function parseType(raw: string): TransactionType | null {
  const text = (raw ?? "").trim().toLowerCase();
  if (!text) return null;
  if (INCOME_WORDS.includes(text)) return "INCOME";
  if (EXPENSE_WORDS.includes(text)) return "EXPENSE";
  return null;
}

/* ------------------------------ payment method ----------------------------- */

const METHOD_HINTS: { match: RegExp; method: PaymentMethod }[] = [
  { match: /^(cash)$/i, method: "CASH" },
  { match: /upi|gpay|google pay|phonepe|paytm|bhim/i, method: "UPI" },
  { match: /card|credit|debit|visa|mastercard|rupay/i, method: "CARD" },
  { match: /bank|neft|imps|rtgs|transfer|net ?banking|ach/i, method: "BANK_TRANSFER" },
  { match: /^(other|others|misc|n\/?a|unknown)$/i, method: "OTHER" },
];

export interface MethodResult {
  method: PaymentMethod;
  fallback: boolean;
}

export function parsePaymentMethod(raw: string): MethodResult {
  const text = (raw ?? "").trim();
  if (!text) return { method: "OTHER", fallback: true };
  const upper = text.toUpperCase().replace(/[\s-]+/g, "_");
  if (["CASH", "CARD", "UPI", "BANK_TRANSFER", "OTHER"].includes(upper))
    return { method: upper as PaymentMethod, fallback: upper === "OTHER" };
  for (const hint of METHOD_HINTS) if (hint.match.test(text)) return { method: hint.method, fallback: hint.method === "OTHER" };
  return { method: "OTHER", fallback: true };
}
