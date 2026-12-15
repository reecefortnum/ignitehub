import Link from "next/link";
import BrandLogo from "../../components/BrandLogo";
import { createClient } from "@/lib/supabase/server";
import { confirmCheckout } from "@/lib/stripe-purchase";

export const metadata = { title: "You're in | IGNITEHUB" };
export const dynamic = "force-dynamic";

export default async function PurchaseSuccess({ searchParams }: { searchParams: Promise<{ session_id?: string }> }) {
  const { session_id } = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  // Confirm directly with Stripe so levels unlock straight away (the webhook is a backup).
  const confirmed = Boolean(userId && session_id && await confirmCheckout(session_id, userId));
  return <main className="site-main ih-purchase-done">
    <nav className="nav shell"><Link className="brand" href="/" aria-label="IGNITEHUB home"><BrandLogo /></Link></nav>
    <section className="shell ih-purchase-card">
      <div className="ih-purchase-medal" aria-hidden="true">🎉</div>
      <h1>You&apos;re in.<br/><em>Let&apos;s build it.</em></h1>
      <p>{confirmed ? "Your levels are unlocked." : "Payment received. Your levels unlock in a few seconds. Refresh if they still look locked."}</p>
      <div className="hero-actions"><Link className="button button-primary" href="/missions">Let&apos;s go 🚀</Link></div>
      <small className="ih-qualification">Receipt sent to your email. Help: ignitehubapp@gmail.com</small>
    </section>
  </main>;
}
