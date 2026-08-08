# Wise Spend

PROJECT: SpendWise — Personal Finance & Spending Intelligence



We are building a serious personal finance web application called "SpendWise".



IMPORTANT:

Do NOT start by generating individual pages or a finished dashboard.

First establish the complete product structure, information architecture, design system, reusable component system, routing plan, and data model.

Do not improvise screens independently.



The goal is to build a polished, minimal, professional financial product — NOT a typical AI-generated SaaS website.



==================================================

1. PRODUCT VISION

==================================================



SpendWise helps users understand their personal finances rather than simply recording expenses.



Core product loop:



TRACK → ANALYZE → UNDERSTAND → ACT



The application should allow users to:



- Track income and expenses

- Organize transactions into categories

- Set monthly budgets

- Analyze spending patterns

- Compare spending across months

- Detect unusual spending

- Receive useful financial insights

- Import transactions from CSV later

- Eventually support intelligent transaction categorization and forecasting



The product should feel like a real consumer finance application that could actually be used daily.



It must NOT feel like a college project or an AI-generated template.



==================================================

2. PRODUCT STRUCTURE

==================================================



Use this application map as the source of truth.



Authentication:

- Login

- Register

- Forgot Password



Main application:

- Dashboard

- Transactions

- Analytics

- Budgets

- Insights

- Import

- Settings



Dashboard:

- Financial overview

- Income

- Expenses

- Savings

- Budget status

- Recent transactions

- Important insights



Transactions:

- All transactions

- Add transaction

- Edit transaction

- Delete transaction

- Search

- Filter

- Sort



Analytics:

- Spending overview

- Category analysis

- Monthly spending trends

- Income vs expense

- Spending patterns



Budgets:

- Budget overview

- Create budget

- Edit budget

- Budget performance

- Budget warnings



Insights:

- Spending insights

- Budget alerts

- Unusual spending

- Recommendations



Import:

- CSV transaction import

- Import preview

- Validation

- Import confirmation



Settings:

- Profile

- Categories

- Currency

- Account settings



==================================================

3. NAVIGATION

==================================================



Desktop:



Left sidebar navigation:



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



User profile should be accessible from the top-right.



Mobile:



Use a compact bottom navigation with the most important sections:



Dashboard

Transactions

Analytics

Budgets

More



Do not overload the navigation.



==================================================

4. DESIGN DIRECTION

==================================================



This is extremely important.



DO NOT use:

- Neon colors

- Purple/blue AI gradients

- Glassmorphism

- Excessive gradients

- Glowing cards

- Excessive rounded rectangles

- Huge hero sections

- Floating blobs

- Generic AI/SaaS landing-page aesthetics

- Excessive shadows

- Decorative animations

- Overly colorful charts

- Giant typography

- "AI magic" visual clichés



The design should feel:



- Minimal

- Mature

- Financial

- Trustworthy

- Calm

- Precise

- Modern

- Premium without being flashy

- Highly usable



Think "modern financial product", not "AI startup landing page".



The interface should prioritize hierarchy, whitespace, typography, numbers, and useful information.



==================================================

5. COLOR SYSTEM

==================================================



Use a restrained neutral palette.



Primary background:

- Warm/off-white or very light neutral



Surface:

- White



Primary text:

- Very dark charcoal



Secondary text:

- Muted gray



Borders:

- Very subtle neutral gray



Primary accent:

- One restrained deep green / forest green



Use green primarily for:

- Positive financial states

- Savings

- Success

- Primary actions where appropriate



Use red only for:

- Negative financial states

- Overspending

- Errors

- Destructive actions



Use amber/orange sparingly for:

- Warnings

- Approaching budget limits



Do not introduce additional accent colors unless necessary.



The color palette should look good even if almost everything is neutral.



==================================================

6. TYPOGRAPHY

==================================================



Use a clean modern sans-serif typeface.



Prioritize:

- Excellent readability

- Clear numerical hierarchy

- Compact headings

- Strong financial figures

- Comfortable body text



Avoid oversized marketing typography.



Financial numbers should be visually prominent without becoming enormous.



Use consistent font weights and spacing throughout the application.



==================================================

7. SPACING & LAYOUT

==================================================



Use a consistent spacing system.



Prefer:

- Generous whitespace

- Clear sections

- Strong alignment

- Simple grids

- Dense enough information for a finance dashboard without feeling crowded



Avoid:

- Every element inside a card

- Excessive padding

- Random spacing

- Huge empty hero sections



Not everything needs a card.



Use cards only when they help group related information.



==================================================

8. COMPONENT SYSTEM

==================================================



Before building pages, establish reusable components.



Examples:



- Sidebar

- Top navigation

- Mobile navigation

- Page header

- Stat block

- Financial summary

- Transaction row

- Transaction table

- Category badge

- Budget progress indicator

- Insight item

- Empty state

- Loading state

- Error state

- Modal

- Drawer

