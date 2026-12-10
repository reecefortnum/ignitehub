import Link from "next/link";
import { updatePassword } from "../login/actions";

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return <main className="auth-shell">
    <Link className="brand auth-brand" href="/"><span className="brand-mark">I</span> IGNITE<span>HUB</span></Link>
    <section className="auth-card">
      <div className="eyebrow"><span className="pulse"/> NEW PASSWORD</div>
      <h1 className="auth-title">Set your<br/><em>new password.</em></h1>
      <p className="auth-description">Choose a new password with at least eight characters.</p>
      {error && <p className="form-message error">{error}</p>}
      <form action={updatePassword} className="auth-form">
        <label>New password<input name="password" type="password" autoComplete="new-password" minLength={8} required/></label>
        <label>Confirm new password<input name="confirm_password" type="password" autoComplete="new-password" minLength={8} required/></label>
        <button className="button button-primary auth-submit" type="submit">Update password <span>↗</span></button>
      </form>
    </section>
    <p className="auth-foot">FROM ZERO TO LAUNCHED.</p>
  </main>;
}
