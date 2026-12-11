import Link from "next/link";
import { requestPasswordReset as sendPasswordReset } from "../login/actions";

export default async function ForgotPasswordPage({searchParams}:{searchParams:Promise<{error?:string;message?:string}>}) {
 const query=await searchParams;
 return <main className="auth-shell"><Link className="brand auth-brand" href="/"><span className="brand-mark">I</span> IGNITE<span>HUB</span></Link><section className="auth-card"><div className="eyebrow"><span className="pulse"/> ACCOUNT RECOVERY</div><h1 className="auth-title">Let&apos;s get you<br/><em>back in.</em></h1><p className="auth-description">Enter your account email and we&apos;ll send a secure password reset link.</p>{query.error&&<p className="form-message error">{query.error}</p>}{query.message&&<p className="form-message success">{query.message}</p>}<form action={sendPasswordReset} className="auth-form"><label>Email address<input name="email" type="email" autoComplete="email" placeholder="you@example.com" required/></label><button className="button button-primary auth-submit" type="submit">Send reset link <span>↗</span></button></form><p className="auth-switch"><Link href="/login">← Back to log in</Link></p></section><p className="auth-foot">FROM ZERO TO LAUNCHED.</p></main>;
}
