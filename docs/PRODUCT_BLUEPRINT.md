# IGNITEHUB product blueprint

**Product:** IGNITEHUB  
**Tagline:** From zero to launched.  
**Positioning:** An AI-powered platform that makes starting a business feel like a game.

## Outcome and promise
Help someone move from no business idea to a real, customer-ready business. A short personal quiz informs opportunity suggestions; the user does not need to arrive with an idea or business experience.

The intended completion outcome is a publicly available offer with a clear price and a working way for customers to enquire, order or pay. Completion is based on defined work and evidence. Never guarantee customers, sales, revenue, profit or business success. Be transparent where third-party setup, eligibility, fees or approval are required.

## Audience and market
- Initial market: United Kingdom; English; GBP.
- Mobile-first, responsive desktop support.
- Premium, playful gaming-inspired visual language: charcoal surfaces, warm off-white text, vivid orange accents, custom 2D illustrations and animated feedback.
- Friendly to first-time founders; short instructions, low cognitive load, one clear next action per screen.
- Founder profiles private by default.

## Commercial model
### Discover — free
- Short quiz and profile-led opportunity discovery.
- Generate, explore, compare and shortlist business concepts.
- Opportunity snapshots covering the matched customer, problem, offer, indicative resources, first steps and validation questions. Full competitor, pricing, market-demand and unit-economics research remains future work.
- Clearly separate sourced evidence, estimates, assumptions, illustrative scenarios and unknowns.
- Profile, avatar, dashboard, introductory missions and saved progress.

### Launch — £69.99 one-time
- Six-stage practical business-building journey.
- AI guidance, missions, XP, levels, achievements and persistent workspace.
- Founder toolkit with editable pricing, variable-cost, fixed-cost, startup-cost and break-even calculator.
- Editable business blueprint prefilled with saved Discover opportunity details.
- Downloadable HTML launch plan and browser print-to-PDF option.
- Customer validation question bank, conversation opener and first marketing test framework.
- No mandatory subscription.
- Free Discover work carries forward; no forced repetition.
- Payment integration remains disabled until the connected Stripe account is confirmed as the intended IGNITEHUB account. Test mode first.

## Six stages
1. **Discover:** identify and assess an opportunity.
2. **Define:** target customer, problem, solution, value proposition, model and positioning.
3. **Build:** offer, pricing, costs, financial model, brand and infrastructure.
4. **Validate:** competitor research and real customer conversations/testing.
5. **Prepare:** marketing, sales, operations, legal/admin checks and enquiry/order/payment flow.
6. **Launch:** public offer and working customer enquiry/order/payment path, plus launch package.

Each stage needs objective completion requirements and useful evidence. A launch milestone means the business is ready to accept customers, not that it has generated sales.

## Gamification
- Polished 2D avatar first; no 3D dependency.
- XP rewards meaningful work and verified deliverables, never button clicks.
- Provisional levels: Beginner, Explorer, Strategist, Builder, Operator, Founder, Entrepreneur.
- Achievements include First Idea, Opportunity Identified, Market Researcher, First Business Offer, Brand Established, First Customer Conversation, Demand Validated, Launch Ready and Business Launched.
- Leaderboard is later-phase, opt-in and pseudonymous. Do not reward wealth or revenue.
- Avoid compulsive streak mechanics.

## Current build state
- Next.js App Router, TypeScript and Tailwind CSS.
- Supabase Auth, Postgres and RLS.
- GitHub repository: `reecefortnum/ignitehub`, working branch: `foundation`.
- Vercel preview project: `ignitehub-preview`, connected to the GitHub repository and `foundation` branch. Production remains separate and must not be replaced without explicit approval.
- Routes include landing, sign-up, login, auth callback, onboarding, dashboard, Discover, individual opportunity snapshots, missions and business workspace.
- Landing page communicates quiz-first idea discovery and the customer-ready launch outcome.
- Dashboard, Discover, opportunity snapshots, missions and workspace now share a refreshed mobile-first visual system. Onboarding is a four-step interactive quiz.
- Duplicate signup now requests a fresh confirmation email; email redirect URLs use the configured preview URL (or Vercel deployment URL) rather than falling back to localhost. Confirmation email delivery and Supabase redirect allowlisting still need an end-to-end user test.
- Supabase logs showed earlier confirmation mail sends but the redirect was localhost; the preview URL environment variable has since been configured. The current deployment still needs verification and a fresh user-initiated email test.
- Discover currently uses a transparent deterministic profile-matching catalogue. It is not yet an AI model and does not claim to perform live market research.
- Opportunity snapshots are available from each idea card; they are explicitly labelled as unvalidated hypotheses and do not invent market statistics. No AI research reports, live payment integration or public production launch yet.
