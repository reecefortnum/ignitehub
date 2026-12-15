import Link from "next/link";
import Reveal from "./Reveal";
import { PLANS, formatPounds, payInThree } from "@/lib/pricing";

export default function PricingSection({ notice }: { notice?: string }) {
  return <section className="ih-pricing" id="pricing"><div className="shell">
    <Reveal className="ih-section-intro">
      <div className="eyebrow">PAY ONCE. KEEP IT.</div>
      <h2>Start free.<br/><em>Unlock when you&apos;re ready.</em></h2>
      <p>No subscriptions. Pick how far you want to go, and upgrade later by paying only the difference.</p>
    </Reveal>

    {notice && <p className="ih-pricing-notice" role="status">{notice}</p>}

    <div className="ih-plan-grid">
      {PLANS.map((plan, i) => <Reveal key={plan.id} delay={i * 80} className={`ih-plan ${plan.highlight ? "is-featured" : ""}`}>
        {plan.highlight && <span className="ih-plan-badge">{plan.highlight}</span>}
        <small className="ih-plan-name">{plan.name.toUpperCase()}</small>
        <p className="ih-plan-tagline">{plan.tagline}</p>
        <div className="ih-plan-price"><b>{formatPounds(plan.pricePence)}</b><span>one-time</span></div>
        <p className="ih-plan-split">or 3 payments of {payInThree(plan.pricePence)} with Klarna</p>
        <ul className="ih-plan-features">{plan.features.map(f => <li key={f}>{f}</li>)}</ul>
        <form action="/api/checkout" method="post">
          <input type="hidden" name="plan" value={plan.id} />
          <button className={`button ${plan.highlight ? "button-primary" : "ih-plan-button"}`} type="submit">Choose {plan.name} <span>↗</span></button>
        </form>
      </Reveal>)}
    </div>

    <Reveal className="ih-plan-free">
      <div><small>DISCOVER · FREE</small><h3>Not sure yet? Start with Discover.</h3><p>Take the quiz, get five ideas matched to you and your opportunity snapshot. No card needed.</p></div>
      <Link className="button button-quiet" href="/signup">Start free <span>↗</span></Link>
    </Reveal>

    <div className="ih-plan-assurances">
      <span>✓ Secure checkout by Stripe</span>
      <span>✓ Pay in full or split into 3 with Klarna</span>
      <span>✓ Got a founding code? Add it at checkout</span>
    </div>
    <small className="ih-qualification ih-plan-small">Prices include VAT where applicable. Klarna Pay in 3 is a form of credit; the total you pay is the same as the price shown. Your results depend on the work you put in; sales and income aren&apos;t guaranteed.</small>
  </div></section>;
}
