import Link from "next/link";
const steps = [
  { number: "01", title: "Discover", description: "Find a business opportunity shaped around your skills, interests and resources." },
  { number: "02", title: "Define", description: "Turn a promising idea into a clear customer, problem, offer and business model." },
  { number: "03", title: "Build", description: "Create the foundations: pricing, costs, brand and the way your business will operate." },
  { number: "04", title: "Validate", description: "Test your assumptions with real people before committing to the full launch." },
  { number: "05", title: "Prepare", description: "Bring your marketing, sales, operations and launch checklist together." },
  { number: "06", title: "Launch", description: "Open your business to customers with a practical route to enquiries and payments." },
];

export default function Home() {
  return (
    <main>
      <nav className="nav shell">
        <a className="brand" href="/" aria-label="IGNITEHUB home"><span className="brand-mark">I</span> IGNITE<span>HUB</span></Link>
        <div className="nav-links"><a href="#how-it-works">How it works</Link><a href="#journey">The journey</Link></div>
        <a className="nav-login" href="/login">Log in <span aria-hidden="true">↗</span></Link>
      </nav>

      <section className="hero shell">
        <div className="hero-copy">
          <div className="eyebrow"><span className="pulse" /> YOUR NEXT CHAPTER STARTS HERE</div>
          <h1>From zero<br />to <em>launched.</em></h1>
          <p className="hero-lede">The business-building platform that turns your ambition into a plan — and your plan into a real business.</p>
          <div className="hero-actions">
            <a className="button button-primary" href="/discover">Discover your business <span>↗</span></Link>
            <a className="button button-quiet" href="#how-it-works">See how it works <span>↓</span></Link>
          </div>
          <div className="hero-note"><span className="note-dot" /> Start free. Build at your own pace.</div>
        </div>

        <div className="hero-visual" aria-label="Illustration of the IGNITEHUB business-building dashboard">
          <div className="visual-glow" />
          <div className="orbit orbit-one" /><div className="orbit orbit-two" />
          <div className="dashboard-card">
            <div className="dash-top"><div className="dash-brand"><span className="mini-mark">I</span> IGNITEHUB</div><span className="dash-status">YOUR JOURNEY</span></div>
            <div className="dash-greeting">YOUR NEXT MOVE</div>
            <div className="dash-title">Build something<br /><span>that’s yours.</span></div>
            <div className="dash-progress"><div><span>YOUR PROGRESS</span><strong>01 <small>/ 06</small></strong></div><div className="progress-track"><i /></div></div>
            <div className="dash-mission"><div className="mission-icon">✳</div><div><span>FIRST MISSION</span><strong>Find your opportunity</strong><small>Discover a business worth building.</small></div><span className="mission-arrow">↗</span></div>
          </div>
          <div className="floating-chip chip-top"><span className="chip-icon">✦</span><div><strong>YOUR POTENTIAL</strong><small>Starts with one idea.</small></div></div>
          <div className="floating-chip chip-bottom"><span className="chip-level">01</span><div><strong>LEVEL ONE</strong><small>Every move counts.</small></div></div>
          <div className="visual-caption">A new way to build your future.</div>
        </div>
        <div className="hero-bottom"><span>IDEA → OPPORTUNITY → BUSINESS</span><span>BUILT FOR THE AMBITIOUS</span></div>
      </section>

      <section className="intro-section" id="how-it-works">
        <div className="shell intro-grid">
          <div><div className="eyebrow">MORE THAN AN IDEA GENERATOR</div><h2>Stop wondering<br />what if. Start <em>building.</em></h2></div>
          <div className="intro-copy"><p>Starting a business can feel overwhelming when you don’t know where to begin. IGNITEHUB gives you the structure, guidance and momentum to move forward — one meaningful step at a time.</p><p>Think of it as your business journey, with an AI mentor in your corner and real progress you can see.</p></div>
        </div>
      </section>

      <section className="journey-section shell" id="journey">
        <div className="section-heading"><div><div className="eyebrow">THE IGNITEHUB METHOD</div><h2>Six stages. <em>One launch.</em></h2></div><p>Not another course to watch.<br />A business to build.</p></div>
        <div className="steps-grid">
          {steps.map((step) => <article className="step-card" key={step.number}><span className="step-number">{step.number}</span><span className="step-line" /><h3>{step.title}</h3><p>{step.description}</p></article>)}
        </div>
      </section>

      <section className="cta-section shell">
        <div className="cta-panel"><div className="eyebrow"><span className="pulse" /> YOUR FIRST MISSION</div><h2>Find the business<br />you were <em>made to build.</em></h2><p>Start with what you know. Discover what’s possible. Take the first step today.</p><a className="button button-primary" href="/discover">Start discovering <span>↗</span></Link><div className="cta-orb" /></div>
      </section>

      <footer className="footer shell"><a className="brand" href="/"><span className="brand-mark">I</span> IGNITE<span>HUB</span></Link><span>From zero to launched.</span><span>© {new Date().getFullYear()} IGNITEHUB</span></footer>
    </main>
  );
}
