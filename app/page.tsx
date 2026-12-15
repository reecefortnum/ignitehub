import Link from "next/link";
import Reveal from "./components/Reveal";
import BrandLogo from "./components/BrandLogo";
import IntroSequence from "./components/IntroSequence";
import PricingSection from "./components/PricingSection";
import MakeItBack from "./components/MakeItBack";
import { PLANS, formatPounds } from "@/lib/pricing";

const steps = [
  { n:"01", icon:"🧭", title:"Take the quiz" },
  { n:"02", icon:"💡", title:"Get your idea" },
  { n:"03", icon:"🧱", title:"Build it" },
  { n:"04", icon:"🚀", title:"Launch it" },
];
const stages = [
  { n:"01", icon:"🧭", name:"DISCOVER", title:"Find it", color:"peach" },
  { n:"02", icon:"🎯", name:"DEFINE", title:"Know who", color:"purple" },
  { n:"03", icon:"🛠️", name:"BUILD", title:"Build it", color:"blue" },
  { n:"04", icon:"🗣️", name:"VALIDATE", title:"Test it", color:"green" },
  { n:"05", icon:"📦", name:"PREPARE", title:"Get ready", color:"yellow" },
  { n:"06", icon:"🏁", name:"LAUNCH", title:"Launch", color:"pink" },
];

const notices: Record<string,string> = {
  error: "We couldn\u2019t start checkout. Nothing was charged. Please try again in a moment.",
  unavailable: "Payments are being set up. Join free with Discover and we\u2019ll let you know when Launch opens.",
};

export default async function Home({ searchParams }: { searchParams: Promise<{ checkout?: string }> }) {
  const { checkout } = await searchParams;
  return <main className="site-main ih-home">
    <IntroSequence />
    <nav className="nav shell"><Link className="brand" href="/" aria-label="IGNITEHUB home"><BrandLogo /></Link><div className="nav-links"><a href="#how-it-works">How it works</a><a href="#journey">The journey</a><a href="#pricing">Pricing</a></div><Link className="nav-login" href="/login">Log in <span>↗</span></Link></nav>

    <section className="ih-hero shell">
      <div className="ih-hero-copy">
        <h1>Start your own<br/><em>business.</em></h1>
        <p className="hero-lede">No idea needed. Free to start.</p>
        <div className="hero-actions"><Link className="button button-primary ih-main-cta" href="/signup">Let’s go 🚀</Link></div>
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
      </div>
    </section>

    <section className="ih-how" id="how-it-works"><div className="shell">
      <Reveal className="ih-section-intro"><h2>How it <em>works</em></h2></Reveal>
      <div className="ih-steps">{steps.map((s,i)=><Reveal className="ih-step" delay={i*90} key={s.n}><div className="ih-step-art"><span>{s.icon}</span><b>{s.n}</b><i className="ih-step-spark">✦</i></div><h3>{s.title}</h3></Reveal>)}</div>
      <Reveal className="ih-quiz-banner"><div className="ih-quiz-orb">✳</div><div><h3>Takes 1 minute.</h3></div><Link className="button button-primary" href="/signup">Take the quiz</Link></Reveal>
    </div></section>

    <section className="ih-maths shell" id="maths"><Reveal className="ih-section-intro"><h2>Do the <em>maths.</em></h2><p>Launch is {formatPounds(PLANS.find(p=>p.id==="launch")!.pricePence)}. Here’s how fast some ideas could cover it.</p></Reveal>
      <div className="ih-maths-grid">{[["Pet care on demand",120],["Mobile vehicle care",650],["Niche digital templates",80]].map(([t,c],i)=><Reveal key={t as string} delay={i*90} className="ih-maths-card"><h3>{t as string}</h3><MakeItBack title={t as string} startup={c as number}/></Reveal>)}</div>
    </section>

    <section className="ih-journey shell" id="journey"><Reveal className="ih-journey-head"><div><h2>6 levels to <em>launch.</em></h2></div></Reveal>
      <div className="ih-stage-grid">{stages.map((s,i)=><Reveal className={`ih-stage-card ${s.color}`} delay={i*65} key={s.n}><div className="ih-stage-top"><span>{s.icon}</span><small>{s.n}</small></div><div className="ih-stage-art"><div className="ih-stage-shape"/><b>{s.n}</b></div><h3>{s.title}</h3><span className="ih-stage-arrow">↗</span></Reveal>)}</div>
    </section>

    <section className="ih-promise"><div className="shell ih-promise-inner"><Reveal><h2>Don’t just learn it.<br/><em>Launch it.</em></h2><div className="ih-proof-points"><span>✓ Your own offer</span><span>✓ Your own page</span><span>✓ Real customers</span></div><Link className="button button-primary" href="/signup">Start free</Link><small className="ih-qualification">Income isn’t guaranteed.</small></Reveal><div className="ih-finish-art"><div className="finish-glow"/><div className="finish-confetti">✦　✧　✦</div><div className="finish-sign"><span>OPEN</span><b>YOUR<br/>BUSINESS</b><small>YOU MADE IT.</small></div><div className="finish-medal">🏆<small>LAUNCHED</small></div><div className="finish-stars">✦　✧　✦</div></div></div></section>

    <PricingSection notice={checkout ? notices[checkout] : undefined} />

    <section className="ih-final shell"><Reveal className="ih-final-card"><h2>Ready? <em>Let’s go.</em></h2><Link className="button button-primary ih-main-cta" href="/signup">Start free 🚀</Link></Reveal></section>
    <footer className="footer shell"><Link className="brand" href="/"><span className="brand-mark">I</span><span>IGNITE<span className="brand-muted">HUB</span></span></Link><span>© {new Date().getFullYear()} IGNITEHUB</span></footer>
  </main>;
}
