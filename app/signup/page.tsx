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
        <label>Create password<input name="password" type="password" autoComplete="new-password" minLength={8} placeholder="At least 8 characters" required/></label>
        <button className="button button-primary auth-submit" type="submit">Create free account <span>↗</span></button>
      </form>
      <form action={resendConfirmation} className="auth-resend-form">
        <label>Already signed up? Resend your confirmation email
          <input name="email" type="email" autoComplete="email" placeholder="Enter your email again" required/>
        </label>
        <button className="button button-outline auth-resend-button" type="submit">Resend confirmation email</button>
      </form>
      <p className="auth-legal">By continuing, you agree to use IGNITEHUB responsibly. Business outcomes are never guaranteed.</p>
      <p className="auth-switch">Already have an account? <Link href="/login">Log in</Link></p>
    </section>
    <p className="auth-foot">FROM ZERO TO LAUNCHED.</p>
  </main>;
}
