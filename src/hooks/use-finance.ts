import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

import type { TransactionView } from "@/components/finance/transaction-row";
import type { Budget, Category, PaymentMethod, TransactionType } from "@/lib/finance/types";
import { monthlyTotals, type MonthlyTotal } from "@/lib/finance/analytics";
import { monthRange } from "@/lib/format";
import type { ExistingTransaction } from "@/lib/import/validate";

const UNCATEGORISED = "Uncategorised";

interface TransactionRowShape {
  id: string;
  user_id: string;
  type: TransactionType;
  amount: number | string;
  category_id: string | null;
  description: string;
  date: string;
  payment_method: PaymentMethod;
  created_at: string;
  categories: { name: string } | null;
}

/** Every income/expense inside the given month, newest first. */
export function useTransactions(month: number, year: number) {
  const { from, to } = monthRange(month, year);
  return useQuery({
    queryKey: ["transactions", year, month],
    queryFn: async (): Promise<TransactionView[]> => {
      const { data, error } = await supabase
        .from("transactions")
        .select(
          "id, user_id, type, amount, category_id, description, date, payment_method, created_at, categories(name)",
        )
        .gte("date", from)
        .lte("date", to)
        .order("date", { ascending: false })
        .order("created_at", { ascending: false });
      if (error) throw error;
      return ((data ?? []) as unknown as TransactionRowShape[]).map((row) => ({
        id: row.id,
        user_id: row.user_id,
        type: row.type,
        amount: Number(row.amount),
        category_id: row.category_id,
        description: row.description,
        date: row.date,
        payment_method: row.payment_method,
        created_at: row.created_at,
        categoryName: row.categories?.name ?? UNCATEGORISED,
      }));
    },
  });
}

export interface BudgetView extends Budget {
  categoryName: string;
}

/** Budgets configured for the given month. */
export function useBudgets(month: number, year: number) {
  return useQuery({
    queryKey: ["budgets", year, month],
    queryFn: async (): Promise<BudgetView[]> => {
      const { data, error } = await supabase
        .from("budgets")
        .select("id, user_id, category_id, amount, month, year, categories(name)")
        .eq("month", month)
        .eq("year", year);
      if (error) throw error;
      return (
        (data ?? []) as unknown as (Omit<Budget, "amount"> & {
          amount: number | string;
          categories: { name: string } | null;
        })[]
      ).map((row) => ({
        id: row.id,
        user_id: row.user_id,
        category_id: row.category_id,
        amount: Number(row.amount),
        month: row.month,
        year: row.year,
        categoryName: row.categories?.name ?? UNCATEGORISED,
      }));
    },
  });
}

/**
 * Income/expense totals per month for the `months` calendar months ending with
 * the selected one. Only months that contain data come back — nothing is
 * fabricated for gaps.
 */
export function useMonthlyHistory(month: number, year: number, months = 6) {
  const startMonthIndex = year * 12 + (month - 1) - (months - 1);
  const startYear = Math.floor(startMonthIndex / 12);
  const startMonth = (startMonthIndex % 12) + 1;
  const from = monthRange(startMonth, startYear).from;
  const to = monthRange(month, year).to;

  return useQuery({
    queryKey: ["transactions", "history", from, to],
    queryFn: async (): Promise<MonthlyTotal[]> => {
      const { data, error } = await supabase
        .from("transactions")
        .select("type, amount, date")
        .gte("date", from)
        .lte("date", to);
      if (error) throw error;
      return monthlyTotals(
        ((data ?? []) as { type: TransactionType; amount: number | string; date: string }[]).map(
          (row) => ({ type: row.type, amount: Number(row.amount), date: row.date }),
        ),
      );
    },
  });
}

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: async (): Promise<Category[]> => {
      const { data, error } = await supabase
        .from("categories")
        .select("id, user_id, name, type, icon")
        .order("name");
      if (error) throw error;
      return (data ?? []) as Category[];
    },
  });
}

export interface TransactionInput {
  id?: string;
  type: TransactionType;
  amount: number;
  category_id: string;
  description: string;
  date: string;
  payment_method: PaymentMethod;
}

/** Anything that changes transactions also changes budgets-derived figures. */
function useFinanceInvalidation() {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: ["transactions"] });
    void queryClient.invalidateQueries({ queryKey: ["budgets"] });
  };
}

