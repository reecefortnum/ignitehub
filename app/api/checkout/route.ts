import { PENDING_CHECKOUT_COOKIE } from "@/lib/stripe-purchase";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getAccess } from "@/lib/access";
import { getPlan, PLAN_RANK } from "@/lib/pricing";

export const runtime = "nodejs";

function siteUrl(request: NextRequest) {
  return (process.env.NEXT_PUBLIC_SITE_URL || request.nextUrl.origin).replace(/\/$/, "");
}

export async function POST(request: NextRequest) {
  const base = siteUrl(request);
  const form = await request.formData();
  const plan = getPlan(String(form.get("plan") ?? ""));
  if (!plan) return NextResponse.redirect(`${base}/#pricing`, 303);

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims?.sub;
  const email = typeof auth?.claims?.email === "string" ? auth.claims.email : undefined;
  if (!userId) return NextResponse.redirect(`${base}/signup?plan=${plan.id}`, 303);

  const access = await getAccess(supabase, userId);
  if (access.plan && PLAN_RANK[access.plan] >= PLAN_RANK[plan.id]) {
    return NextResponse.redirect(`${base}/missions?alreadyOwned=1`, 303);
  }

  // Upgrades only charge the difference from what has already been paid.
  const amount = plan.pricePence - access.paidPence;
  const isUpgrade = access.paidPence > 0;

  const secret = process.env.STRIPE_SECRET_KEY;
  if (!secret) return NextResponse.redirect(`${base}/?checkout=unavailable#pricing`, 303);

  const params = new URLSearchParams({
    mode: "payment",
    success_url: `${base}/purchase/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${base}/#pricing`,
    client_reference_id: userId,
    allow_promotion_codes: "true",
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": "gbp",
    "line_items[0][price_data][unit_amount]": String(amount),
    "line_items[0][price_data][product_data][name]": `IGNITEHUB ${plan.name}${isUpgrade ? " (upgrade)" : ""}`,
    "line_items[0][price_data][product_data][description]": plan.tagline,
    "metadata[user_id]": userId,
    "metadata[plan]": plan.id,
    "payment_intent_data[metadata][user_id]": userId,
    "payment_intent_data[metadata][plan]": plan.id,
  });
  if (email) params.set("customer_email", email);

  const response = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secret}`,
      "Content-Type": "application/x-www-form-urlencoded",
      "Idempotency-Key": `checkout-${userId}-${plan.id}-${Math.floor(Date.now() / 60000)}`,
    },
    body: params,
    cache: "no-store",
  });
  const session = (await response.json()) as { id?: string; url?: string; error?: { message?: string } };
  if (!response.ok || !session.url) {
    console.error("Stripe checkout session failed", session.error?.message);
    return NextResponse.redirect(`${base}/?checkout=error#pricing`, 303);
  }
  const redirect = NextResponse.redirect(session.url, 303);
  // Lets us confirm the purchase later even if the buyer never lands on the success page.
  if (session.id) redirect.cookies.set(PENDING_CHECKOUT_COOKIE, session.id, { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 });
  return redirect;
}
