import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { updatePassword } from "../login/actions";

export default async function ResetPasswordPage({searchParams}:{searchParams:Promise<{error?:string}>}) {
 const query=await searchParams;
 const supabase=await createClient();
 const {data:auth}=await supabase.auth.getClaims();
 if(!auth?.claims?.sub)redirect("/forgot-password?error=Open%20the%20password%20reset%20link%20from%20your%20email%20again.");
 return <main className="auth-shell"><Link className="brand auth-brand" href="/"><span className="brand-mark">I</span> IGNITE<span>HUB</span></Link><section className="auth-card"><div className="eyebrow"><span className="pulse"/> SECURE YOUR ACCOUNT</div><h1 className="auth-title">Choose a<br/><em>new password.</em></h1><p className="auth-description">Use at least 12 characters. A unique passphrase is best.</p>{query.error&&<p className="form-message error">{query.error}</p>}<form action={updatePassword} className="auth-form"><label>New password<input name="password" type="password" autoComplete="new-password" minLength={12} required placeholder="At least 12 characters"/></label><label>Confirm password<input name="confirm_password" type="password" autoComplete="new-password" minLength={12} required placeholder="Enter it again"/></label><button className="button button-primary auth-submit" type="submit">Update password <span>↗</span></button></form><p className="auth-switch"><Link href="/login">Back to log in</Link></p></section><p className="auth-foot">FROM ZERO TO LAUNCHED.</p></main>;
}
