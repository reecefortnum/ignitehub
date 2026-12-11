# IGNITEHUB release review checklist

## Founder journey
- [ ] Create a new account; confirm the email; sign in.
- [ ] Request a fresh confirmation email for an unconfirmed account.
- [ ] Reset an existing password and sign in with the new password.
- [ ] Complete the tap-first onboarding quiz on mobile and desktop.
- [ ] Generate ideas, inspect a snapshot, choose an opportunity and open its workspace.
- [ ] Confirm Discover milestones award XP once and the roadmap advances only when the snapshot is viewed after selection.
- [ ] Confirm repeated dashboard visits do not award duplicate XP or replay the same toast.

## Paid Launch journey
- [ ] Connect the dedicated IGNITEHUB Stripe account in test mode.
- [ ] Complete a test checkout and verify the signed webhook creates exactly one paid purchase.
- [ ] Confirm unpaid users cannot access paid missions, submit paid missions or publish a public page.
- [ ] Save mission drafts using tap choices; confirm evidence missions require real notes.
- [ ] Submit a mission, verify it appears in the reviewer queue, request a revision, resubmit and approve.
- [ ] Confirm XP is awarded once per mission and the business stage advances only when every mission in that stage is approved.
- [ ] Publish a public business page, edit it without changing its URL, send a public enquiry and verify it appears only in the owner's inbox.
- [ ] Confirm public enquiry spam controls and the launch mission's public-page requirement.
- [ ] Approve the launch mission and confirm the launch timestamp and dashboard completion.

## Reviewer and security
- [ ] Create a trusted reviewer account with the reviewer app-metadata role; verify ordinary founders cannot open /review or call reviewer RPCs.
- [ ] Verify owners can read only their own enquiries, mission submissions and progress.
- [ ] Verify anonymous visitors can read only published business-page fields and cannot query the enquiries table.
- [ ] Verify business owners can delete enquiry records and the public form clearly explains how enquiry details are shared and stored.
- [ ] Finalise and publish the platform privacy notice, terms, cookie disclosures and data-retention details; confirm the legal operator/contact details and explain each business owner\u2019s responsibility for customer enquiries.
- [ ] Enable Supabase Auth leaked-password protection.
- [ ] Review Supabase security warnings for the intentionally public, narrow business-page RPCs; confirm all exposed SECURITY DEFINER functions retain empty search paths and their role/ownership checks.
- [ ] Confirm the preview and production projects use the intended Supabase environment and no test payment can unlock production access.

## Deployment and release
- [ ] Wait for the Vercel deployment API daily limit to reset or resolve the team plan limit.
- [ ] Deploy the current foundation branch to the SSO-protected preview and confirm the build is READY.
- [ ] Run the full founder and reviewer browser tests on the latest preview, including mobile layouts and reduced-motion mode.
- [ ] Confirm the production project, custom domain, email redirect allowlist, Stripe webhook URL and production environment variables before promoting anything.
- [ ] Keep production unchanged until the full review passes.