/** Create when no id is supplied, update when there is one. */
export function useSaveTransaction() {
  const invalidate = useFinanceInvalidation();
  return useMutation({
    mutationFn: async ({ id, ...values }: TransactionInput) => {
      if (id) {
        const { error } = await supabase.from("transactions").update(values).eq("id", id);
        if (error) throw error;
        return;
      }
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) throw new Error("Not signed in");
      const { error } = await supabase
        .from("transactions")
        .insert({ ...values, user_id: auth.user.id });
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}

export function useDeleteTransaction() {
  const invalidate = useFinanceInvalidation();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("transactions").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}

export interface BudgetInput {
  id?: string;
  category_id: string;
  amount: number;
  month: number;
  year: number;
}

/** Raised when the unique(user_id, category_id, month, year) constraint trips. */
export class DuplicateBudgetError extends Error {
  constructor() {
    super("Duplicate budget");
    this.name = "DuplicateBudgetError";
  }
}

/** Create when no id is supplied, update when there is one. */
export function useSaveBudget() {
  const invalidate = useFinanceInvalidation();
  return useMutation({
    mutationFn: async ({ id, ...values }: BudgetInput) => {
      if (id) {
        const { error } = await supabase.from("budgets").update(values).eq("id", id);
        if (error) throw error.code === "23505" ? new DuplicateBudgetError() : error;
        return;
      }
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) throw new Error("Not signed in");
      const { error } = await supabase.from("budgets").insert({ ...values, user_id: auth.user.id });
      if (error) throw error.code === "23505" ? new DuplicateBudgetError() : error;
    },
    onSuccess: invalidate,
  });
}

export function useDeleteBudget() {
  const invalidate = useFinanceInvalidation();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("budgets").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}

/** Existing transactions inside a date range — used for import duplicate checks. */
export function useTransactionsInRange(from: string | null, to: string | null) {
  return useQuery({
    enabled: Boolean(from && to),
    queryKey: ["transactions", "range", from, to],
    queryFn: async (): Promise<ExistingTransaction[]> => {
      const { data, error } = await supabase
        .from("transactions")
        .select("date, amount, type, category_id")
        .gte("date", from!)
        .lte("date", to!);
      if (error) throw error;
      return (
        (data ?? []) as {
          date: string;
          amount: number | string;
          type: TransactionType;
          category_id: string | null;
        }[]
      ).map((row) => ({
        date: row.date,
        amount: Number(row.amount),
        type: row.type,
        category_id: row.category_id,
      }));
    },
  });
}

export interface ImportRowInput {
  type: TransactionType;
  amount: number;
  category_id: string;
  description: string;
  date: string;
  payment_method: PaymentMethod;
}

const IMPORT_CHUNK = 200;

/**
 * Inserts validated rows in chunks under the signed-in user's id. Ownership and
 * timestamps always come from the app, never from the CSV.
 */
export function useImportTransactions() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (rows: ImportRowInput[]): Promise<{ inserted: number }> => {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) throw new Error("Not signed in");
      const userId = auth.user.id;
      let inserted = 0;
      for (let index = 0; index < rows.length; index += IMPORT_CHUNK) {
        const chunk = rows.slice(index, index + IMPORT_CHUNK).map((row) => ({
          type: row.type,
          amount: row.amount,
          category_id: row.category_id,
          description: row.description,
          date: row.date,
          payment_method: row.payment_method,
          user_id: userId,
        }));
        const { error } = await supabase.from("transactions").insert(chunk);
        if (error) {
          const failure = new Error(error.message) as Error & { inserted?: number };
          failure.inserted = inserted;
          throw failure;
        }
        inserted += chunk.length;
      }
      return { inserted };
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["transactions"] });
      void queryClient.invalidateQueries({ queryKey: ["budgets"] });
      void queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
  });
}

export interface CategoryInput {
  id?: string;
  name: string;
  type: TransactionType;
}

/** Raised when a category still has transactions or budgets attached. */
export class CategoryInUseError extends Error {
  constructor(
    readonly transactions: number,
    readonly budgets: number,
  ) {
    super("Category in use");
    this.name = "CategoryInUseError";
  }
}

export function useSaveCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, name, type }: CategoryInput) => {
      if (id) {
        const { error } = await supabase.from("categories").update({ name }).eq("id", id);
        if (error) throw error;
        return;
      }
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) throw new Error("Not signed in");
      const { error } = await supabase
        .from("categories")
        .insert({ name, type, user_id: auth.user.id });
      if (error) throw error;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["categories"] });
      void queryClient.invalidateQueries({ queryKey: ["transactions"] });
      void queryClient.invalidateQueries({ queryKey: ["budgets"] });
    },
  });
}

/**
 * Deletes only when nothing references the category, so transactions and
 * budgets can never be silently orphaned.
 */
export function useDeleteCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const [transactions, budgets] = await Promise.all([
        supabase
          .from("transactions")
          .select("id", { count: "exact", head: true })
          .eq("category_id", id),
        supabase.from("budgets").select("id", { count: "exact", head: true }).eq("category_id", id),
      ]);
      if (transactions.error) throw transactions.error;
      if (budgets.error) throw budgets.error;
      const usedByTransactions = transactions.count ?? 0;
      const usedByBudgets = budgets.count ?? 0;
      if (usedByTransactions > 0 || usedByBudgets > 0) {
        throw new CategoryInUseError(usedByTransactions, usedByBudgets);
      }
      const { error } = await supabase.from("categories").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
  });
}
