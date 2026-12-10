# SpendWise public homepage and SEO fixes

## Approval needed
The approved foundation explicitly excludes a public landing page and places the private dashboard at `/`. This SEO fix changes that decision: `/` becomes public, and the existing dashboard moves to `/dashboard` behind the same sign-in protection.

## Failing SEO findings
The saved scan is stale after project changes; both failures were independently confirmed against the current files.

| Finding | Level | State |
| --- | --- | --- |
| Homepage has no public landing content | mid | failing |
| Add a sitemap | low | failing |

## Changes
- Add a public homepage with the heading **SpendWise — Personal finance tracking**, useful information about recording income and expenses, monthly category budgets, CSV imports, and spending insights.
- Explain who it is for: people managing their own day-to-day spending and monthly budgets. Use verified product features, without invented testimonials, pricing, or security guarantees.
- Provide clear **Create an account** and **Sign in** links. Signed-in visitors get an **Open dashboard** action instead of a misleading sign-in action.
- Preserve the existing warm-neutral and forest-green design, compact typography, and shared buttons. Use product imagery without exposing real account information.
- Keep transactions, budgets, insights, settings, and financial data private. Do not change account creation, password rules, database permissions, or data storage.
- Add a sitemap containing discoverable public content only, and reference it from the existing crawler rules.

## Technical details
- Move the existing dashboard route to `/_authenticated/dashboard` before adding `src/routes/index.tsx`, so only one route claims `/`.
- Update successful sign-in, registration, password-reset completion, desktop/mobile dashboard navigation, and the welcome guide to use `/dashboard`.
- Add unique homepage metadata, a self-referencing canonical and `og:url` using `https://wise-spending12.lovable.app`, and complete social metadata without placeholder share images.
- Preserve existing public account URLs and all other app URLs. Previously bookmarked `/` opens the new homepage, with a direct dashboard action for signed-in users.
- Record the new public/private route split in project rules.
- Install the standard router-derived sitemap helper and `/sitemap.xml` handler, with explicit inclusion decisions on every route. Include the new homepage; exclude the entire authenticated section, account flows, and the sitemap itself. Add page-level `noindex` to the password-reset page as required by the sitemap setup.
- Use `https://wise-spending12.lovable.app` as the sitemap origin; omit modification dates without authoritative page-specific timestamps. Preserve all existing crawler groups and append the sitemap address.

## Verification and completion
- Verify the homepage is available without signing in and its text is present in the initial page response.
- Check account and sign-in links on desktop and mobile, including the 376 × 684 viewport.
- Verify signed-out visitors cannot view `/dashboard`; sign in with a test account and confirm the dashboard, navigation, and guide work at their new address.
- Check site errors and relevant tests, then commit the changes for connected GitHub sync.
- Check that the sitemap returns valid XML containing the public homepage and no private financial or account-flow URLs.
- Mark `agent_content:content` and `http:sitemap` fixed only after both complete corrections are verified. Other passing findings require no changes.
- The live site receives the homepage and metadata changes on the next publish.