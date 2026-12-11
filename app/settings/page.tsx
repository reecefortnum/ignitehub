import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { updateFounderSettings } from "./actions";
import "./settings.css";

export default async function SettingsPage({searchParams}:{searchParams:Promise<{saved?:string;error?:string}>}) {
 const query=await searchParams;
 const supabase=await createClient();
 const {data:auth}=await supabase.auth.getClaims();
 const userId=auth?.claims?.sub;
 if(!userId)redirect("/login");
 const [{data:profile},{data:user}]=await Promise.all([
  supabase.from("profiles").select("display_name,ambition,risk_tolerance,startup_capital_gbp,hours_per_week").eq("id",userId).maybeSingle(),
  supabase.auth.getUser()
 ]);
 const ambitions=[{value:"side_hustle",label:"Extra income"},{value:"full_time",label:"Work for myself"},{value:"scalable",label:"Build something bigger"}];
 return <main className="settings-shell"><header><Link href="/dashboard" className="settings-back">← Workspace</Link><span className="eyebrow">YOUR ACCOUNT</span><h1>Founder <em>settings.</em></h1><p>Keep your starting point up to date. Your idea matches will adjust as you do.</p></header>
 <section className="settings-card"><div className="settings-card-head"><div><span>ACCOUNT</span><h2>Your details</h2></div><small>{user.user?.email}</small></div>{query.saved&&<p className="settings-success" role="status">Your settings have been saved.</p>}{query.error&&<p className="settings-error" role="alert">We couldn&apos;t save those changes. Check the details and try again.</p>}
 <form action={updateFounderSettings}><label>What should we call you?<input name="display_name" defaultValue={profile?.display_name??""} minLength={2} maxLength={40} placeholder="Your first name" required/></label>
 <div className="settings-grid"><label>Starting budget (£)<input name="startup_capital_gbp" type="number" min={0} max={50000} step={50} defaultValue={profile?.startup_capital_gbp??500}/></label><label>Hours available each week<input name="hours_per_week" type="number" min={1} max={80} defaultValue={profile?.hours_per_week??5}/></label></div>
 <label>What are you building towards?<select name="ambition" defaultValue={profile?.ambition??"side_hustle"}>{ambitions.map(item=><option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
 <label>How much upfront risk feels comfortable?<select name="risk_tolerance" defaultValue={profile?.risk_tolerance??"medium"}><option value="low">Keep costs low</option><option value="medium">Balanced</option><option value="high">I can invest more</option></select></label>
 <button type="submit">Save settings <span>↗</span></button></form></section>
 <section className="settings-card settings-security"><div><span>SECURITY</span><h2>Keep your account safe.</h2><p>Change your password using a secure email reset link.</p></div><Link href="/forgot-password">Send password reset link ↗</Link></section>
 <footer><Link href="/dashboard">Back to your workspace</Link><span>IGNITEHUB · FOUNDER SETTINGS</span></footer></main>;
}
