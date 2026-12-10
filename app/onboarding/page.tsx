import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { saveOnboarding } from "./actions";

const interests = ["Technology","Fitness","Fashion","Food & drink","Beauty","Cars","Property","Media & content","Home & lifestyle","Sport"];
const skills = ["Sales","Marketing","Communication","Design","Technology","Operations","Making things","Customer service","Leadership","Project management"];
const industries = ["Digital products","E-commerce","Services","Food & drink","Fitness & wellbeing","Creative & media","Trades & local services","Technology"];

export default async function OnboardingPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) redirect("/login");
  const { data: profile } = await supabase.from("profiles").select("onboarding_completed_at").eq("id", userId).maybeSingle();
  if (profile?.onboarding_completed_at) redirect("/dashboard");
  const { error } = await searchParams;

  return <main className="auth-shell onboarding-shell">
    <Link className="brand auth-brand" href="/"><span className="brand-mark">I</span> IGNITE<span>HUB</span></Link>
    <section className="onboarding-card">
      <div className="eyebrow"><span className="pulse" /> PLAYER SETUP · 01 / 01</div>
      <h1 className="auth-title">Let’s get to<br/><em>know you.</em></h1>
      <p className="auth-description">Your answers shape the opportunities we show you. This is your starting point, not a test.</p>
      {error && <p className="form-message error">{error}</p>}
      <form action={saveOnboarding} className="onboarding-form">
        <label>Your name<input name="display_name" maxLength={60} placeholder="What should we call you?" required /></label>
        <label>Your experience<textarea name="background" rows={3} maxLength={500} placeholder="Work, education, experience or anything useful..." /></label>
        <div className="form-two">
          <label>Starting capital (£)<input name="startup_capital_gbp" type="number" min="0" max="10000000" defaultValue="500" required /></label>
          <label>Hours available each week<input name="hours_per_week" type="number" min="1" max="168" defaultValue="10" required /></label>
        </div>
        <fieldset><legend>What are you interested in?</legend><div className="choice-grid">{interests.map(x=><label className="choice" key={x}><input type="checkbox" name="interests" value={x}/><span>{x}</span></label>)}</div></fieldset>
        <fieldset><legend>What are your skills?</legend><div className="choice-grid">{skills.map(x=><label className="choice" key={x}><input type="checkbox" name="skills" value={x}/><span>{x}</span></label>)}</div></fieldset>
        <fieldset><legend>Which business areas appeal to you?</legend><div className="choice-grid">{industries.map(x=><label className="choice" key={x}><input type="checkbox" name="industries" value={x}/><span>{x}</span></label>)}</div></fieldset>
        <div className="form-two">
          <label>Risk comfort<select name="risk_tolerance" defaultValue="balanced"><option value="low">Prefer lower risk</option><option value="balanced">Balanced approach</option><option value="high">Comfortable taking risks</option></select></label>
          <label>Your ambition<select name="ambition" defaultValue="side_income"><option value="side_income">Extra income alongside work</option><option value="full_time">Full-time business</option><option value="scalable">Build something scalable</option><option value="explore">Explore my options</option></select></label>
        </div>
        <button className="button button-primary auth-submit" type="submit">Build my profile <span>↗</span></button>
      </form>
    </section>
    <p className="auth-foot">YOUR JOURNEY. YOUR PACE.</p>
  </main>;
}
