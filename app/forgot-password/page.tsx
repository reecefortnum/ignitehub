import Link from "next/link";
import { requestPasswordReset } from "../login/actions";

export default async function ForgotPasswordPage({ searchParams }: { searchParams: Promise<{ error?: string; message?: string }> }) {
  const { error, message } = await searchParams;
  return <main className="auth-shell">
    <Link className="brand auth-brand" href="/"><span className="brand-mark">I</span> IGNITE<span>HUB</span></Link>
    <section className="auth-card">
      <div className="eyebrow"><span className="pulse"/> ACCOUNT RECOVERY</div>
      <h1 className="auth-title">Back on<br/><em>track.</em></h1>
      <p className="auth-description">Enter the email address on your account. If it exists, we’ll send you a secure password reset link.</p>
      {error && <p className="form-message error">{error}</p>}
      {message && <p className="form-message success">{message}</p>}
      <form action={requestPasswordReset} className="auth-form">
        <label>Email address<input name="email" type="email" autoComplete="email" placeholder="you@example.com" required/></label>
        <button className="button button-primary auth-submit" type="submit">Send reset link <span>↗</span></button>
      </form>
      <p className="auth-switch"><Link href="/login">Back to log in</Link></p>
    </section>
    <p className="auth-foot">FROM ZERO TO LAUNCHED.</p>
  </main>;
}
