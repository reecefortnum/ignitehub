import Link from "next/link";
import { signUp, resendConfirmation } from "../login/actions";

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ error?: string; message?: string }> }) {
  const { error, message } = await searchParams;
  return <main className="auth-shell">
    <Link className="brand auth-brand" href="/"><span className="brand-mark">I</span> IGNITE<span>HUB</span></Link>
    <section className="auth-card">
      <div className="eyebrow"><span className="pulse"/> YOUR JOURNEY STARTS HERE</div>
      <h1 className="auth-title">Make your<br/><em>first move.</em></h1>
      <p className="auth-description">Create your free account. Discover what you could build, then take it one step at a time.</p>
      {error && <p className="form-message error">{error}</p>}
      {message && <p className="form-message success">{message}</p>}
      <form action={signUp} className="auth-form">
        <label>Email address<input name="email" type="email" autoComplete="email" placeholder="you@example.com" required/></label>
        <label>Create password<input name="password" type="password" autoComplete="new-password" minLength={12} placeholder="At least 12 characters" required/></label>
        <button className="button button-primary auth-submit" type="submit">Create free account <span>↗</span></button>
      </form>
      <section className="auth-resend-panel" aria-labelledby="resend-heading">
        <h2 className="auth-resend-heading" id="resend-heading">Already registered?</h2>
        <p className="auth-resend-copy">If you’re waiting for your confirmation link, request a fresh email here.</p>
        <form action={resendConfirmation} className="auth-resend-form">
          <label htmlFor="resend-email">Account email</label>
          <input id="resend-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required/>
          <button className="button button-outline auth-resend-button" type="submit">Send a new confirmation email <span>↗</span></button>
        </form>
      </section>
      <p className="auth-legal">By continuing, you agree to use IGNITEHUB responsibly. Business outcomes are never guaranteed.</p>
      <p className="auth-switch">Already have an account? <Link href="/login">Log in</Link></p>
    </section>
    <p className="auth-foot">FROM ZERO TO LAUNCHED.</p>
  </main>;
}