- Form fields

- Date selector

- Search input

- Filter control

- Dropdown

- Button variants

- Confirmation dialog

- Chart container



Components must be reusable.



Do NOT create visually different versions of the same component for different pages unless there is a legitimate UX reason.



==================================================

9. DATA MODEL

==================================================



Use these core entities as the source of truth.



User:



- id

- name

- email

- password/auth reference

- currency

- createdAt



Transaction:



- id

- userId

- type

- amount

- categoryId

- description

- date

- paymentMethod

- createdAt



Transaction type:



INCOME

EXPENSE



Category:



- id

- userId

- name

- type

- icon



Budget:



- id

- userId

- categoryId

- amount

- month

- year



Do not create separate Income and Expense entities.



Income and expenses are both transactions differentiated by transaction type.



==================================================

10. INTELLIGENCE MODEL

==================================================



The intelligence layer should be based on transaction and budget data.



Initial insights can include:



1. Month-over-month spending comparison



Example:

"Food spending is 18% higher than last month."



2. Budget utilization



Example:

"You have used 86% of your shopping budget."



3. Daily spending rate



Example:

"Your average daily spending this month is ₹612."



4. Spending forecast



Example:

"At your current spending rate, you're projected to spend approximately ₹19,400 this month."



5. Unusual spending



Example:

"This transaction is significantly higher than your usual spending in this category."



6. Category concentration



Example:

"Food and shopping account for 52% of your monthly expenses."



Insights should be actionable and concise.



Avoid generic motivational statements.



==================================================

11. DASHBOARD PHILOSOPHY

==================================================



The dashboard should answer these questions immediately:



1. How much money came in?

2. How much did I spend?

3. How much did I save?

4. Where did my money go?

5. Am I staying within my budgets?

6. Is anything unusual happening?

7. What should I pay attention to?



The dashboard should NOT simply be a collection of charts.



Information hierarchy is more important than decoration.



==================================================

12. CHART DESIGN

==================================================



Charts should be minimal and informative.



Use:

- Simple line charts

- Clean bar charts

- Restrained donut/pie charts only where useful



Avoid:

- Rainbow charts

- Excessive chart colors

- 3D charts

- Decorative graphs

- Too many charts on one screen



Charts must have:

- Clear labels

- Useful tooltips

- Consistent formatting

- Proper empty states



==================================================

13. RESPONSIVE DESIGN

==================================================



The application must work properly on:



- Desktop

- Laptop

- Tablet

- Mobile



Do not simply shrink the desktop interface.



For mobile:

- Reorganize layouts

- Convert tables into useful transaction cards/list items where necessary

- Use bottom navigation

- Keep financial figures easy to scan

- Maintain comfortable touch targets



==================================================

14. UX PRINCIPLES

==================================================



Prioritize:



- Fast transaction entry

- Clear feedback

- Predictable navigation

- Good empty states

- Useful validation

- Clear error messages

- Accessible controls

- Keyboard-friendly interactions where appropriate

- No unnecessary animations



Animations should be subtle and functional.



For example:

- Small transitions

- Progress animations

- Modal transitions

- Hover states



Never use animation simply to make the interface look "AI generated".



==================================================

15. BUILD RULES

==================================================



These rules are mandatory:



1. Do not duplicate components unnecessarily.

2. Do not create separate data structures for the same concept.

3. Do not invent new navigation sections without justification.

4. Do not introduce random colors.

5. Do not create a different design language for each page.

6. Every screen must use the same design system.

7. Every screen must use the same underlying data model.

8. Keep the codebase modular but compact.

9. Avoid unnecessary abstractions.

10. Do not add features outside the defined scope without asking first.

11. Prioritize functionality over decoration.

12. Avoid placeholder content that contradicts the data model.

13. Build progressively rather than generating the entire application blindly.



==================================================

16. DEVELOPMENT PHASES

==================================================



Follow this sequence:



PHASE 1:

Product structure + information architecture



PHASE 2:

Design system + reusable components



PHASE 3:

Database/data model



PHASE 4:

Application routing



PHASE 5:

Authentication



PHASE 6:

Dashboard



PHASE 7:

Transactions



PHASE 8:

Budgets



PHASE 9:

Analytics



PHASE 10:

Insights/intelligence



PHASE 11:

CSV import



PHASE 12:

Polish, validation, responsive behavior and deployment preparation



Do not skip directly to Phase 6.



==================================================

17. IMPORTANT — FIRST RESPONSE

==================================================



For this first step, DO NOT generate the dashboard or any individual application screen.



First create and show me:



1. The final sitemap

2. Navigation structure

3. Design system

4. Reusable component inventory

5. Data model

6. Application architecture

7. Suggested implementation phases



Then STOP and wait for my confirmation.



Do not start generating individual screens until I explicitly approve the structure.



The structure is the source of truth for everything that follows.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/70ba890d-fdac-4df7-9229-3806887630a3).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
