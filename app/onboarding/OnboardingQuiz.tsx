"use client";

import { useState } from "react";
import Link from "next/link";
import BrandLogo from "../components/BrandLogo";
import { saveOnboarding } from "./actions";

const interestOptions = [
 ["Technology","⌘"],["Fitness","↗"],["Fashion","✦"],["Food & drink","◒"],["Beauty","✧"],
 ["Cars","⌁"],["Property","⌂"],["Media & content","▣"],["Home & lifestyle","⌑"],["Sport","◎"]
];
const skillOptions = [
 ["Sales","↗"],["Marketing","✳"],["Communication","◌"],["Design","✧"],["Technology","⌘"],
 ["Operations","▤"],["Making things","✦"],["Customer service","♡"],["Leadership","↟"],["Project management","◫"]
];
const steps = [
 { eyebrow:"FIRST, THE INTRODUCTION",title:"Let's start with you.",highlight:"you.",subtitle:"A name is all we need to get started. You don't need a business idea." },
 { eyebrow:"FOLLOW YOUR CURIOSITY",title:"What are you into?",highlight:"into?",subtitle:"Choose the topics you'd enjoy building around. Pick as many as you like." },
 { eyebrow:"YOU HAVE MORE TO OFFER",title:"What comes naturally?",highlight:"naturally?",subtitle:"Your experience counts, even if it doesn't feel like a business skill yet." },
 { eyebrow:"MAKE IT FIT YOUR LIFE",title:"Set your starting point.",highlight:"point.",subtitle:"We'll use your time, budget and ambition to shape realistic ideas." }
];

