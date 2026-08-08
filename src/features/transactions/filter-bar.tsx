import { SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Label } from "@/components/ui/label";
import { PAYMENT_METHODS, type Category } from "@/lib/finance/types";

export interface Filters {
  type: "ALL" | "INCOME" | "EXPENSE";
  categoryId: "ALL" | string;
  method: "ALL" | string;
}

export const DEFAULT_FILTERS: Filters = { type: "ALL", categoryId: "ALL", method: "ALL" };

export function activeFilterCount(filters: Filters): number {
  return [filters.type, filters.categoryId, filters.method].filter((v) => v !== "ALL").length;
}

function Controls({
  filters,
  onChange,
  categories,
}: {
  filters: Filters;
  onChange: (filters: Filters) => void;
  categories: Category[];
}) {
  const visibleCategories =
    filters.type === "ALL" ? categories : categories.filter((c) => c.type === filters.type);

  return (
    <>
      <div className="space-y-1">
        <Label className="text-xs text-muted-foreground sm:sr-only">Type</Label>
        <Select
          value={filters.type}
          onValueChange={(type) =>
            onChange({ ...filters, type: type as Filters["type"], categoryId: "ALL" })
          }
        >
          <SelectTrigger className="h-9 w-full sm:w-[8.5rem]" aria-label="Filter by type">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All types</SelectItem>
            <SelectItem value="INCOME">Income</SelectItem>
            <SelectItem value="EXPENSE">Expense</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1">
        <Label className="text-xs text-muted-foreground sm:sr-only">Category</Label>
        <Select
          value={filters.categoryId}
          onValueChange={(categoryId) => onChange({ ...filters, categoryId })}
        >
          <SelectTrigger className="h-9 w-full sm:w-[11rem]" aria-label="Filter by category">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All categories</SelectItem>
            {visibleCategories.map((category) => (
              <SelectItem key={category.id} value={category.id}>
                {category.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1">
        <Label className="text-xs text-muted-foreground sm:sr-only">Payment method</Label>
        <Select value={filters.method} onValueChange={(method) => onChange({ ...filters, method })}>
          <SelectTrigger className="h-9 w-full sm:w-[10rem]" aria-label="Filter by payment method">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All methods</SelectItem>
            {PAYMENT_METHODS.map((method) => (
              <SelectItem key={method.value} value={method.value}>
                {method.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </>
  );
}

/** Inline on desktop, compact sheet on mobile. */
export function FilterBar({
  filters,
  onChange,
  categories,
}: {
  filters: Filters;
  onChange: (filters: Filters) => void;
  categories: Category[];
}) {
  const count = activeFilterCount(filters);

  return (
    <>
      <div className="hidden items-end gap-2 sm:flex">
        <Controls filters={filters} onChange={onChange} categories={categories} />
        {count > 0 ? (
          <Button variant="ghost" size="sm" onClick={() => onChange(DEFAULT_FILTERS)}>
            Clear
          </Button>
        ) : null}
      </div>

      <div className="sm:hidden">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" size="sm" className="h-9 w-full justify-center">
              <SlidersHorizontal className="mr-2 size-4" />
              Filters{count > 0 ? ` (${count})` : ""}
            </Button>
          </SheetTrigger>
          <SheetContent
            side="bottom"
            className="space-y-4 p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]"
          >
            <SheetHeader className="text-left">
              <SheetTitle className="text-base">Filters</SheetTitle>
            </SheetHeader>
            <Controls filters={filters} onChange={onChange} categories={categories} />
            {count > 0 ? (
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => onChange(DEFAULT_FILTERS)}
              >
                Clear filters
              </Button>
            ) : null}
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
}
