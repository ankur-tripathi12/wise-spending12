import { Panel, Section } from "@/components/layout/page-header";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { InlineFieldError } from "@/components/states/error-state";
import {
  DATE_FORMATS,
  IMPORT_FIELDS,
  TYPE_FROM_SIGN,
  type ColumnMap,
  type DateFormat,
  type ImportField,
} from "@/lib/import/mapping";

const NONE = "none";
const SIGN = "sign";

export function MappingPanel({
  headers,
  rows,
  map,
  dateFormat,
  onMapChange,
  onDateFormatChange,
}: {
  headers: string[];
  rows: string[][];
  map: ColumnMap;
  dateFormat: DateFormat;
  onMapChange: (field: ImportField, index: number) => void;
  onDateFormatChange: (format: DateFormat) => void;
}) {
  const sample = (index: number) => {
    if (index < 0) return null;
    const value = rows.find((row) => (row[index] ?? "").trim() !== "")?.[index];
    return value ? value.trim().slice(0, 32) : null;
  };

  return (
    <>
      <Section
        title="Map your columns"
        description={`${headers.length} columns detected in your file. Correct anything that looks wrong.`}
      >
        <Panel>
          <div className="grid gap-4 sm:grid-cols-2">
            {IMPORT_FIELDS.map((field) => {
              const value =
                field.key === "type" && map.type === TYPE_FROM_SIGN
                  ? SIGN
                  : map[field.key] >= 0
                    ? String(map[field.key])
                    : NONE;
              const example = sample(map[field.key]);
              const missing = field.required && map[field.key] === -1 && value !== SIGN;
              return (
                <div key={field.key}>
                  <Label htmlFor={`map-${field.key}`} className="text-xs">
                    {field.label}
                    {field.required ? (
                      <span className="ml-1 text-subtle-foreground">(required)</span>
                    ) : (
                      <span className="ml-1 text-subtle-foreground">(optional)</span>
                    )}
                  </Label>
                  <Select
                    value={value}
                    onValueChange={(next) =>
                      onMapChange(
                        field.key,
                        next === NONE ? -1 : next === SIGN ? TYPE_FROM_SIGN : Number(next),
                      )
                    }
                  >
                    <SelectTrigger id={`map-${field.key}`} className="mt-1.5">
                      <SelectValue placeholder="Not mapped" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={NONE}>Not mapped</SelectItem>
                      {field.key === "type" ? (
                        <SelectItem value={SIGN}>From amount sign (− expense, + income)</SelectItem>
                      ) : null}
                      {headers.map((header, index) => (
                        <SelectItem key={`${header}-${index}`} value={String(index)}>
                          {header || `Column ${index + 1}`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {example ? (
                    <p className="mt-1 truncate text-xs text-muted-foreground">
                      Example: <span className="text-foreground">{example}</span>
                    </p>
                  ) : null}
                  {missing ? (
                    <InlineFieldError message={`Choose the ${field.label.toLowerCase()} column.`} />
                  ) : null}
                </div>
              );
            })}
          </div>
        </Panel>
      </Section>

      <Section
        title="Date format"
        description="Only change this if your dates are being read incorrectly."
      >
        <Panel>
          <div className="max-w-sm">
            <Label htmlFor="date-format" className="text-xs">
              How dates are written in your file
            </Label>
            <Select
              value={dateFormat}
              onValueChange={(next) => onDateFormatChange(next as DateFormat)}
            >
              <SelectTrigger id="date-format" className="mt-1.5">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DATE_FORMATS.map((format) => (
                  <SelectItem key={format.value} value={format.value}>
                    {format.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="mt-2 text-xs text-muted-foreground">
              Dates like 2026-08-08 are always read correctly. Dates like 08/08/2026 are flagged
              when day and month can't be told apart.
            </p>
          </div>
        </Panel>
      </Section>
    </>
  );
}
