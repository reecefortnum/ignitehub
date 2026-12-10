"use client";

import { useState } from "react";
import Link from "next/link";
import { saveOnboarding } from "./actions";

const interestOptions = ["Technology","Fitness","Fashion","Food & drink","Beauty","Cars","Property","Media & content","Home & lifestyle","Sport"];
const skillOptions = ["Sales","Marketing","Communication","Design","Technology","Operations","Making things","Customer service","Leadership","Project management"];
const industryOptions = ["Digital products","E-commerce","Services","Food & drink","Fitness & wellbeing","Creative & media","Trades & local services","Technology"];
const steps = [
  { title: "A little about you", subtitle: "First, what should we call you?" },
  { title: "What makes you tick?", subtitle: "Pick the things you enjoy." },
  { title: "Your strengths", subtitle: "You don't need to be an expert." },
  { title: "Make it realistic", subtitle: "We'll match ideas to your time and budget." },
];

export default function OnboardingQuiz({ error }: { error?: string }) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [skills, setSkills] = useState<string[]>([]);
  const [capital, setCapital] = useState("500");
  const [hours, setHours] = useState("10");
  const [ambition, setAmbition] = useState("side_hustle");

  function toggle(value: string, current: string[], setter: (next: string[]) => void) {
    setter(current.includes(value) ? current.filter((item) => item !== value) : [...current, value]);
  }

  function next() {
    if (step === 0 && !name.trim()) return;
    setStep((current) => Math.min(3, current + 1));
  }

  return <main className="auth-shell onboarding-shell ih-onboarding">
    <Link className="brand auth-brand" href="/"><span className="brand-mark">I</span> IGNITE<span>HUB</span></Link>
    <section className="onboarding-card ih-quiz-card">
      <div className="ih-quiz-progress"><span>YOUR BUSINESS MATCH QUIZ</span><b>0{step + 1} / 04</b></div>
      <div className="ih-quiz-track"><i style={{ width: `${(step + 1) * 25}%` }}/></div>
      <div className="eyebrow"><span className="pulse"/> NO IDEA NEEDED</div>
      <div className="ih-quiz-step-art" aria-hidden="true">{["👋","✨","🧠","🚀"][step]}</div>
      <h1 className="auth-title">{steps[step].title.split(" ").slice(0,-1).join(" ")}<br/><em>{steps[step].title.split(" ").slice(-1).join("")}</em></h1>
      <p className="auth-description">{steps[step].subtitle}</p>
      {error && <p className="form-message error">{error}</p>}
      <form action={saveOnboarding} className="onboarding-form ih-quiz-form">
        <input type="hidden" name="display_name" value={name}/>
        {interests.map((value)=><input key={value} type="hidden" name="interests" value={value}/>)}
        {skills.map((value)=><input key={value} type="hidden" name="skills" value={value}/>)}
        <input type="hidden" name="startup_capital_gbp" value={capital}/>
        <input type="hidden" name="hours_per_week" value={hours}/>
        <input type="hidden" name="ambition" value={ambition}/>
        <input type="hidden" name="background" value=""/>
        <input type="hidden" name="risk_tolerance" value="medium"/>
        {industryOptions.map((value)=><input key={value} type="hidden" name="industries" value={value}/>)}

        {step === 0 && <div className="ih-quiz-panel"><label>What should we call you?<input value={name} onChange={(event)=>setName(event.target.value)} maxLength={60} placeholder="Your first name" autoComplete="given-name" required/></label><p className="ih-quiz-hint">We&apos;ll use this to make your workspace feel like yours.</p></div>}
        {step === 1 && <div className="ih-quiz-panel"><div className="ih-quiz-choice-grid">{interestOptions.map((value)=><button type="button" key={value} className={interests.includes(value)?"ih-quiz-choice active":"ih-quiz-choice"} onClick={()=>toggle(value,interests,setInterests)}><span>{interests.includes(value)?"✓":"＋"}</span>{value}</button>)}</div><p className="ih-quiz-hint">Choose at least one. You can change this later.</p></div>}
        {step === 2 && <div className="ih-quiz-panel"><div className="ih-quiz-choice-grid">{skillOptions.map((value)=><button type="button" key={value} className={skills.includes(value)?"ih-quiz-choice active":"ih-quiz-choice"} onClick={()=>toggle(value,skills,setSkills)}><span>{skills.includes(value)?"✓":"＋"}</span>{value}</button>)}</div><p className="ih-quiz-hint">Pick anything you&apos;ve done before, at work, college or in life.</p></div>}
        {step === 3 && <div className="ih-quiz-panel ih-quiz-final">
          <label>What could you start with?<span className="ih-input-prefix">£<input type="number" min="0" max="10000000" value={capital} onChange={(event)=>setCapital(event.target.value)} required/></span></label>
          <label>How much time each week?<span className="ih-input-suffix"><input type="number" min="1" max="168" value={hours} onChange={(event)=>setHours(event.target.value)} required/> hours</span></label>
          <fieldset><legend>What&apos;s the big goal?</legend><div className="ih-ambition-options">{[["side_hustle","Earn extra income"],["full_time","Work for myself"],["scalable","Build something big"],["replace_income","Replace my income"],["exit","Build to sell"]].map(([value,label])=><button type="button" key={value} className={ambition===value?"ih-quiz-choice active":"ih-quiz-choice"} onClick={()=>setAmbition(value)}><span>{ambition===value?"✓":"○"}</span>{label}</button>)}</div></fieldset>
        </div>}
        <div className="ih-quiz-controls">
          {step > 0 && <button type="button" className="ih-quiz-back" onClick={()=>setStep((current)=>current-1)}>← Back</button>}
          {step < 3 ? <button type="button" className="button button-primary auth-submit" onClick={next} disabled={step===1&&interests.length===0 || step===2&&skills.length===0}>Continue <span>↗</span></button> : <button className="button button-primary auth-submit" type="submit">Find my business ideas <span>↗</span></button>}
        </div>
      </form>
      <p className="ih-quiz-foot">NO BUSINESS PLAN. NO EXPERIENCE. JUST YOU.</p>
    </section>
    <p className="auth-foot">YOUR JOURNEY. YOUR PACE.</p>
  </main>;
}