export default function OnboardingQuiz({ error }: { error?: string }) {
 const [step,setStep]=useState(0);
 const [name,setName]=useState("");
 const [interests,setInterests]=useState<string[]>([]);
 const [skills,setSkills]=useState<string[]>([]);
 const [capital,setCapital]=useState("500");
 const [hours,setHours]=useState("10");
 const [ambition,setAmbition]=useState("side_hustle");
 const [submitting,setSubmitting]=useState(false);
 function toggle(value:string,current:string[],setter:(next:string[])=>void){setter(current.includes(value)?current.filter(x=>x!==value):[...current,value]);}
 function next(){if(step===0&&!name.trim())return;setStep(v=>Math.min(3,v+1));}
 const current=steps[step];
 const selectedCount=step===1?interests.length:step===2?skills.length:0;
 return <main className="ih-onboarding">
  <header className="ih-onboard-nav"><Link href="/" aria-label="IGNITEHUB home"><BrandLogo/></Link><span>YOUR BUSINESS STARTS HERE</span><Link href="/login">Already joined? <b>Sign in ↗</b></Link></header>
  <div className="ih-onboard-layout">
   <section className="ih-onboard-visual" aria-hidden="true">
    <div className="ih-onboard-glow"/>
    <div className="ih-onboard-orbit orbit-one"/><div className="ih-onboard-orbit orbit-two"/>
    <div className="ih-onboard-visual-copy"><span>THE FIRST STEP IS THE ONLY ONE YOU NEED TO TAKE.</span><h2>You bring the<br/><em>ambition.</em><br/>We'll build the<br/>business with you.</h2><p>No idea? No experience? No problem.</p></div>
    <div className="ih-onboard-floating-card"><span>✦</span><div><b>YOUR POTENTIAL</b><small>{step===0?"A fresh start":step===1?"Your interests":step===2?"Your strengths":"Your starting point"}</small></div><i>0{step+1}</i></div>
    <div className="ih-onboard-visual-foot"><span>01 — 04</span><span>FROM ZERO TO LAUNCHED</span></div>
   </section>
   <section className="ih-onboard-content">
    <div className="ih-onboard-progress"><div><span>YOUR BUSINESS MATCH</span><b>STEP 0{step+1} <i>/ 04</i></b></div><div className="ih-onboard-progress-track"><i style={{width:(step+1)*25+"%"}}/></div><div className="ih-onboard-step-dots">{steps.map((item,index)=><span key={item.eyebrow} className={index<=step?"done":""}/>)}</div></div>
    <div className="ih-onboard-heading"><span className="ih-onboard-eyebrow"><i/> {current.eyebrow}</span><h1>{current.title.replace(current.highlight,"")}<em>{current.highlight}</em></h1><p>{current.subtitle}</p></div>
    {error&&<p className="ih-onboard-error">{error}</p>}
    <form action={saveOnboarding} className="ih-onboard-form" onSubmit={()=>setSubmitting(true)}>
     <input type="hidden" name="display_name" value={name}/>
     {interests.map(v=><input key={v} type="hidden" name="interests" value={v}/>)}{skills.map(v=><input key={v} type="hidden" name="skills" value={v}/>)}
     <input type="hidden" name="startup_capital_gbp" value={capital}/><input type="hidden" name="hours_per_week" value={hours}/><input type="hidden" name="ambition" value={ambition}/><input type="hidden" name="background" value=""/><input type="hidden" name="risk_tolerance" value="medium"/>
     {step===0&&<div className="ih-onboard-panel"><label htmlFor="ih-name">WHAT SHOULD WE CALL YOU?</label><input id="ih-name" className="ih-onboard-text-input" value={name} onChange={e=>setName(e.target.value)} maxLength={60} placeholder="Your first name" autoComplete="given-name" required autoFocus/><small>This is your workspace. Let's make it yours.</small><div className="ih-onboard-preview"><span>{name.trim()?name.trim().slice(0,1).toUpperCase():"✦"}</span><div><b>{name.trim()?name.trim()+"'s workspace":"Your workspace"}</b><small>Founder profile · Just getting started</small></div></div></div>}
     {step===1&&<div className="ih-onboard-panel"><div className="ih-onboard-choice-grid">{interestOptions.map(([v,icon])=><button type="button" key={v} aria-pressed={interests.includes(v)} className={interests.includes(v)?"ih-onboard-choice selected":"ih-onboard-choice"} onClick={()=>toggle(v,interests,setInterests)}><span>{icon}</span>{v}<i>{interests.includes(v)?"✓":"＋"}</i></button>)}</div><small>{selectedCount} selected · There are no wrong answers.</small></div>}
     {step===2&&<div className="ih-onboard-panel"><div className="ih-onboard-choice-grid">{skillOptions.map(([v,icon])=><button type="button" key={v} aria-pressed={skills.includes(v)} className={skills.includes(v)?"ih-onboard-choice selected":"ih-onboard-choice"} onClick={()=>toggle(v,skills,setSkills)}><span>{icon}</span>{v}<i>{skills.includes(v)?"✓":"＋"}</i></button>)}</div><small>Work, college, hobbies and life all count.</small></div>}
     {step===3&&<div className="ih-onboard-panel ih-onboard-final">
      <label htmlFor="ih-capital">YOUR STARTING BUDGET</label><div className="ih-onboard-number"><span>£</span><input id="ih-capital" type="number" min="0" max="10000000" value={capital} onChange={e=>setCapital(e.target.value)} required/><small>GBP</small></div>
      <label htmlFor="ih-hours">TIME YOU CAN GIVE EACH WEEK</label><div className="ih-onboard-number"><input id="ih-hours" type="number" min="1" max="168" value={hours} onChange={e=>setHours(e.target.value)} required/><small>HOURS / WEEK</small></div>
      <fieldset><legend>WHAT WOULD SUCCESS LOOK LIKE?</legend><div className="ih-onboard-ambitions">{[["side_hustle","Extra income","↗"],["full_time","Work for myself","⌂"],["scalable","Build something big","✦"],["replace_income","Replace my income","◎"],["exit","Build to sell","◇"]].map(([v,label,icon])=><button type="button" key={v} aria-pressed={ambition===v} className={ambition===v?"selected":""} onClick={()=>setAmbition(v)}><span>{icon}</span>{label}<i>{ambition===v?"✓":"○"}</i></button>)}</div></fieldset>
     </div>}
     <div className="ih-onboard-controls">{step>0&&<button type="button" className="ih-onboard-back" onClick={()=>setStep(v=>v-1)}>← Back</button>}{step<3?<button type="button" className="ih-onboard-continue" onClick={next} disabled={step===0&&!name.trim()||step===1&&!interests.length||step===2&&!skills.length}>Continue <span>↗</span></button>:<button type="submit" className="ih-onboard-continue" disabled={submitting||!capital||!hours}>{submitting?"Creating your workspace…":"Find my business ideas"} <span>↗</span></button>}</div>
    </form>
    <p className="ih-onboard-reassurance"><span>✦</span> NO IDEA NEEDED. WE'LL HELP YOU FIND ONE.</p>
   </section>
  </div>
  <footer className="ih-onboard-footer"><span>IGNITEHUB © 2026</span><span>YOUR JOURNEY. YOUR PACE.</span><span>BUILT FOR THE NEXT GENERATION OF FOUNDERS.</span></footer>
 </main>;
}
