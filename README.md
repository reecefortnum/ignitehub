# IGNITEHUB

**From zero to launched.**

IGNITEHUB is a guided business-building platform. It helps people discover a business opportunity, turn it into a practical plan, validate it with real customers, prepare the operating foundations and publish a simple public business page.

## Product model

- **Discover — Free:** personalised business ideas and an opportunity report.
- **Launch — £149.99 one-time:** a guided six-stage business-building journey.
- No mandatory subscription in the initial product.
- No promise or guarantee of sales, revenue or profit.

## Six-stage journey

1. Discover
2. Define
3. Build
4. Validate
5. Prepare
6. Launch

## Stack

- Next.js App Router + TypeScript
- Tailwind CSS
- Supabase Auth and Postgres
- Stripe Checkout and verified webhooks (integration phase)
- Vercel hosting
- GitHub source control

## Local setup

1. Install Node.js 20.9+.
2. Copy `.env.example` to `.env.local`.
3. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` using the IGNITEHUB Supabase project settings.
4. Install dependencies with `npm install`.
5. Start with `npm run dev`.

Never place Supabase secret/service-role keys or Stripe secret keys in browser-exposed variables or commit them to Git.

## Current implementation

- Responsive public landing page and visual design system.
- Email signup confirmation, resend, login, sign-out, password recovery and password update (12-character minimum).
- Tap-first onboarding with budget, time, ambition and risk choices; personalised discovery across 18 concepts with concise fit explanations and opportunity snapshots.
- Founder dashboard, six-stage roadmap, saved business workspace and tap-first mission drafts.
- Evidence-led mission submissions, private reviewer queue, revision requests, one-time XP awards and server-side stage progression.
- Public business pages with offer/pricing details, enquiry capture, rate limiting and a private owner inbox.
- Supabase RLS policies, narrow SECURITY DEFINER RPCs with empty search paths, and versioned SQL migrations.

## Release blockers

- Stripe Checkout and verified webhook integration are not connected. The only currently connected Stripe account is unrelated and live-mode; connect the dedicated IGNITEHUB account in test mode before enabling purchases.
- Supabase Auth leaked-password protection is disabled and must be enabled in the Supabase Dashboard.
- Platform privacy notice, terms, cookie disclosures, retention rules and legal operator/contact details still need to be finalised before public launch.
- The latest READY preview is commit `a40d70f`. Newer public-page and password-recovery changes are committed on `foundation` but could not be deployed because the Vercel deployment API reached its 100-deploy daily limit. Retry after the limit resets or resolve the team plan limit.
- Vercel preview SSO is enabled. Complete the signed-in founder and reviewer browser test on the latest preview before any production promotion.

## Product principles

- Reward meaningful progress and completed work, not clicks.
- Distinguish evidence, estimates, assumptions and unknowns in AI-generated reports.
- Carry free Discover work into the paid Launch journey.
- Make validation involve real customer feedback.
- Protect user data with least-privilege access and Row Level Security.


## Founder workspace

- Each business workspace links to a persistent founder toolkit at `/workspace/[id]/toolkit`.
- The toolkit saves the business blueprint, pricing assumptions, contribution and break-even estimates, customer validation prompts, first marketing test and seven-day launch sprint in the owner's `deliverables` record.
- Each seeded mission has a guided working page at `/workspace/[id]/missions/[missionId]`. Drafts are saved against the selected business.
- Mission submissions are reviewed in the private `/review` area. Only trusted signed JWT `app_metadata.role` values of `admin` or `reviewer` can access the queue.
- XP is awarded only on reviewer approval. The database prevents self-review, duplicate pending submissions and repeat awards. Submitted and approved drafts are locked against edits.
- The mission review schema and security-definer functions are tracked in `supabase/migrations/20261211123000_mission_review_and_submission_workflow.sql` and `20261211130000_prevent_duplicate_pending_mission_submissions.sql`.
- Password recovery uses Supabase's email reset flow and the existing auth callback route.

## Payment status

- No live checkout or Stripe payment integration is present in this branch. The documented Launch price is not a live charge until the correct payment account, price, webhook handling and test-mode flow are implemented and verified.
