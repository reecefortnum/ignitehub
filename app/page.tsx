import Link from "next/link";
import Reveal from "./components/Reveal";

const steps = [
  { n:"01", icon:"🧭", title:"Take the quiz", copy:"A few quick answers. No idea needed." },
  { n:"02", icon:"💡", title:"Find your idea", copy:"Explore business ideas matched to you." },
  { n:"03", icon:"🧱", title:"Build the business", copy:"Create your offer, brand and plan." },
  { n:"04", icon:"🚀", title:"Launch for real", copy:"Get set up to welcome customers." },
];
const stages = [
  { n:"01", icon:"🧭", name:"DISCOVER", title:"Find your direction", color:"peach" },
  { n:"02", icon:"🎯", name:"DEFINE", title:"Know your customer", color:"purple" },
  { n:"03", icon:"🛠️", name:"BUILD", title:"Create your offer", color:"blue" },
  { n:"04", icon:"🗣️", name:"VALIDATE", title:"Get real feedback", color:"green" },
  { n:"05", icon:"📦", name:"PREPARE", title:"Get launch-ready", color:"yellow" },
  { n:"06", icon:"🏁", name:"LAUNCH", title:"Open your doors", color:"pink" },
];

export default function Home() {
  return <main className="site-main ih-home">
    <nav className="nav shell"><Link className="brand" href="/" aria-label="IGNITEHUB home"><span className="brand-mark">I</span><span>IGNITE<span className="brand-muted">HUB</span></span></Link><div className="nav-links"><a href="#how-it-works">How it works</a><a href="#journey">The journey</a></div><Link className="nav-login" href="/login">Log in <span>↗</span></Link></nav>

    <section className="ih-hero shell">
      <div className="ih-hero-copy">
        <div className="eyebrow"><span className="pulse"/> YOUR BUSINESS STARTS HERE</div>
        <div className="ih-kicker">NO IDEA? <span>NO PROBLEM.</span></div>
        <h1>We’ll help you<br/><em>find your thing.</em></h1>
        <p className="hero-lede">Take a quick quiz. Discover a business idea that fits you. Build it step by step. Launch it.</p>
        <div className="hero-actions"><Link className="button button-primary ih-main-cta" href="/signup">Find my business idea <span>↗</span></Link><a className="button button-quiet" href="#how-it-works">See how it works ↓</a></div>
        <div className="ih-trust"><span>✦</span> No idea needed <i/> No experience needed <i/> Free to start</div>
      </div>
      <div className="ih-hero-art" aria-label="Illustrated business ideas and progress">
        <div className="ih-orbit ih-orbit-one"/><div className="ih-orbit ih-orbit-two"/>
        <div className="ih-pop ih-pop-idea"><span>💡</span><b>IDEA FOUND</b><small>Something that fits you</small></div>
        <div className="ih-pop ih-pop-xp"><span>✦</span><b>+100 XP</b><small>First step complete</small></div>
        <div className="ih-world">
          <div className="ih-world-sun"/><div className="ih-world-cloud cloud-a"/><div className="ih-world-cloud cloud-b"/>
          <div className="ih-world-hill hill-a"/><div className="ih-world-hill hill-b"/>
          <div className="ih-store"><div className="store-awning"><i/><i/><i/><i/><i/></div><div className="store-window"><b>YOUR</b><b>BUSINESS</b></div><div className="store-door"/></div>
          <div className="ih-path"/>
          <div className="ih-person"><div className="person-hair"/><div className="person-head"/><div className="person-body"/><div className="person-leg leg-a"/><div className="person-leg leg-b"/></div>
          <div className="ih-flag">✦</div>
        </div>
        <div className="ih-mini-quest"><span>01</span><div><b>Your first mission</b><small>Find a business idea</small></div><strong>↗</strong></div>
        <div className="ih-art-caption">FROM ZERO <span>→</span> FOUNDER</div>
      </div>
      <div className="ih-hero-foot"><span>YOUR JOURNEY STARTS WITH YOU</span><span>01 / 06 STAGES</span></div>
    </section>

    <section className="ih-how" id="how-it-works"><div className="shell">
      <Reveal className="ih-section-intro"><div className="eyebrow">IT REALLY IS THAT SIMPLE</div><h2>You don’t need an idea.<br/><em>We’ll help you find one.</em></h2><p>Answer a few questions about you. We’ll take it from there.</p></Reveal>
      <div className="ih-steps">{steps.map((s,i)=><Reveal className="ih-step" delay={i*90} key={s.n}><div className="ih-step-art"><span>{s.icon}</span><b>{s.n}</b><i className="ih-step-spark">✦</i></div><small>STEP {s.n}</small><h3>{s.title}</h3><p>{s.copy}</p></Reveal>)}</div>
      <Reveal className="ih-quiz-banner"><div className="ih-quiz-orb">✳</div><div><small>YOUR FIRST MOVE</small><h3>Let’s find a business that fits you.</h3><p>A few quick questions. No business plan. No big decisions.</p></div><Link className="button button-primary" href="/signup">Take the quiz ↗</Link></Reveal>
    </div></section>

    <section className="ih-journey shell" id="journey"><Reveal className="ih-journey-head"><div><div className="eyebrow">THE SIX-STAGE QUEST</div><h2>From first thought<br/>to <em>first customer.</em></h2></div><p>Every stage gets you closer<br/>to opening your business.</p></Reveal>
      <div className="ih-stage-grid">{stages.map((s,i)=><Reveal className={`ih-stage-card ${s.color}`} delay={i*65} key={s.n}><div className="ih-stage-top"><span>{s.icon}</span><small>STAGE {s.n}</small></div><div className="ih-stage-art"><div className="ih-stage-shape"/><b>{s.n}</b></div><small className="ih-stage-label">{s.name}</small><h3>{s.title}</h3><span className="ih-stage-arrow">↗</span></Reveal>)}</div>
    </section>

    <section className="ih-promise"><div className="shell ih-promise-inner"><Reveal><div className="eyebrow"><span className="pulse"/> THE FINISH LINE</div><h2>Don’t just learn<br/>about business.<br/><em>Launch one.</em></h2><p>Complete the journey and build a real business, with an offer and a working way for customers to enquire, order or pay.</p><div className="ih-proof-points"><span>✓ A real product or service</span><span>✓ A clear price and offer</span><span>✓ A way to reach customers</span><span>✓ Ready-to-launch checklist</span></div><Link className="button button-primary" href="/signup">Start my journey ↗</Link><small className="ih-qualification">Your launch depends on completing the required work and applicable setup. Sales and income aren’t guaranteed.</small></Reveal><div className="ih-finish-art"><div className="finish-glow"/><div className="finish-confetti">✦　✧　✦</div><div className="finish-sign"><span>OPEN</span><b>YOUR<br/>BUSINESS</b><small>YOU MADE IT.</small></div><div className="finish-medal">🏆<small>LAUNCHED</small></div><div className="finish-stars">✦　✧　✦</div></div></div></section>

    <section className="ih-pricing shell"><div className="ih-pricing-card"><div className="eyebrow">THE COMPLETE BUSINESS-BUILDING SYSTEM</div><h2>Everything you need to<br/><em>get launch-ready.</em></h2><p>Discover is free. When you’re ready to build, unlock all six stages and the practical founder toolkit.</p><div className="ih-price">£69.99 <small>one-time payment</small></div><div className="ih-price-includes"><span>✓ Six-stage guided journey</span><span>✓ Editable business blueprint</span><span>✓ Pricing and break-even calculators</span><span>✓ Customer validation scripts</span><span>✓ Marketing and launch toolkit</span><span>✓ Downloadable launch plan</span></div><small className="ih-qualification">No subscription. No promise of sales or income. Payment activation will follow final test-mode verification.</small></div></section>\n\n    <section className="ih-final shell"><Reveal className="ih-final-card"><div className="ih-final-sticker">YOUR NEXT LEVEL<br/>STARTS HERE ✦</div><div className="eyebrow">NO IDEA. NO EXPERIENCE. NO PROBLEM.</div><h2>Just be ready<br/>to <em>start.</em></h2><p>We’ll help you turn that first step into a launched business.</p><Link className="button button-primary ih-main-cta" href="/signup">Find my business idea ↗</Link></Reveal></section>
    <footer className="footer shell"><Link className="brand" href="/"><span className="brand-mark">I</span><span>IGNITE<span className="brand-muted">HUB</span></span></Link><span>From zero to launched.</span><span>© {new Date().getFullYear()} IGNITEHUB</span></footer>
  </main>;
}
