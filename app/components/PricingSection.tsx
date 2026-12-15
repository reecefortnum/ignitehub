import Link from "next/link";
import Reveal from "./Reveal";
import { PLANS, formatPounds, payInThree } from "@/lib/pricing";

export default function PricingSection({ notice }: { notice?: string }) {
  return <section className="ih-pricing" id="pricing"><div className="shell">
    <Reveal className="ih-section-intro">
      <h2>Pay once. <em>Keep it.</em></h2>
    </Reveal>

    {notice && <p className="ih-pricing-notice" role="status">{notice}</p>}

    <div className="ih-plan-grid">
      {PLANS.map((plan, i) => <Reveal key={plan.id} delay={i * 80} className={`ih-plan ${plan.highlight ? "is-featured" : ""}`}>
        {plan.highlight && <span className="ih-plan-badge">{plan.highlight}</span>}
        <small className="ih-plan-name">{plan.name.toUpperCase()}</small>
        <p className="ih-plan-tagline">{plan.tagline}</p>
        <div className="ih-plan-price"><b>{formatPounds(plan.pricePence)}</b><span>once</span></div>
        <p className="ih-plan-split">or 3 × {payInThree(plan.pricePence)} with Klarna</p>
        <ul className="ih-plan-features">{plan.features.map(f => <li key={f}>{f}</li>)}</ul>
        <form action="/api/checkout" method="post">
          <input type="hidden" name="plan" value={plan.id} />
          <button className={`button ${plan.highlight ? "button-primary" : "ih-plan-button"}`} type="submit">Get {plan.name}</button>
        </form>
      </Reveal>)}
    </div>

    <Reveal className="ih-plan-free">
      <div><h3>Not sure? Start free.</h3></div>
      <Link className="button button-quiet" href="/signup">Start free</Link>
    </Reveal>

    <div className="ih-plan-assurances">
      <span>🔒 Secure with Stripe</span>
      <span>🎟️ Got a code? Add it at checkout</span>
    </div>
    <small className="ih-qualification ih-plan-small">Klarna Pay in 3 is credit; you pay the same total. Income isn&apos;t guaranteed.</small>
  </div></section>;
}
