import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/layout/page-header";
import { InlineFieldError } from "@/components/states/error-state";
import { MAX_FILE_BYTES, SAMPLE_CSV, parseCsv, type ParsedCsv } from "@/lib/import/csv";

const MAX_MB = Math.round(MAX_FILE_BYTES / (1024 * 1024));

function downloadSample() {
  const blob = new Blob([SAMPLE_CSV], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "spendwise-sample.csv";
  link.click();
  URL.revokeObjectURL(url);
}

export function UploadPanel({
  onParsed,
}: {
  onParsed: (fileName: string, parsed: ParsedCsv) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | undefined>(undefined);
  const [busy, setBusy] = useState(false);

  const handleFile = async (file: File | undefined) => {
    setError(undefined);
    if (!file) {
      setError("Choose a CSV file to continue.");
      return;
    }
    const isCsv = file.name.toLowerCase().endsWith(".csv") || file.type === "text/csv";
    if (!isCsv) {
      setError("Only CSV files can be imported.");
      return;
    }
    if (file.size === 0) {
      setError("This file is empty.");
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setError(`This file is larger than ${MAX_MB} MB. Split it into smaller files.`);
      return;
    }

    setBusy(true);
    try {
      const text = await file.text();
      const parsed = parseCsv(text);
      if (parsed.headers.length === 0 || parsed.rows.length === 0) {
        setError(
          "This file couldn't be processed. It needs a header row and at least one transaction.",
        );
        return;
      }
      onParsed(file.name, parsed);
    } catch {
      setError("This file couldn't be processed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Panel>
      <p className="text-sm font-medium">Upload a CSV file to begin.</p>
      <p className="mt-1 max-w-prose text-xs text-muted-foreground">
        Any column names work — you'll map them to SpendWise fields in the next step. Nothing is
        saved until you confirm the import.
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <input
          ref={inputRef}
          id="csv-file"
          type="file"
          accept=".csv,text/csv"
          className="sr-only"
          onChange={(event) => {
            void handleFile(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
        <Button type="button" disabled={busy} onClick={() => inputRef.current?.click()}>
          {busy ? "Reading file…" : "Choose CSV file"}
        </Button>
        <Button type="button" variant="outline" onClick={downloadSample}>
          Download sample CSV
        </Button>
      </div>

      <InlineFieldError message={error} />

      <dl className="mt-5 grid gap-1 border-t border-border pt-4 text-xs text-muted-foreground">
        <div className="flex gap-2">
          <dt className="w-28 shrink-0 text-subtle-foreground">Accepted</dt>
          <dd>.csv files up to {MAX_MB} MB</dd>
        </div>
        <div className="flex gap-2">
          <dt className="w-28 shrink-0 text-subtle-foreground">Required</dt>
          <dd>Date, amount, type and category</dd>
        </div>
        <div className="flex gap-2">
          <dt className="w-28 shrink-0 text-subtle-foreground">Optional</dt>
          <dd>Description and payment method</dd>
        </div>
      </dl>
    </Panel>
  );
}
