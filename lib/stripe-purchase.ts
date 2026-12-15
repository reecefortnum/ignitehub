import { createAdminClient } from "@/lib/supabase/admin";
import { getPlan } from "@/lib/pricing";

export type CheckoutSession = {
  id: string;
  payment_status: string;
  payment_intent: string | null;
  amount_total: number | null;
  currency: string | null;
  client_reference_id: string | null;
  metadata: Record<string, string> | null;
};

export const PENDING_CHECKOUT_COOKIE = "ih_pending_checkout";

/** Fetch a Checkout Session straight from Stripe (server-side, with the secret key). */
export async function fetchCheckoutSession(sessionId: string): Promise<CheckoutSession | null> {
  const secret = process.env.STRIPE_SECRET_KEY;
  if (!secret || !/^cs_[A-Za-z0-9_]+$/.test(sessionId)) return null;
  const res = await fetch(`https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}`, {
    headers: { Authorization: `Bearer ${secret}` },
    cache: "no-store",
  });
  if (!res.ok) return null;
  return (await res.json()) as CheckoutSession;
}

/**
 * Record a paid session as purchases. Idempotent: safe to call from the webhook,
 * the success page and any later check. Returns true when the session is paid and recorded.
 */
export async function recordPaidSession(session: CheckoutSession, expectedUserId?: string): Promise<boolean> {
  if (session.payment_status !== "paid") return false;
  const userId = session.metadata?.user_id || session.client_reference_id;
  const plan = getPlan(session.metadata?.plan);
  if (!userId || !plan) return false;
  // Only the buyer can trigger recording from a page visit.
  if (expectedUserId && expectedUserId !== userId) return false;
  const rows = plan.grants.map(product => ({
    user_id: userId,
    product,
    status: "paid",
    stripe_session_id: session.id,
    stripe_payment_intent: session.payment_intent,
    amount_pence: product === plan.grants[0] ? session.amount_total ?? 0 : 0,
    currency: session.currency ?? "gbp",
  }));
  const { error } = await createAdminClient()
    .from("purchases")
    .upsert(rows, { onConflict: "stripe_session_id,product", ignoreDuplicates: true });
  if (error) {
    console.error("Recording purchase failed", error.message);
    return false;
  }
  return true;
}

/** Look up a session by id and record it for the signed-in buyer. */
export async function confirmCheckout(sessionId: string, userId: string): Promise<boolean> {
  const session = await fetchCheckoutSession(sessionId);
  return session ? recordPaidSession(session, userId) : false;
}
