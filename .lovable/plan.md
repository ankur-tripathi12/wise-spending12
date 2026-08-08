# SpendWise — Foundation (Phases 1–4 Blueprint)

No screens are built yet. This document is the source of truth for everything that follows.

## 1. Sitemap

```text
/auth/login                 Login
/auth/register              Register
/auth/forgot-password       Password reset request

/                           Dashboard (app home, authenticated)
/transactions               List + search/filter/sort; add/edit via drawer
/analytics                  Spending overview, categories, trends, income vs expense
/budgets                    Budget overview + performance + warnings
/insights                   Insights, alerts, unusual spending, recommendations
/import                     CSV upload -> preview -> validation -> confirm (one route, stepped)
/settings                   Profile
/settings/categories        Category management
/settings/preferences       Currency, account settings
```

No marketing/landing page. Unauthenticated visitors are redirected to `/auth/login`.
Add/edit transaction and budget are drawers (mobile) / modals (desktop), not routes — keeps list context.

## 2. Navigation

Desktop: fixed left sidebar (240px) — logo, then Dashboard / Transactions / Analytics / Budgets / Insights, a divider, then Import / Settings. Slim top bar holds the current month selector on the left and the user menu (profile, preferences, sign out) on the right.

Mobile: bottom tab bar — Dashboard, Transactions, Analytics, Budgets, More. "More" opens a sheet with Insights, Import, Settings, profile, sign out. Top bar keeps the month selector and a compact add-transaction action.

Tablet: sidebar collapses to icon rail; content grid drops to a single column below 1024px.

## 3. Design system

Tokens live in `src/styles.css` (oklch), consumed only through semantic Tailwind classes. No hardcoded colors in components.

- Background: warm off-white. Surface: white. Elevated surface: barely-tinted neutral.
- Text: near-black charcoal (primary), muted warm gray (secondary), lighter gray (tertiary/labels).
- Border: very subtle warm gray; hairline 1px everywhere, no heavy dividers.
- Accent: single deep forest green (primary actions, positive/savings states).
- Semantic only: red for negative/overspend/destructive, amber for warnings and 80–100% budget usage.
- Dark mode: same structure, deep neutral charcoal background, green retuned for contrast.
- Radius: 8px default, 6px for inputs/badges. No pill cards, no large rounding.
- Shadows: one very soft shadow token for modals/drawers/dropdowns only. Cards use borders, not shadows.
- Type: Inter Tight (or similar geometric grotesque) for UI; tabular-nums variant for all figures. Scale caps at ~32px — the largest number on screen is a dashboard stat, not a hero.
- Spacing: 4px base, sections separated by 24/32/48. Page max width 1280px with 24–32px gutters.
- Motion: 120–180ms ease-out on hover, modal/drawer entry, progress fills. Nothing else animates.
- Currency formatting goes through one shared `formatCurrency` helper driven by the user's currency setting.

## 4. Reusable component inventory

Layout: `AppShell`, `Sidebar`, `TopBar`, `MobileNav`, `MoreSheet`, `PageHeader` (title, description, actions), `Section` (heading + optional action + content), `Card`.

Finance primitives: `StatBlock` (label, value, delta, trend), `AmountText` (signed, colored, tabular), `SummaryRow`, `TransactionRow`, `TransactionTable` (desktop) + `TransactionList` (mobile), `CategoryBadge` (icon + name), `BudgetProgress` (bar with ok/warn/over states), `InsightItem` (severity, headline, supporting figure), `ChartContainer` (title, legend, empty/loading states).

States: `EmptyState`, `LoadingSkeleton`, `ErrorState`, `InlineFieldError`.

Controls: `Button` (primary/secondary/ghost/destructive), `IconButton`, `Modal`, `Drawer`, `ConfirmDialog`, `SearchInput`, `FilterBar`, `Select`/`Dropdown`, `MonthSelector`, `DateField`, `AmountField`, `TypeToggle` (income/expense), `Tabs`, `Toast` (sonner).

Charts (Recharts, restrained): line (trend), bar (monthly / income vs expense), donut (category share) — all sharing one axis/tooltip/format config.

Rule: one implementation per component; pages compose, never re-style.

## 5. Data model

```text
profiles      id(=auth user) · name · email · currency · created_at
categories    id · user_id · name · type(INCOME|EXPENSE) · icon · created_at
transactions  id · user_id · type(INCOME|EXPENSE) · amount(numeric 12,2) ·
              category_id · description · date · payment_method · created_at
budgets       id · user_id · category_id · amount · month(1-12) · year
              unique(user_id, category_id, month, year)
```

Enums: `transaction_type`, `payment_method` (CASH, CARD, UPI, BANK_TRANSFER, OTHER). One `transactions` table for income and expenses. Every table: RLS scoped to `auth.uid()`, plus explicit grants. New users get a default category set on signup.

## 6. Application architecture

- TanStack Start file routes; `_authenticated` layout gate wraps app routes, `/auth/*` public.
- Lovable Cloud (Postgres + auth) for persistence; email/password auth.
- Reads via TanStack Query hooks (`useTransactions`, `useBudgets`, `useCategories`, `useMonthlySummary`), writes via mutations with invalidation. Server functions for aggregation-heavy reads.
- Derived intelligence in pure functions under `src/lib/insights/` (MoM comparison, budget utilization, daily rate, month-end forecast, outlier detection via category mean/σ, category concentration) — unit-testable, no AI dependency initially.
- Structure: `src/components/{layout,ui,finance,charts}`, `src/features/{transactions,budgets,analytics,insights,import}`, `src/lib/{format,insights,csv}`, `src/hooks`.

## 7. Implementation phases

1. Design tokens + shell + component library (rendered on a components preview, not real pages)
2. Cloud enable, schema + RLS + default categories + seed data for one demo month
3. Routing skeleton with real navigation and empty states
4. Authentication (login, register, forgot password, route gate)
5. Dashboard
6. Transactions (list, filters, add/edit/delete)
7. Budgets
8. Analytics
9. Insights engine
10. CSV import (upload, mapping, validation, preview, commit)
11. Polish: responsive passes, validation, keyboard access, SEO metadata, publish prep

## Open questions before Phase 1

- Default currency: INR (examples suggest ₹) — confirm.
- Dark mode: ship in the token system from day one, or light-only first?
- Demo data: seed a realistic month so screens aren't empty before CSV import exists — assumed yes.

Approve and I start with Phase 1 (tokens + component system) only.
