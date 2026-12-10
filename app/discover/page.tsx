import Link from "next/link";

export default function DiscoverPage() {
  return (
    <main className="auth-shell">
      <Link className="brand" href="/"><span className="brand-mark">I</span> IGNITE<span>HUB</span></Link>
      <section className="auth-card discover-card">
        <div className="eyebrow"><span className="pulse" /> YOUR FIRST MISSION</div>
        <h1 className="auth-title">Discover what<br />you could <em>build.</em></h1>
        <p className="auth-copy">Your business journey starts with an opportunity that fits your skills, interests, resources and ambitions.</p>
        <div className="discover-points">
          <p><span>01</span> Tell us what you know and enjoy.</p>
          <p><span>02</span> Set your available time and starting budget.</p>
          <p><span>03</span> Explore tailored business opportunities.</p>
        </div>
        <Link className="button button-primary auth-submit" href="/signup">Create your free account <span>↗</span></Link>
        <p className="auth-foot">Already started? <Link href="/login">Sign in</Link></p>
      </section>
    </main>
  );
}
