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

The initial foundation includes the public landing page, responsive design system, metadata, pinned dependencies and cookie-based Supabase SSR client utilities. Authentication, Discover, dashboard and payment flows are next.

## Product principles

- Reward meaningful progress and completed work, not clicks.
- Distinguish evidence, estimates, assumptions and unknowns in AI-generated reports.
- Carry free Discover work into the paid Launch journey.
- Make validation involve real customer feedback.
- Protect user data with least-privilege access and Row Level Security.
