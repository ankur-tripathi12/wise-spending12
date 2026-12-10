import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Panel } from "@/components/layout/page-header";
import { EmptyState } from "@/components/states/empty-state";
import { LoadingRows } from "@/components/states/loading-state";
import { ErrorState, InlineFieldError } from "@/components/states/error-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { TypeToggle } from "@/components/controls/type-toggle";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  CategoryInUseError,
  useCategories,
  useDeleteCategory,
  useSaveCategory,
} from "@/hooks/use-finance";
import type { Category, TransactionType } from "@/lib/finance/types";

export const Route = createFileRoute("/_authenticated/settings/categories")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Categories — SpendWise" },
      {
        name: "description",
        content: "Create, rename and remove the income and expense categories you use.",
      },
      { property: "og:title", content: "Categories — SpendWise" },
      { property: "og:description", content: "Manage SpendWise income and expense categories." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CategoriesSettings,
});

interface Draft {
  id?: string;
  name: string;
  type: TransactionType;
}

function CategoriesSettings() {
  const { data, isPending, isError, refetch } = useCategories();
  const saveCategory = useSaveCategory();
  const deleteCategory = useDeleteCategory();
  const isMobile = useIsMobile();

  const [draft, setDraft] = useState<Draft | null>(null);
  const [nameError, setNameError] = useState<string>();
  const [pendingDelete, setPendingDelete] = useState<Category | null>(null);

  const categories = data ?? [];

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!draft) return;
    const name = draft.name.trim();
    if (!name) {
      setNameError("Enter a category name.");
      return;
    }
    const clash = categories.some(
      (c) =>
        c.id !== draft.id && c.type === draft.type && c.name.toLowerCase() === name.toLowerCase(),
    );
    if (clash) {
      setNameError("You already have a category with this name.");
      return;
    }
    setNameError(undefined);
    saveCategory.mutate(
      { ...(draft.id ? { id: draft.id } : {}), name, type: draft.type },
      {
        onSuccess: () => {
          toast.success(draft.id ? "Category renamed" : "Category added");
          setDraft(null);
        },
        onError: () => toast.error("Couldn't save this category. Please try again."),
      },
    );
  };

  const confirmDelete = () => {
    if (!pendingDelete) return;
    const category = pendingDelete;
    deleteCategory.mutate(category.id, {
      onSuccess: () => {
        toast.success(`${category.name} deleted`);
        setPendingDelete(null);
      },
      onError: (error) => {
        if (error instanceof CategoryInUseError) {
          const parts = [
            error.transactions > 0
              ? `${error.transactions} transaction${error.transactions === 1 ? "" : "s"}`
              : null,
            error.budgets > 0 ? `${error.budgets} budget${error.budgets === 1 ? "" : "s"}` : null,
          ].filter(Boolean);
          toast.error(`${category.name} is still used by ${parts.join(" and ")}.`, {
            description: "Move or remove those records first, or rename this category instead.",
          });
        } else {
          toast.error("Couldn't delete this category. Please try again.");
        }
        setPendingDelete(null);
      },
    });
  };

  if (isPending) return <LoadingRows rows={6} />;
  if (isError) return <ErrorState onRetry={() => void refetch()} />;

  const groups: { title: string; type: TransactionType; items: Category[] }[] = [
    { title: "Income", type: "INCOME", items: categories.filter((c) => c.type === "INCOME") },
    { title: "Expense", type: "EXPENSE", items: categories.filter((c) => c.type === "EXPENSE") },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">
          Categories organise every transaction and budget. A category in use can be renamed, but
          not deleted.
        </p>
        <Button
          size="sm"
          onClick={() => setDraft({ name: "", type: "EXPENSE" })}
          className="gap-1.5"
        >
          <Plus className="size-4" /> Add category
        </Button>
      </div>

      {categories.length === 0 ? (
        <EmptyState
          title="No categories yet"
          description="Add your first category to start organising transactions."
          compact
          action={
            <Button size="sm" onClick={() => setDraft({ name: "", type: "EXPENSE" })}>
              Add category
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {groups.map((group) => (
            <Panel key={group.type}>
              <h3 className="mb-2 text-sm font-semibold tracking-tight">{group.title}</h3>
              {group.items.length === 0 ? (
                <p className="py-2 text-xs text-muted-foreground">
                  No {group.title.toLowerCase()} categories yet.
                </p>
              ) : (
                <ul className="divide-y divide-border">
                  {group.items.map((category) => (
                    <li key={category.id} className="flex items-center justify-between gap-2 py-2">
                      <span className="truncate text-sm">{category.name}</span>
                      <span className="flex shrink-0 items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-8"
                          aria-label={`Rename ${category.name}`}
                          onClick={() =>
                            setDraft({
                              id: category.id,
                              name: category.name,
                              type: category.type,
                            })
                          }
                        >
                          <Pencil className="size-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-8 text-negative hover:text-negative"
                          aria-label={`Delete ${category.name}`}
                          onClick={() => setPendingDelete(category)}
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          ))}
        </div>
      )}

      <Sheet
        open={draft !== null}
        onOpenChange={(open) => {
          if (!open) {
            setDraft(null);
            setNameError(undefined);
          }
        }}
      >
        <SheetContent
          side={isMobile ? "bottom" : "right"}
          className={isMobile ? "rounded-t-xl" : "w-full sm:max-w-sm"}
        >
          <SheetHeader className="text-left">
            <SheetTitle className="text-base">
              {draft?.id ? "Rename category" : "Add category"}
            </SheetTitle>
            <SheetDescription>
              {draft?.id
                ? "Existing transactions and budgets keep using this category."
                : "Choose whether this category is for income or expenses."}
            </SheetDescription>
          </SheetHeader>

          <form className="mt-4 space-y-4" onSubmit={submit}>
            {draft?.id ? null : (
              <div>
                <Label>Type</Label>
                <div className="mt-1.5">
                  <TypeToggle
                    value={draft?.type ?? "EXPENSE"}
                    onChange={(type) => setDraft((prev) => (prev ? { ...prev, type } : prev))}
                  />
                </div>
              </div>
            )}
            <div>
              <Label htmlFor="category-name">Name</Label>
              <Input
                id="category-name"
                autoFocus
                value={draft?.name ?? ""}
                onChange={(event) =>
                  setDraft((prev) => (prev ? { ...prev, name: event.target.value } : prev))
                }
                placeholder="e.g. Groceries"
                className="mt-1.5"
                aria-invalid={nameError ? true : undefined}
                aria-describedby={nameError ? "category-name-error" : undefined}
              />
              <InlineFieldError id="category-name-error" message={nameError} />
            </div>
            <div className="flex gap-2">
              <Button type="submit" size="sm" disabled={saveCategory.isPending}>
                {saveCategory.isPending ? "Saving…" : draft?.id ? "Save changes" : "Add category"}
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={() => setDraft(null)}>
                Cancel
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>

      <AlertDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {pendingDelete?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              This only works while nothing uses the category. Transactions and budgets are never
              deleted along with it.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} disabled={deleteCategory.isPending}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
