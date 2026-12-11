# IGNITEHUB technical architecture

## Stack
- Next.js 15 App Router and React 19.
- TypeScript.
- Tailwind CSS 4 plus authored component styles.
- Supabase Auth and Postgres with Row Level Security.
- Vercel preview hosting, connected to GitHub branch `foundation`.
- Stripe for one-off Launch purchase (test mode only after account confirmation).
- Server-side AI provider abstraction; no provider key in browser code.

## Application boundaries
- Public marketing routes: landing page and product information.
- Auth routes: signup, login, PKCE callback, confirmation resend and sign-out.
- Onboarding: authenticated profile setup.
- Dashboard: private founder workspace and progress overview.
- Discover: authenticated profile-matched ideas, shortlist and selection.
- Missions: six-stage roadmap; draft deliverables are saved under owner-scoped RLS. Submissions are reviewed through a private reviewer queue; reviewer approval awards XP idempotently and advances the business stage only when all missions in that stage are complete. Discover milestones are reconciled from actual profile, ideas, selection and report-view records through an authenticated RPC.
- Workspace: business record, deliverables and launch preparation.
- Authentication: email signup confirmation, resend confirmation, sign-in, password reset and password update flow. New accounts and reset passwords require at least 12 characters.
- Reviewer route: `/review`, restricted to trusted `app_metadata.role` values `admin` or `reviewer`; review RPCs validate the role server-side as well.
- Public business route: `/b/[slug]`; published pages are served through a narrow public RPC. Enquiries are inserted through a rate-limited SECURITY DEFINER RPC and are readable only by the business owner through RLS.
- Future services: evidence-backed market reports, mentor conversations and launch checklist automation.

## Data model already present in Supabase
- `profiles`: identity, onboarding preferences and leaderboard privacy settings.
- `ideas`: user-owned concepts, batch, details, saved/selected state.
- `reports`: user-owned report sections.
- `businesses`: user-owned business workspace and current stage.
- `missions`: seeded mission catalogue and purchase gating.
- `user_missions`: user progress.
- `xp_events`: XP ledger; read-only to end users.
- Additional tables: avatars, deliverables, mentor_messages, levels, achievements, user_achievements, purchases, mission_reviews.

## Security rules
- Use the authenticated Supabase session and RLS for user-scoped data.
- Never put service-role or AI provider secrets in client code.
- Treat user metadata as profile data, never as an authorization source.
- Do not allow the browser to award XP. Award XP only through trusted server-side workflows after checking deliverable evidence and idempotency.
- Do not treat a user-editable mission status as proof of completion.
- Review table grants as well as RLS policies. RLS being enabled is not by itself a complete security audit.
- Review SECURITY DEFINER functions, EXECUTE grants, search_path and auth triggers before public release.
- Authenticated pages must not be publicly cached or shared across sessions.
- Validate and bound all server action inputs; scope every mutation by authenticated user ID.
- Enable leaked-password protection in Supabase Auth before public release; current Security Advisor reports it is disabled.

## Current schema contract
The profile onboarding fields verified in the database are:
`display_name`, `background`, `startup_capital_gbp`, `hours_per_week`, `risk_tolerance`, `ambition`, `interests`, `skills`, `preferred_industries`, `onboarding_completed_at`.

The `ideas` table has `user_id`, `batch_id`, `title`, `summary`, `details` (jsonb), `saved`, `selected`, and optional `business_id`.

The `reports` table has owner, idea reference and JSONB `sections`. Its current RLS policy is SELECT-only, so report writes need a trusted workflow/policy decision before implementation.

## Environment variables
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `NEXT_PUBLIC_SITE_URL` (preview currently set to the stable Vercel branch URL)
- Future server-only AI key (provider-specific; never NEXT_PUBLIC).
- Future Stripe test secret and webhook secret (server-only).

## Build and release gates
1. Verify TypeScript, ESLint and production build on every material change.
2. Test signup, confirmation resend, email redirect, login, logout and onboarding on the deployed preview.
3. Confirm Supabase Auth redirect allowlist includes the preview and eventual production callback URLs.
4. Test cross-user isolation for every user-owned table.
5. Audit grants, RLS, functions and triggers; enable leaked-password protection. SECURITY DEFINER reviewer/progress RPCs must remain narrowly role/ownership-checked, with empty search paths and restricted anon grants.
6. Test Discover generation, shortlist and selection under real authenticated sessions.
7. Build evidence-backed opportunity reports and complete mission review workflows. Current Discover snapshots remain unvalidated starter hypotheses. Public business pages and enquiry capture now provide a real launch destination; online checkout remains a separate Stripe integration task.
8. Connect a dedicated IGNITEHUB Stripe account in test mode; the only currently connected Stripe account is unrelated and live-mode, so it must not be used. Integrate checkout and verify webhook signatures/idempotency.
9. Keep the existing production site live until the replacement is fully tested and explicitly approved.
