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
 { eyebrow:"FOLLOW YOUR CURIOSITY",title:"What are you into?",subtitle:"Tap anything that interests you. We'll find the business opportunities." },
 { eyebrow:"YOUR NATURAL ADVANTAGES",title:"What comes naturally?",subtitle:"Work, college, hobbies and life all count. Pick a few strengths." },
 { eyebrow:"MAKE IT FIT YOUR LIFE",title:"Choose your starting point.",subtitle:"Just tap the options that feel closest. You can change these later." }
];
const budgets = [{label:"£0–£100",value:"50",hint:"Start lean"},{label:"£100–£500",value:"300",hint:"A little to invest"},{label:"£500–£1,000",value:"750",hint:"Ready to test"},{label:"£1,000–£2,500",value:"1750",hint:"More room to build"},{label:"£2,500+",value:"3000",hint:"Bigger starting budget"}];
const timeOptions = [{label:"2–5 hours",value:"3"},{label:"5–10 hours",value:"8"},{label:"10–20 hours",value:"15"},{label:"20+ hours",value:"25"}];
const ambitions = [{value:"side_hustle",label:"Extra income",hint:"Build alongside life",icon:"↗"},{value:"full_time",label:"Work for myself",hint:"Create my own career",icon:"⌂"},{value:"scalable",label:"Build something big",hint:"Grow beyond myself",icon:"✦"}];
const riskOptions=[{value:"low",label:"Keep costs low",hint:"Start lean"},{value:"medium",label:"Balanced",hint:"A sensible mix"},{value:"high",label:"I can invest",hint:"More room to test"}];

