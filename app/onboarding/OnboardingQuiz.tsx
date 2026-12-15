"use client";

import { useState } from "react";
import Link from "next/link";
import BrandLogo from "../components/BrandLogo";
import { saveOnboarding } from "./actions";

export type QuizAnswers = { interests: string[]; skills: string[]; capital: string; hours: string; ambition: string; risk: string };

const interestOptions = [["Tech","💻"],["Fitness","💪"],["Fashion","👟"],["Food & drink","🍔"],["Beauty","💄"],["Cars","🚗"],["Property","🏠"],["Content","🎥"],["Home","🛋️"],["Sport","⚽"]];
const skillOptions = [["Selling","🤝"],["Marketing","📣"],["Talking","💬"],["Design","🎨"],["Tech","💻"],["Organising","🗂️"],["Making things","🛠️"],["Helping people","❤️"],["Leading","🚀"],["Planning","📅"]];
// Values stored stay the same as before so saved profiles still match.
const interestValue: Record<string,string> = { Tech:"Technology", Content:"Media & content", Home:"Home & lifestyle" };
const skillValue: Record<string,string> = { Selling:"Sales", Talking:"Communication", Tech:"Technology", Organising:"Operations", "Helping people":"Customer service", Leading:"Leadership", Planning:"Project management" };
const budgets = [{label:"Under £100",value:"50",icon:"🪙"},{label:"£100–£500",value:"300",icon:"💷"},{label:"£500–£1k",value:"750",icon:"💰"},{label:"£1k+",value:"1750",icon:"🏦"}];
const timeOptions = [{label:"A few hours",value:"3",icon:"⏱️"},{label:"5–10 hours",value:"8",icon:"🕐"},{label:"10–20 hours",value:"15",icon:"🕒"},{label:"20+ hours",value:"25",icon:"🔥"}];
const ambitions = [{value:"side_hustle",label:"Extra cash",icon:"💸"},{value:"full_time",label:"Be my own boss",icon:"😎"},{value:"scalable",label:"Something huge",icon:"🚀"}];
const riskOptions = [{value:"low",label:"Keep it cheap",icon:"🐢"},{value:"medium",label:"Bit of both",icon:"⚖️"},{value:"high",label:"I'll invest",icon:"🐇"}];

const screens = ["What are you into?","What are you good at?","How much can you spend?","How much time a week?","What's the dream?","Spend or save?"];

export default function OnboardingQuiz({ error, initial }: { error?: string; initial?: QuizAnswers }) {
  const retake = Boolean(initial);
  const [step,setStep] = useState(0);
  const [interests,setInterests] = useState<string[]>(initial?.interests ?? []);
  const [skills,setSkills] = useState<string[]>(initial?.skills ?? []);
  const [capital,setCapital] = useState(initial?.capital ?? "300");
  const [hours,setHours] = useState(initial?.hours ?? "8");
  const [ambition,setAmbition] = useState(initial?.ambition ?? "side_hustle");
  const [risk,setRisk] = useState(initial?.risk ?? "medium");
  const last = screens.length - 1;
  const toggle = (v:string, cur:string[], set:(n:string[])=>void) => set(cur.includes(v) ? cur.filter(x=>x!==v) : [...cur,v]);
  const pick = <T,>(set:(v:T)=>void, v:T) => { set(v); if (step < last) setTimeout(()=>setStep(s=>Math.min(s+1,last)), 180); };
  const canNext = step===0 ? interests.length>0 : step===1 ? skills.length>0 : true;

  const multi = (opts:string[][], map:Record<string,string>, cur:string[], set:(n:string[])=>void) =>
    <div className="qz-grid">{opts.map(([label,icon])=>{ const v=map[label]??label; const on=cur.includes(v);
      return <button type="button" key={label} aria-pressed={on} className={on?"qz-chip on":"qz-chip"} onClick={()=>toggle(v,cur,set)}><span>{icon}</span>{label}</button>; })}</div>;
  const single = (opts:{label:string;value:string;icon:string}[], cur:string, set:(v:string)=>void) =>
    <div className="qz-list">{opts.map(o=><button type="button" key={o.value} aria-pressed={cur===o.value} className={cur===o.value?"qz-option on":"qz-option"} onClick={()=>pick(set,o.value)}><span>{o.icon}</span>{o.label}</button>)}</div>;

  return <main className="qz">
    <header className="qz-top">
      {step>0 ? <button type="button" className="qz-back" aria-label="Back" onClick={()=>setStep(s=>s-1)}>←</button> : <Link href={retake?"/dashboard":"/"} aria-label="Home"><BrandLogo/></Link>}
      <div className="qz-bar" aria-label={`Question ${step+1} of ${screens.length}`}><i style={{width:`${(step+1)*100/screens.length}%`}}/></div>
    </header>
    <h1 className="qz-title">{screens[step]}</h1>
    {step<2 && <p className="qz-hint">Tap as many as you like</p>}
    {error && <p className="qz-error">{error}</p>}
    <form action={saveOnboarding} className="qz-form">
      <input type="hidden" name="display_name" value=""/><input type="hidden" name="background" value=""/>
      {interests.map(v=><input key={"i"+v} type="hidden" name="interests" value={v}/>)}
      {skills.map(v=><input key={"s"+v} type="hidden" name="skills" value={v}/>)}
      <input type="hidden" name="startup_capital_gbp" value={capital}/><input type="hidden" name="hours_per_week" value={hours}/>
      <input type="hidden" name="ambition" value={ambition}/><input type="hidden" name="risk_tolerance" value={risk}/>
      <div className="qz-body" key={step}>
        {step===0 && multi(interestOptions, interestValue, interests, setInterests)}
        {step===1 && multi(skillOptions, skillValue, skills, setSkills)}
        {step===2 && single(budgets, capital, setCapital)}
        {step===3 && single(timeOptions, hours, setHours)}
        {step===4 && single(ambitions, ambition, setAmbition)}
        {step===5 && single(riskOptions, risk, setRisk)}
      </div>
      <div className="qz-foot">
        {step<last
          ? <button type="button" className="qz-go" disabled={!canNext} onClick={()=>setStep(s=>s+1)}>Next</button>
          : <button type="submit" className="qz-go">{retake ? "Get new ideas ✨" : "Find my ideas ✨"}</button>}
      </div>
    </form>
  </main>;
}
