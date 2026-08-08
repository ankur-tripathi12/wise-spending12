

# SpendWise — Foundation (Phases 1–4 Blueprint)

&nbsp;

No application screens are built yet.

&nbsp;

This document is the SOURCE OF TRUTH for the entire project. Every future screen, component, data operation, and feature MUST follow this structure.

&nbsp;

Do not add features, routes, components, data structures, or visual patterns outside this specification without explicit approval.

&nbsp;

==================================================

1. SITEMAP

==================================================

&nbsp;

/auth/login                 Login

/auth/register              Register

/auth/forgot-password       Password reset request

&nbsp;

/                           Dashboard (authenticated app home)

/transactions               Transactions list + search/filter/sort

/analytics                  Spending overview, categories, trends, income vs expense

/budgets                    Budget overview + performance + warnings

/insights                   Insights, alerts, unusual spending, recommendations

/import                     CSV upload → preview → validation → confirmation

/settings                   Profile + preferences

/settings/categories        Category management

/settings/preferences       Currency + account preferences

&nbsp;

IMPORTANT:

&nbsp;

- Unauthenticated visitors MUST be redirected to /auth/login.

- Authenticated users MUST NOT access /auth/* pages.

- Add/edit transaction MUST use a drawer on mobile and modal/drawer on desktop.

- Add/edit budget MUST use a drawer on mobile and modal/drawer on desktop.

- Do NOT create separate routes for add/edit forms.

- Do NOT create a marketing/landing page.

- Do NOT add additional navigation sections without explicit approval.

&nbsp;

The application should remain compact and focused.

&nbsp;

==================================================

2. NAVIGATION

==================================================

&nbsp;

DESKTOP:

&nbsp;

Use a fixed 240px left sidebar.

&nbsp;

Sidebar structure:

&nbsp;

SpendWise logo

----------------

Dashboard

Transactions

Analytics

Budgets

Insights

----------------

Import

Settings

&nbsp;

A slim top bar contains:

&nbsp;

LEFT:

- Current month selector

&nbsp;

RIGHT:

- User menu

- Profile

- Preferences

- Sign out

&nbsp;

Do not overload the top bar.

&nbsp;

MOBILE:

&nbsp;

Use a bottom navigation bar:

&nbsp;

Dashboard

Transactions

Analytics

Budgets

More

&nbsp;

"More" opens a sheet containing:

&nbsp;

- Insights

- Import

- Settings

- Profile

- Sign out

&nbsp;

The mobile top bar contains:

&nbsp;

- Month selector

- Compact add-transaction action

&nbsp;

TABLET:

&nbsp;

- Collapse sidebar into an icon rail where appropriate.

- Below 1024px, content grids should progressively collapse toward a single-column layout.

- Do not simply shrink the desktop interface.

&nbsp;

==================================================

3. DESIGN SYSTEM

==================================================

&nbsp;

The design system MUST be established before application screens are built.

&nbsp;

Tokens MUST live in:

&nbsp;

src/styles.css

&nbsp;

Use semantic design tokens consumed through Tailwind classes.

&nbsp;

DO NOT hardcode colors directly inside components.

&nbsp;

The visual identity must feel:

&nbsp;

- Minimal

- Mature

- Financial

- Trustworthy

- Calm

- Precise

- Modern

- Premium without being flashy

&nbsp;

This MUST NOT look like a generic AI-generated SaaS dashboard.

&nbsp;

DO NOT use:

&nbsp;

- Neon colors

- Purple/blue AI gradients

- Glassmorphism

- Glowing cards

- Excessive gradients

- Huge hero sections

- Floating decorative blobs

- Excessive rounded cards

- Excessive shadows

- "AI magic" visual effects

- Rainbow charts

- Decorative animations

- Oversized typography

- Generic AI/SaaS visual clichés

&nbsp;

The product should rely on:

&nbsp;

- Typography

- Whitespace

- Alignment

- Hierarchy

- Numbers

- Subtle borders

- Restrained color

- Functional interaction

&nbsp;

NOT decoration.

&nbsp;

--------------------------------------------------

3.1 COLOR SYSTEM

--------------------------------------------------

&nbsp;

Background:

- Warm off-white / light neutral

&nbsp;

Surface:

- White

&nbsp;

Elevated surface:

- Barely tinted neutral

&nbsp;

Primary text:

- Near-black charcoal

&nbsp;

Secondary text:

- Muted warm gray

&nbsp;

Tertiary text:

- Lighter neutral gray

&nbsp;

Border:

- Very subtle warm gray

&nbsp;

Primary accent:

- Single deep forest green

&nbsp;

Use forest green for:

- Primary actions

- Positive financial states

- Savings

- Healthy budget states where appropriate

&nbsp;

Red:

- Negative financial states

- Overspending

- Errors

- Destructive actions

&nbsp;

Amber:

- Warnings

- Approaching budget limits

- 80–100% budget utilization

&nbsp;

Do not introduce additional accent colors unless explicitly justified.

&nbsp;

The interface should still look visually complete even if most of the UI is neutral.

&nbsp;

--------------------------------------------------

3.2 DARK MODE

--------------------------------------------------

&nbsp;

The design-token architecture MUST support dark mode from the beginning.

&nbsp;

However:

&nbsp;

- LIGHT MODE is the only active/default product theme for the MVP.

- Do NOT spend Phase 1 building a complete dark-mode interface.

- Do NOT create separate dark-mode component variants.

- Tokens should be structured so dark mode can be added later without rewriting components.

&nbsp;

--------------------------------------------------

3.3 TYPOGRAPHY

--------------------------------------------------

&nbsp;

Use Inter Tight or a similar clean geometric grotesque.

&nbsp;

Prioritize:

&nbsp;

- Readability

- Clear hierarchy

- Compact headings

- Strong numerical hierarchy

- Comfortable body text

&nbsp;

All financial figures MUST use tabular numerals.

&nbsp;

Typography scale should cap at approximately 32px.

&nbsp;

The largest text on the application should be a dashboard financial statistic.

&nbsp;

Do NOT use oversized marketing-style headings.

&nbsp;

--------------------------------------------------

3.4 SPACING

--------------------------------------------------

&nbsp;

Use a consistent 4px base spacing system.

&nbsp;

Recommended section spacing:

&nbsp;

24px

32px

48px

&nbsp;

Page max width:

&nbsp;

1280px

&nbsp;

Page gutters:

&nbsp;

24–32px

&nbsp;

Maintain consistent alignment throughout the application.

&nbsp;

Do not introduce random spacing values without a reason.

&nbsp;

--------------------------------------------------

3.5 RADIUS

--------------------------------------------------

&nbsp;

Default radius:

&nbsp;

8px

&nbsp;

Inputs and badges:

&nbsp;

6px

&nbsp;

Do NOT use large pill-shaped cards.

&nbsp;

Pills should only be used where semantically appropriate, such as compact status/category indicators.

&nbsp;

--------------------------------------------------

3.6 SHADOWS

--------------------------------------------------

&nbsp;

Use one very soft shadow token.

&nbsp;

Shadows are allowed only for:

&nbsp;

- Modals

- Drawers

- Dropdowns

- Floating overlays

&nbsp;

Regular cards MUST use borders instead of shadows.

&nbsp;

--------------------------------------------------

3.7 MOTION

--------------------------------------------------

&nbsp;

Use subtle motion only where it improves usability.

&nbsp;

Allowed:

&nbsp;

- Hover transitions

- Modal entry

- Drawer entry

- Progress fills

&nbsp;

Duration:

&nbsp;

120–180ms ease-out

&nbsp;

Do NOT add:

&nbsp;

- Floating animations

- Decorative animations

- Continuous motion

- Excessive page transitions

- Animated background effects

&nbsp;

==================================================

4. REUSABLE COMPONENT INVENTORY

==================================================

&nbsp;

Create reusable components before application pages.

&nbsp;

IMPORTANT:

&nbsp;

There must be ONE implementation per component.

&nbsp;

Pages should compose existing components rather than recreating or restyling them.

&nbsp;

--------------------------------------------------

4.1 LAYOUT

--------------------------------------------------

&nbsp;

- AppShell

- Sidebar

- TopBar

- MobileNav

- MoreSheet

- PageHeader

- Section

- Card

&nbsp;

--------------------------------------------------

4.2 FINANCE COMPONENTS

--------------------------------------------------

&nbsp;

- StatBlock

- AmountText

- SummaryRow

- TransactionRow

- TransactionTable

- TransactionList

- CategoryBadge

- BudgetProgress

- InsightItem

- ChartContainer

&nbsp;

TransactionTable is for desktop.

&nbsp;

TransactionList is for mobile.

&nbsp;

Both must use the same underlying transaction data and shared transaction components wherever practical.

&nbsp;

--------------------------------------------------

4.3 STATES

--------------------------------------------------

&nbsp;

- EmptyState

- LoadingSkeleton

- ErrorState

- InlineFieldError

&nbsp;

Every major data-driven section MUST have appropriate:

&nbsp;

- Loading state

- Empty state

- Error state

&nbsp;

Do not use fake placeholder data to hide empty states.

&nbsp;

--------------------------------------------------

4.4 CONTROLS

--------------------------------------------------

&nbsp;

- Button

- IconButton

- Modal

- Drawer

- ConfirmDialog

- SearchInput

- FilterBar

- Select

- Dropdown

- MonthSelector

- DateField

- AmountField

- TypeToggle

- Tabs

- Toast

&nbsp;

Use a consistent variant system.

&nbsp;

Do not create page-specific button styles.

&nbsp;

==================================================

5. CHART SYSTEM

==================================================

&nbsp;

Use Recharts.

&nbsp;

Available chart types:

&nbsp;

- Line chart → spending trends

- Bar chart → monthly comparison / income vs expense

- Donut chart → category share

&nbsp;

Charts MUST use a shared configuration for:

&nbsp;

- Typography

- Axis formatting

- Currency formatting

- Tooltips

- Spacing

- Empty states

- Loading states

&nbsp;

Charts must be restrained and informative.

&nbsp;

DO NOT use:

&nbsp;

- 3D charts

- Rainbow palettes

- Excessive chart colors

- Decorative graphs

- Unnecessary chart animations

&nbsp;

Use color only to communicate meaning.

&nbsp;

==================================================

6. DATA MODEL

==================================================

&nbsp;

The database must use the following core entities.

&nbsp;

--------------------------------------------------

6.1 PROFILES

--------------------------------------------------

&nbsp;

profiles

&nbsp;

- id

- name

- currency

- created_at

- updated_at

&nbsp;

IMPORTANT:

&nbsp;

The authenticated user's email is owned by the authentication system.

&nbsp;

Do NOT store an independent email value in profiles.

&nbsp;

Authentication remains the source of truth for email.

&nbsp;

--------------------------------------------------

6.2 CATEGORIES

--------------------------------------------------

&nbsp;

categories

&nbsp;

- id

- user_id

- name

- type

- icon

- created_at

- updated_at

&nbsp;

type:

&nbsp;

INCOME

EXPENSE

&nbsp;

Each user receives a default category set during account creation.

&nbsp;

--------------------------------------------------

6.3 TRANSACTIONS

--------------------------------------------------

&nbsp;

transactions

&nbsp;

- id

- user_id

- type

- amount

- category_id

- description

- date

- payment_method

- created_at

- updated_at

&nbsp;

type:

&nbsp;

INCOME

EXPENSE

&nbsp;

payment_method:

&nbsp;

CASH

CARD

UPI

BANK_TRANSFER

OTHER