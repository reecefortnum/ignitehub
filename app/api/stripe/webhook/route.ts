import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { recordPaidSession, type CheckoutSession } from "@/lib/stripe-purchase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TOLERANCE_SECONDS = 300;

function verifySignature(payload: string, header: string | null, secret: string): boolean {
  if (!header) return false;
  const parts = Object.fromEntries(
    header.split(",").map(part => {
      const [key, ...rest] = part.split("=");
      return [key.trim(), rest.join("=")];
    }),
  );
  const timestamp = Number(parts.t);
  if (!timestamp || Math.abs(Date.now() / 1000 - timestamp) > TOLERANCE_SECONDS) return false;
  const expected = createHmac("sha256", secret).update(`${timestamp}.${payload}`).digest("hex");
  const signatures = header.split(",").filter(p => p.trim().startsWith("v1=")).map(p => p.trim().slice(3));
  return signatures.some(sig => {
    const a = Buffer.from(sig, "hex");
    const b = Buffer.from(expected, "hex");
    return a.length === b.length && timingSafeEqual(a, b);
  });
}



type Charge = { payment_intent: string | null; refunded: boolean };

export async function POST(request: NextRequest) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: "Webhook not configured" }, { status: 500 });

  const payload = await request.text();
  if (!verifySignature(payload, request.headers.get("stripe-signature"), secret)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const event = JSON.parse(payload) as { type: string; data: { object: unknown } };
  const admin = createAdminClient();

  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const session = event.data.object as CheckoutSession;
    if (session.payment_status !== "paid") return NextResponse.json({ received: true, pending: true });

    if (!(await recordPaidSession(session))) {
      return NextResponse.json({ error: "Could not record purchase" }, { status: 500 });
    }
  }

  if (event.type === "charge.refunded") {
    const charge = event.data.object as Charge;
    if (charge.refunded && charge.payment_intent) {
      const { error } = await admin
        .from("purchases")
        .update({ status: "refunded" })
        .eq("stripe_payment_intent", charge.payment_intent);
      if (error) {
        console.error("Recording refund failed", error.message);
        return NextResponse.json({ error: "Could not record refund" }, { status: 500 });
      }
    }
  }

  return NextResponse.json({ received: true });
}
