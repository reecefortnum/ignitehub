import Link from "next/link";
import Reveal from "./components/Reveal";

const stages = [
  { number: "01", icon: "💡", title: "Find your thing", copy: "Get business ideas that actually fit you.", tag: "DISCOVER" },
  { number: "02", icon: "🎯", title: "Make it make sense", copy: "Work out who it's for and why they'd care.", tag: "DEFINE" },
  { number: "03", icon: "🛠️", title: "Build the basics", copy: "Shape your offer, price and brand.", tag: "BUILD" },
  { number: "04", icon: "🗣️", title: "See if people want it", copy: "Talk to real people. Get real feedback.", tag: "VALIDATE" },
  { number: "05", icon: "🚀", title: "Get launch-ready", copy: "Sort your socials, setup and first customers plan.", tag: "PREPARE" },
  { number: "06", icon: "🏁", title: "Open your doors", copy: "Put your business out there and start taking enquiries.", tag: "LAUNCH" },
];

export default function Home() {
  return (
    <main className="site-main">
      <nav className="nav shell">
        <Link className="brand" href="/" aria-label="IGNITEHUB home"><span className="brand-mark">I</span><span>IGNITE<span className="brand-muted">HUB</span></span></Link>
        <div className="nav-links"><a href="#how-it-works">How it works</a><a href="#journey">Your journey</a></div>
        <Link className="nav-login" href="/login">Log in <span aria-hidden="true">↗</span></Link>
      </nav>

      <section className="hero shell">
        <div className="hero-copy">
          <div className="eyebrow"><span className="pulse" /> YOUR IDEA. YOUR NEXT LEVEL.</div>
          <h1>Got an idea?<br /><em>Let’s make it real.</em></h1>
          <p className="hero-lede">Turn that “one day” business idea into something real. We’ll help you figure it out, build it and get it ready for customers.</p>
          <div className="hero-actions">
            <Link className="button button-primary" href="/discover">Find my business idea <span>↗</span></Link>
            <a className="button button-quiet" href="#how-it-works">Show me how <span>↓</span></a>
          </div>
          <div className="hero-note"><span className="note-dot" /> Free to start. No business experience needed.</div>
          <div className="hero-social-proof"><span className="tiny-avatars"><i>✦</i><i>⚡</i><i>✳</i></span><span>Big ideas start small.</span></div>
        </div>

        <div className="hero-visual" aria-label="Illustration of an IGNITEHUB player dashboard">
          <div className="visual-spark spark-one">✦</div><div className="visual-spark spark-two">✳</div><div className="visual-spark spark-three">✧</div>
          <div className="hero-halo" />
          <div className="hero-art-card">
            <div className="art-top"><span className="art-logo"><b>I</b> IGNITEHUB</span><span className="online-pill"><i /> YOUR WORLD</span></div>
            <div className="avatar-scene">
              <div className="scene-sun" /><div className="scene-mountain mountain-back" /><div className="scene-mountain mountain-front" />
              <div className="character"><div className="character-hair" /><div className="character-head"><i /><i /><b /></div><div className="character-body"><span /></div><div className="character-arm" /></div>
              <div className="scene-flag">✦</div>
              <div className="scene-caption"><span>NEW ADVENTURE</span><strong>Your story starts here.</strong></div>
            </div>
            <div className="art-progress">
              <div className="progress-label"><span>YOUR FIRST QUEST</span><b>0 / 6</b></div>
              <div className="progress-track"><i /></div>
              <div className="quest-row"><span className="quest-icon">💡</span><span><b>Find your business idea</b><small>Let&apos;s find something that fits you.</small></span><span className="quest-arrow">↗</span></div>
            </div>
          </div>
          <div className="float-card float-xp"><span className="xp-gem">✦</span><span><b>+100 XP</b><small>First steps!</small></span></div>
          <div className="float-card float-level"><span className="level-badge">01</span><span><b>LEVEL ONE</b><small>Every founder starts here.</small></span></div>
          <div className="visual-caption">YOUR BUSINESS JOURNEY STARTS HERE</div>
        </div>
        <div className="hero-bottom"><span>IDEA <i>✦</i> BUILD <i>✦</i> LAUNCH</span><span>MADE FOR FIRST-TIME FOUNDERS</span></div>
      </section>

      <section className="intro-section" id="how-it-works">
        <div className="shell intro-grid">
          <Reveal className="intro-heading"><div className="eyebrow">NO CLUE WHERE TO START? PERFECT.</div><h2>You bring the idea.<br />We’ll bring the <em>game plan.</em></h2></Reveal>
          <Reveal className="intro-copy" delay={120}><p>Starting a business can feel like a lot. What do you sell? Who buys it? How much money do you need?</p><p>IGNITEHUB breaks the big stuff into small, doable missions. You’ll always know what to do next — and why it matters.</p><div className="mini-promise"><span>✓</span> No experience needed <span>✓</span> One step at a time</div></Reveal>
        </div>
      </section>

      <section className="journey-section shell" id="journey">
        <Reveal className="section-heading"><div><div className="eyebrow">THE SIX-LEVEL JOURNEY</div><h2>Small steps.<br /><em>Big main-character energy.</em></h2></div><p>Six stages. Loads of little wins.<br />One real business at the end.</p></Reveal>
        <div className="steps-grid">
          {stages.map((stage, index) => <Reveal className="step-card" delay={index * 75} key={stage.number}><div className="step-card-top"><span className="step-icon">{stage.icon}</span><span className="step-number">LEVEL {stage.number}</span></div><span className="step-tag">{stage.tag}</span><h3>{stage.title}</h3><p>{stage.copy}</p><span className="step-arrow">↗</span></Reveal>)}
        </div>
      </section>

      <section className="feature-band">
        <div className="shell feature-grid">
          <Reveal className="feature-copy"><div className="eyebrow">YOUR OWN LITTLE CORNER OF THE INTERNET</div><h2>Build your character.<br /><em>Build your business.</em></h2><p>Pick your avatar, earn XP for real progress and watch your idea turn into a proper business. This is your journey — make it yours.</p><Link className="text-link" href="/signup">I’m ready. Let’s go <span>↗</span></Link></Reveal>
          <Reveal className="profile-card" delay={130}>
            <div className="profile-top"><span>YOUR PLAYER CARD</span><span className="profile-menu">•••</span></div>
            <div className="profile-avatar"><div className="avatar-glow" /><div className="avatar-person"><i /><b /><span /></div><span className="avatar-star">✦</span></div>
            <div className="profile-name">THE FUTURE FOUNDER</div><div className="profile-rank">LEVEL 01 · THE BEGINNING</div>
            <div className="profile-xp"><span>EXPERIENCE</span><b>100 <small>/ 500 XP</small></b></div><div className="profile-track"><i /></div>
            <div className="profile-stats"><div><b>01</b><span>QUESTS DONE</span></div><div><b>06</b><span>LEVELS AHEAD</span></div><div><b>∞</b><span>POSSIBILITIES</span></div></div>
          </Reveal>
        </div>
      </section>

      <section className="cta-section shell">
        <Reveal className="cta-panel"><div className="cta-decoration">✦</div><div className="eyebrow"><span className="pulse" /> YOUR FIRST QUEST IS WAITING</div><h2>Stop saying<br />“one day”. <em>Start today.</em></h2><p>You don’t need the perfect idea or loads of money. Just start with you. We’ll take it from there.</p><Link className="button button-primary" href="/discover">Let’s find my idea <span>↗</span></Link><div className="cta-orbit orbit-a" /><div className="cta-orbit orbit-b" /></Reveal>
      </section>

      <footer className="footer shell"><Link className="brand" href="/"><span className="brand-mark">I</span><span>IGNITE<span className="brand-muted">HUB</span></span></Link><span>From “one day” to day one.</span><span>© {new Date().getFullYear()} IGNITEHUB</span></footer>
    </main>
  );
}
