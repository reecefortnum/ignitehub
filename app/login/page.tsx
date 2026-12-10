import Link from "next/link";
import { signIn } from "./actions";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; message?: string }> }) {
  const { error, message } = await searchParams;
  return <main className="auth-shell">
    <Link className="brand auth-brand" href="/"><span className="brand-mark">I</span> IGNITE<span>HUB</span></Link>
    <section className="auth-card">
      <div className="eyebrow"><span className="pulse"/> WELCOME BACK</div>
      <h1 className="auth-title">Your next level<br/><em>awaits.</em></h1>
      <p className="auth-description">Pick up where you left off. Your business journey is waiting.</p>
      {error && <p className="form-message error">{error}</p>}
      {message && <p className="form-message success">{message}</p>}
      <form action={signIn} className="auth-form">
        <label>Email address<input name="email" type="email" autoComplete="email" placeholder="you@example.com" required/></label>
        <label>Password<input name="password" type="password" autoComplete="current-password" placeholder="Your password" required/></label>
        <button className="button button-primary auth-submit" type="submit">Log in <span>↗</span></button>
      </form>
      <p className="auth-switch"><Link href="/forgot-password">Forgot your password?</Link></p>
      <p className="auth-switch">New to IGNITEHUB? <Link href="/signup">Create an account</Link></p>
    </section>
    <p className="auth-foot">FROM ZERO TO LAUNCHED.</p>
  </main>;
}
