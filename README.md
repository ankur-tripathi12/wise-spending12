# SpendWise — Personal Finance & Spending Intelligence

> A full-stack personal finance application that helps users track transactions, manage budgets, understand spending patterns, and generate explainable financial insights.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-SpendWise-245C43)](YOUR_LIVE_URL)
[![GitHub](https://img.shields.io/badge/GitHub-Repository-181717?logo=github)](YOUR_GITHUB_URL)

---

## Overview

SpendWise is a personal finance management application built around a simple idea:

**Tracking expenses is not enough. Users should be able to understand what their spending means.**

The application combines transaction management, category-based budgets, financial analytics, CSV import, and a deterministic insights engine to help users identify spending patterns, budget overruns, unusual transactions, savings-rate changes, and projected month-end spending.

The project focuses on:

- Clean and minimal user experience
- Accurate financial calculations
- Explainable spending intelligence
- Secure user-specific data
- Responsive desktop and mobile interfaces
- Reliable CSV data ingestion
- Reusable component architecture

---

## Features

### Transaction Management

- Add, edit, and delete income and expense transactions
- Categorize transactions
- Track payment methods
- Search transactions
- Filter by transaction type, category, and payment method
- Sort by date, amount, and category
- Monthly transaction context
- Responsive desktop table and mobile transaction list
- Input validation and product-level error handling

### Budget Management

- Create monthly category budgets
- Edit and delete budgets
- Track budget utilization
- Automatic budget status indicators:
  - Green — below 80%
  - Amber — 80–100%
  - Red — over budget
- Remaining and overspent amount calculation
- Categories without an assigned budget
- Duplicate budget prevention
- Budget changes reflected across Dashboard and Insights

### Spending Analytics

- Income vs expenses
- Savings calculation
- Savings rate
- Cumulative spending trends
- Category spending distribution
- Monthly spending history
- Budget vs actual spending
- Largest transactions
- Month-to-date comparisons
- Spending concentration analysis

### Spending Intelligence

SpendWise uses deterministic and explainable calculations rather than relying on an opaque AI model.

The insights engine identifies:

- Month-over-month spending changes
- Savings-rate changes
- Budget utilization
- Budget overspending
- Average daily spending
- Month-end spending forecasts
- Category concentration
- Unusual transactions
- High-spending categories

The same financial calculation logic is shared across the Dashboard, Analytics, and Insights sections to keep figures consistent.

### CSV Import

SpendWise supports importing existing financial records through CSV files.

The importer provides:

- Automatic column mapping
- User-adjustable column mapping
- Multiple date format options
- Income/expense type detection
- Category mapping
- Payment-method normalization
- Row-level validation
- Duplicate detection
- In-file duplicate detection
- Import preview
- Batch insertion
- Partial-failure reporting
- No database writes before confirmation

The complete CSV file is validated even though the UI preview is intentionally limited to a manageable number of rows.

---

## Security

SpendWise uses PostgreSQL Row Level Security (RLS) to isolate user data.

Security considerations include:

- Every user-owned record is scoped to the authenticated user.
- CSV files cannot provide or override `user_id`.
- Server-controlled timestamps are not taken from CSV input.
- Database access is protected by RLS policies.
- Users cannot access another user's transactions, budgets, categories, or profile.
- Authentication routes are protected using an authenticated application gate.

The security model was tested using multiple authenticated accounts, including a hostile CSV containing another user's identifiers.

The imported records were still assigned exclusively to the authenticated user, and cross-user database queries were correctly isolated by RLS.

---

## Architecture

```text
                    SpendWise
                        │
                Authentication
                        │
                    App Shell
                        │
       ┌────────────────┼────────────────┐
       │                │                │
 Transactions        Budgets          CSV Import
       │                │                │
       └────────────────┼────────────────┘
                        │
                Financial Logic
                        │
       ┌────────────────┼────────────────┐
       │                │                │
   Dashboard        Analytics        Insights
                        │
                    PostgreSQL
                        │
                       RLS
```
##The General Processing Flow is:
```

Transactions
      │
      ▼
Normalized Financial Data
      │
      ▼
Shared Financial Calculations
      │
      ├──────────────┬──────────────┬──────────────┐
      ▼              ▼              ▼              ▼
 Month-over-      Budget        Forecasts       Outlier
 Month Change     Analysis                       Detection
      │              │              │              │
      └──────────────┴──────────────┴──────────────┘
                            │
                            ▼
                         Insights
```
The core database entities are 
```
profiles
├── id
├── name
├── email
├── currency
└── created_at

categories
├── id
├── user_id
├── name
├── type
├── icon
└── created_at

transactions
├── id
├── user_id
├── type
├── amount
├── category_id
├── description
├── date
├── payment_method
└── created_at

budgets
├── id
├── user_id
├── category_id
├── amount
├── month
└── year
```
## Tech Stack
```

| Layer | Technology |
|---|---|
| Frontend | React + TypeScript |
| Build Tool | Vite |
| Routing | Tan stack Router|
| Styling | Tailwind CSS |
| UI Components | shadcn/ui |
| Data Fetching & Caching | Tan stack Query |
| Charts | Recharts |
| Backend & Database | Supabase |
| Database | PostgreSQL |
| Authentication | Supabase Auth |
| Database Security | PostgreSQL Row Level Security (RLS) |
| CSV Processing | Custom RFC 4180-compatible parser |
| Validation | TypeScript + Application-level validation |
| Version Control | Git + GitHub |
```
Application Routes 
```
/auth/login
/auth/register
/auth/forgot-password

/
└── Dashboard

/transactions
├── Transaction ledger
├── Search
├── Filters
└── Add/Edit transaction

/analytics
├── Spending trends
├── Category analysis
├── Income vs expenses
├── Budget vs actual
└── Monthly history

/budgets
├── Budget summary
├── Budget performance
├── Create/Edit budget
└── Categories without budgets

/insights
├── Spending changes
├── Budget warnings
├── Forecasts
├── Unusual transactions
└── Spending patterns

/import
├── Upload
├── Column mapping
├── Validation
├── Review
└── Confirmation

/settings
/settings/categories
/settings/preferences
```
Project Structure 
```
src/
├── components/
│   ├── charts/
│   ├── finance/
│   ├── layout/
│   └── ui/
│
├── features/
│   ├── transactions/
│   ├── budgets/
│   ├── analytics/
│   ├── insights/
│   └── import/
│
├── hooks/
│
├── lib/
│   ├── format/
│   ├── insights/
│   └── csv/
│
└── routes/

supabase/
└── migrations/

public/
```
## Responsive Design

SpendWise is designed as a responsive application rather than a desktop interface simply scaled down for mobile.

### Desktop

- Fixed sidebar navigation
- Multi-column financial summaries
- Transaction table
- Expanded analytics layouts
- Desktop drawers and dialogs

### Mobile

- Bottom navigation
- Responsive transaction lists
- Bottom-sheet transaction forms
- Stacked analytics sections
- Touch-friendly controls
- Safe-area support

The application was tested across desktop and mobile viewport sizes with no horizontal overflow.

---

## Design Principles

SpendWise intentionally avoids the typical AI-generated SaaS aesthetic.

The interface uses:

- Warm neutral backgrounds
- White surfaces
- A single deep forest-green accent
- Semantic red and amber states
- Minimal borders
- Restrained shadows
- 8px default radius
- Compact typography
- Tabular financial figures
- Short, subtle transitions

The goal is to make financial information **clear rather than visually noisy**.

---

## CSV Import Validation

The CSV importer was tested using a 1,200-row dataset containing:

- Valid records
- Malformed data
- Duplicate transactions
- Ambiguous dates
- Invalid amounts
- Missing categories
- Category mapping cases

The full dataset was validated without silently dropping rows.

Example verification:

```text
Total rows detected:      1,200
Importable rows:           1,150
Possible duplicates:          30
Invalid rows:                 20
────────────────────────────────
Total:                    1,200
```

---

## Testing & Verification

The application was verified across desktop and mobile workflows.

### Verified Areas

- Authentication
- Login and registration
- Password reset
- Transaction CRUD
- Transaction search
- Transaction filtering
- Transaction sorting
- Budget creation
- Budget editing
- Budget deletion
- Budget utilization
- Analytics calculations
- Month-to-date comparisons
- Spending insights
- Forecast calculations
- Category management
- CSV import
- Duplicate detection
- RLS isolation
- Mobile responsiveness
- Safe-area handling
- Loading states
- Empty states
- Error states
- Accessibility basics
- TypeScript type checking
- ESLint
- Production build

### Security Verification

Multiple authenticated accounts were used to verify that users cannot access each other's financial records.

CSV security was also tested using a hostile file containing another user's identifiers. Ownership remained tied to the authenticated session, and RLS correctly isolated the records.

---

## Getting Started

### Prerequisites

- Node.js or Bun
- A Supabase project
- Git

### 1. Clone the repository

```bash
git clone https://github.com/ankur-tripathi12 /wise-spending12.git
cd wise-spending12
```

### 2. Install dependencies

Using npm:

```bash
npm install
```

Or using Bun:

```bash
bun install
```

### 3. Configure environment variables

Create a local `.env` file using `.env.example` as a reference:

```env
VITE_SUPABASE_PROJECT_ID=your-project-id
VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
VITE_SUPABASE_URL=https://your-project.supabase.co
```

Never commit `.env` or files containing private credentials.

### 4. Start the development server

Using npm:

```bash
npm run dev
```

Or using Bun:

```bash
bun run dev
```

Open the local URL provided by the development server.

---

## Project Status

**MVP Complete**

The current version includes:

- Authentication
- Transaction management
- Budget management
- Financial analytics
- Deterministic spending intelligence
- CSV import
- Category management
- Responsive UI
- PostgreSQL RLS security
- Loading, empty, and error states

---

## Future Improvements

Potential future improvements include:

- Recurring transactions
- Bank account integrations
- Financial goals
- Subscription tracking
- Exportable financial reports
- More advanced trend analysis
- Multi-account support
- Automated financial reminders

These features are intentionally outside the current MVP scope.

---

## License

This project is currently intended as a portfolio project.
