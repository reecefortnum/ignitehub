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

  return <main className="auth-shell onboarding-shell ih-onboarding">
    <Link className="brand auth-brand" href="/"><span className="brand-mark">I</span> IGNITE<span>HUB</span></Link>
    <section className="onboarding-card">
      <div className="ih-quiz-progress"><span>YOUR BUSINESS MATCH QUIZ</span><b>01 / 04</b></div>
      <div className="eyebrow"><span className="pulse"/> NO IDEA NEEDED</div>
      <h1 className="auth-title">Let’s find<br/><em>your thing.</em></h1>
      <p className="auth-description">A few quick questions. We’ll use your answers to find business ideas that could fit your life.</p>
      {error && <p className="form-message error">{error}</p>}
      <form action={saveOnboarding} className="onboarding-form">
        <label>First, what should we call you?<input name="display_name" maxLength={60} placeholder="Your first name" required /></label>
        <fieldset><legend>01 · What are you into?</legend><div className="choice-grid">{interests.map(x=><label className="choice" key={x}><input type="checkbox" name="interests" value={x}/><span>{x}</span></label>)}</div></fieldset>
        <fieldset><legend>02 · What are you good at?</legend><div className="choice-grid">{skills.map(x=><label className="choice" key={x}><input type="checkbox" name="skills" value={x}/><span>{x}</span></label>)}</div></fieldset>
        <div className="form-two">
          <label>03 · How much could you start with? (£)<input name="startup_capital_gbp" type="number" min="0" max="10000000" defaultValue="500" required /></label>
          <label>Time each week (hours)<input name="hours_per_week" type="number" min="1" max="168" defaultValue="10" required /></label>
        </div>
        <fieldset><legend>04 · What are you aiming for?</legend><div className="choice-grid ih-ambition-grid"><label className="choice"><input type="radio" name="ambition" value="side_income" defaultChecked/><span>Extra income</span></label><label className="choice"><input type="radio" name="ambition" value="full_time"/><span>My own full-time business</span></label><label className="choice"><input type="radio" name="ambition" value="scalable"/><span>Build something big</span></label><label className="choice"><input type="radio" name="ambition" value="explore"/><span>Just exploring</span></label></div></fieldset>
        <input type="hidden" name="background" value=""/>
        <input type="hidden" name="risk_tolerance" value="balanced"/>
        {industries.map(x=><input key={x} type="hidden" name="industries" value={x}/>)}
        <button className="button button-primary auth-submit" type="submit">Find my business ideas <span>↗</span></button>
      </form>
      <p className="ih-quiz-foot">NO BUSINESS PLAN. NO EXPERIENCE. JUST YOU.</p>
    </section>
    <p className="auth-foot">YOUR JOURNEY. YOUR PACE.</p>
  </main>;
}