export default function OnboardingQuiz({ error }: { error?: string }) {
 const [step,setStep]=useState(0);
 const [interests,setInterests]=useState<string[]>([]);
 const [skills,setSkills]=useState<string[]>([]);
 const [capital,setCapital]=useState("300");
 const [hours,setHours]=useState("8");
 const [ambition,setAmbition]=useState("side_hustle");
 const [risk,setRisk]=useState("medium");
 function toggle(value:string,current:string[],setter:(next:string[])=>void){setter(current.includes(value)?current.filter(x=>x!==value):[...current,value]);}
 const current=steps[step];
 return <main className="ih-onboarding">
  <header className="ih-onboard-nav"><Link href="/" aria-label="IGNITEHUB home"><BrandLogo/></Link><span>YOUR BUSINESS STARTS HERE</span><Link href="/login">Already joined? <b>Sign in ↗</b></Link></header>
  <div className="ih-onboard-layout">
   <section className="ih-onboard-visual" aria-hidden="true">
    <div className="ih-onboard-glow"/><div className="ih-onboard-orbit orbit-one"/><div className="ih-onboard-orbit orbit-two"/>
    <div className="ih-onboard-visual-copy"><span>THE FIRST STEP IS THE ONLY ONE YOU NEED TO TAKE.</span><h2>You bring the<br/><em>ambition.</em><br/>We&apos;ll build the<br/>business with you.</h2><p>No idea? No experience? No problem.</p></div>
    <div className="ih-onboard-floating-card"><span>✦</span><div><b>YOUR POTENTIAL</b><small>{step===0?"Your interests":step===1?"Your strengths":"Your starting point"}</small></div><i>0{step+1}</i></div>
    <div className="ih-onboard-visual-foot"><span>01 — 03</span><span>FROM ZERO TO LAUNCHED</span></div>
   </section>
   <section className="ih-onboard-content">
    <div className="ih-onboard-progress"><div><span>YOUR BUSINESS MATCH</span><b>STEP 0{step+1} <i>/ 03</i></b></div><div className="ih-onboard-progress-track"><i style={{width:(step+1)*100/3+"%"}}/></div><div className="ih-onboard-step-dots">{steps.map((item,index)=><span key={item.eyebrow} className={index<=step?"done":""}/>)}</div></div>
    <div className="ih-onboard-heading"><span className="ih-onboard-eyebrow"><i/> {current.eyebrow}</span><h1>{current.title}</h1><p>{current.subtitle}</p></div>
    {error&&<p className="ih-onboard-error">{error}</p>}
    <form action={saveOnboarding} className="ih-onboard-form">
     <input type="hidden" name="display_name" value=""/>
     {interests.map(v=><input key={v} type="hidden" name="interests" value={v}/>)}{skills.map(v=><input key={v} type="hidden" name="skills" value={v}/>)}
     <input type="hidden" name="startup_capital_gbp" value={capital}/><input type="hidden" name="hours_per_week" value={hours}/><input type="hidden" name="ambition" value={ambition}/><input type="hidden" name="background" value=""/><input type="hidden" name="risk_tolerance" value={risk}/>
     {step===0&&<div className="ih-onboard-panel"><div className="ih-onboard-choice-grid">{interestOptions.map(([v,icon])=><button type="button" key={v} aria-pressed={interests.includes(v)} className={interests.includes(v)?"ih-onboard-choice selected":"ih-onboard-choice"} onClick={()=>toggle(v,interests,setInterests)}><span>{icon}</span>{v}<i>{interests.includes(v)?"✓":"＋"}</i></button>)}</div><small>{interests.length} selected · Pick as many as you like.</small></div>}
     {step===1&&<div className="ih-onboard-panel"><div className="ih-onboard-choice-grid">{skillOptions.map(([v,icon])=><button type="button" key={v} aria-pressed={skills.includes(v)} className={skills.includes(v)?"ih-onboard-choice selected":"ih-onboard-choice"} onClick={()=>toggle(v,skills,setSkills)}><span>{icon}</span>{v}<i>{skills.includes(v)?"✓":"＋"}</i></button>)}</div><small>{skills.length} selected · You don&apos;t need formal experience.</small></div>}
     {step===2&&<div className="ih-onboard-panel ih-onboard-final">
      <label>YOUR STARTING BUDGET</label><div className="ih-onboard-preset-grid">{budgets.map(option=><button type="button" key={option.value} aria-pressed={capital===option.value} className={capital===option.value?"ih-onboard-preset selected":"ih-onboard-preset"} onClick={()=>setCapital(option.value)}><b>{option.label}</b><small>{option.hint}</small><i>{capital===option.value?"✓":"＋"}</i></button>)}</div>
      <label>TIME YOU CAN GIVE EACH WEEK</label><div className="ih-onboard-preset-grid ih-time-grid">{timeOptions.map(option=><button type="button" key={option.value} aria-pressed={hours===option.value} className={hours===option.value?"ih-onboard-preset selected":"ih-onboard-preset"} onClick={()=>setHours(option.value)}><b>{option.label}</b><i>{hours===option.value?"✓":"＋"}</i></button>)}</div>
      <fieldset><legend>WHAT WOULD SUCCESS LOOK LIKE?</legend><div className="ih-onboard-ambitions">{ambitions.map(option=><button type="button" key={option.value} aria-pressed={ambition===option.value} className={ambition===option.value?"selected":""} onClick={()=>setAmbition(option.value)}><span>{option.icon}</span><b>{option.label}</b><small>{option.hint}</small><i>{ambition===option.value?"✓":"○"}</i></button>)}</div></fieldset><fieldset className="ih-onboard-risk"><legend>HOW COMFORTABLE ARE YOU WITH STARTUP COSTS?</legend><div className="ih-onboard-risk-options">{riskOptions.map(option=><button type="button" key={option.value} aria-pressed={risk===option.value} className={risk===option.value?"selected":""} onClick={()=>setRisk(option.value)}><b>{option.label}</b><small>{option.hint}</small><i>{risk===option.value?"✓":"○"}</i></button>)}</div></fieldset>
     </div>}
     <div className="ih-onboard-controls">{step>0&&<button type="button" className="ih-onboard-back" onClick={()=>setStep(v=>v-1)}>← Back</button>}{step<2?<button type="button" className="ih-onboard-continue" onClick={()=>setStep(v=>v+1)}>Continue <span>↗</span></button>:<button type="submit" className="ih-onboard-continue">Build my business matches <span>✦</span></button>}</div>
    </form>
    <p className="ih-onboard-reassurance"><span>✦</span> NO IDEA NEEDED. WE&apos;LL HELP YOU FIND ONE.</p>
   </section>
  </div>
  <footer className="ih-onboard-footer"><span>IGNITEHUB © 2026</span><span>YOUR JOURNEY. YOUR PACE.</span><span>BUILT FOR THE NEXT GENERATION OF FOUNDERS.</span></footer>
 </main>;
}
