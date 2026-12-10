# IGNITEHUB product blueprint

**Product:** IGNITEHUB  
**Tagline:** From zero to launched.  
**Positioning:** An AI-powered platform that makes starting a business feel like a game.

## Outcome
Help a person move from no clear business idea to a real business that is publicly available and able to accept enquiries, orders or payments. The product can guide and help prepare the work; it must not promise sales, revenue, profit or business success.

## Audience and market
- Launch market: United Kingdom.
- Language: English.
- Currency: GBP.
- Design: premium dark interface, charcoal/black with restrained orange accents.
- Responsive: excellent on mobile and desktop.
- Founder profiles private by default.

## Commercial model
### Discover — free
- Profile-led opportunity discovery.
- Generate, explore, compare and shortlist business concepts.
- Opportunity reports covering customer, problem, offer, competitors, pricing, startup costs, unit economics, risks and validation.
- Clearly separate sourced evidence, estimates, assumptions, illustrative scenarios and unknowns.
- Profile, avatar, dashboard, introductory missions and saved progress.

### Launch — £149.99 one-time
- Six-stage practical business-building journey.
- AI guidance, missions, XP, levels, achievements, persistent workspace and deliverables.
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
- Next.js App Router, TypeScript, Tailwind CSS.
- Supabase Auth, Postgres and RLS.
- GitHub repository: `reecefortnum/ignitehub`, working branch: `foundation`.
- Vercel project exists but is not yet linked/deployed.
- Account creation, login, callback, onboarding, dashboard, Discover matching and six-stage mission roadmap are in the branch.
- Discover currently uses a transparent deterministic profile-matching catalogue. It is not yet an AI model and does not claim to perform live market research.
- Opportunity concepts are stored in `ideas`; reports are not yet generated.
- No live payment integration, deployment or production launch.
