import Link from "next/link";
import BrandLogo from "../../components/BrandLogo";

export const metadata = { title: "You're in | IGNITEHUB" };

export default function PurchaseSuccess() {
  return <main className="site-main ih-purchase-done">
    <nav className="nav shell"><Link className="brand" href="/" aria-label="IGNITEHUB home"><BrandLogo /></Link></nav>
    <section className="shell ih-purchase-card">
      <div className="ih-purchase-medal" aria-hidden="true">✦</div>
      <div className="eyebrow"><span className="pulse"/> PAYMENT RECEIVED</div>
      <h1>You&apos;re in.<br/><em>Let&apos;s build it.</em></h1>
      <p>Your new stages unlock as soon as Stripe confirms the payment, usually within a few seconds. If a stage still shows as locked, refresh your journey in a moment.</p>
      <div className="hero-actions"><Link className="button button-primary" href="/missions">Open my journey <span>↗</span></Link><Link className="button button-quiet" href="/dashboard">Go to my dashboard</Link></div>
      <small className="ih-qualification">A receipt is on its way to your email. Need help? Contact ignitehubapp@gmail.com.</small>
    </section>
  </main>;
}
