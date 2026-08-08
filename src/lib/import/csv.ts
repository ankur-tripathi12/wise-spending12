/**
 * Minimal RFC4180-style CSV reader: handles quoted fields, embedded commas,
 * escaped quotes, and CRLF/CR/LF line endings.
 */
export interface ParsedCsv {
  headers: string[];
  rows: string[][];
}

export const MAX_FILE_BYTES = 5 * 1024 * 1024;
export const PREVIEW_LIMIT = 100;

export function parseCsv(text: string): ParsedCsv {
  const clean = text.replace(/^\uFEFF/, "");
  const records: string[][] = [];
  let field = "";
  let record: string[] = [];
  let inQuotes = false;

  const endField = () => {
    record.push(field);
    field = "";
  };
  const endRecord = () => {
    endField();
    records.push(record);
    record = [];
  };

  for (let i = 0; i < clean.length; i += 1) {
    const char = clean[i]!;
    if (inQuotes) {
      if (char === '"') {
        if (clean[i + 1] === '"') {
          field += '"';
          i += 1;
        } else inQuotes = false;
      } else field += char;
      continue;
    }
    if (char === '"') {
      inQuotes = true;
      continue;
    }
    if (char === ",") {
      endField();
      continue;
    }
    if (char === "\r") {
      if (clean[i + 1] === "\n") i += 1;
      endRecord();
      continue;
    }
    if (char === "\n") {
      endRecord();
      continue;
    }
    field += char;
  }
  if (field.length > 0 || record.length > 0) endRecord();

  const nonEmpty = records.filter((r) => r.some((value) => value.trim() !== ""));
  if (nonEmpty.length === 0) return { headers: [], rows: [] };

  const headers = (nonEmpty[0] ?? []).map((h) => h.trim());
  return { headers, rows: nonEmpty.slice(1) };
}

export const SAMPLE_CSV = [
  "Date,Description,Amount,Type,Category,Payment Method",
  "2026-08-01,Monthly salary,98450,Income,Salary,Bank Transfer",
  "2026-08-02,Groceries at BigBasket,2340.50,Expense,Groceries,UPI",
  '2026-08-04,"Dinner, family",1890,Expense,Food,Card',
  "2026-08-06,Metro card recharge,600,Expense,Transport,UPI",
  "2026-08-07,Electricity bill,1425,Expense,Utilities,Bank Transfer",
  "",
].join("\n");
