# IGNITEHUB

**From zero to launched.**

IGNITEHUB is an AI-powered business-building platform. It helps people discover a business opportunity, turn it into a practical plan, validate it with real customers, prepare the operating foundations and launch.

## Product model

- **Discover — Free:** personalised business ideas and an opportunity report.
- **Launch — £69.99 one-time:** the complete six-stage business-building journey, practical founder toolkit and downloadable launch plan.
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

The application now includes the public landing page, Supabase authentication foundation, Discover, dashboard, six-stage mission journey, persistent mission workspaces, founder toolkit, seven-day launch sprint and an internal mission review queue. Mission drafts and submissions do not award XP. Only an authorised reviewer can approve a submission; approval completes the mission and awards its configured XP once.

## Product principles

- Reward meaningful progress and completed work, not clicks.
- Distinguish evidence, estimates, assumptions and unknowns in AI-generated reports.
- Carry free Discover work into the paid Launch journey.
- Make validation involve real customer feedback.
- Protect user data with least-privilege access and Row Level Security.

## Mission review operations

- Reviewer route: `/review`.
- Access is granted only when the authenticated user's signed JWT contains `app_metadata.role` set to `admin` or `reviewer`.
- Assign this claim through a trusted Supabase Auth Admin API workflow or the Supabase Dashboard's user app-metadata controls. Never set reviewer privileges in user-editable `user_metadata`.
- The review queue is exposed through security-definer database functions that independently verify the signed app-metadata claim. The queue itself is read-only to founders.
- Reviewers can approve a submission or request changes with written feedback. Approval completes the mission and records its XP once; requesting changes does not award XP.
- Do not grant reviewer access to ordinary founder accounts. Keep service-role credentials server-side and never expose them in browser code.
- The migration for this workflow is `supabase/migrations/20261210170000_authorised_mission_review.sql`.
