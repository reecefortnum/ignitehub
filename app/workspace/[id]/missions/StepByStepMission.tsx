"use client";
import {useMemo,useState,useEffect} from "react";
import {saveMissionWork} from "./actions";
type Field={name:string;label:string;hint:string;placeholder:string;required?:boolean;kind?:"textarea"|"input"};

/** One question per screen, tap to answer, no typing. Options come from the founder's own idea. */
export default function StepByStepMission({businessId,missionId,missionTitle,fields,saved,locked,optionsByField}:{businessId:string;missionId:string;missionTitle:string;objective?:string;fields:Field[];saved:Record<string,string>;locked:boolean;optionsByField:Record<string,string[]>}){
 const [step,setStep]=useState(0);const [answers,setAnswers]=useState<Record<string,string>>(saved);const [hydrated,setHydrated]=useState(false);
 const storageKey="ignitehub-mission-"+businessId+"-"+missionId;
 useEffect(()=>{try{const raw=window.sessionStorage.getItem(storageKey);if(raw){const parsed=JSON.parse(raw) as Record<string,string>;setAnswers(a=>({...parsed,...a}));}}catch{}setHydrated(true);},[storageKey]);
 useEffect(()=>{if(hydrated){try{window.sessionStorage.setItem(storageKey,JSON.stringify(answers));}catch{}}},[answers,hydrated,storageKey]);
 const field=fields[step];const value=answers[field?.name]??"";
 const options=useMemo(()=>{const base=optionsByField[field?.name]??[];return value&&!base.includes(value)?[value,...base]:base;},[optionsByField,field,value]);
 const last=fields.length-1;const done=fields.every(f=>(answers[f.name]??"").trim());
 const allFields=useMemo(()=>fields.map(f=>({name:f.name,value:answers[f.name]??""})),[fields,answers]);
 function pick(v:string){setAnswers(a=>({...a,[field.name]:v}));if(step<last)setTimeout(()=>setStep(s=>Math.min(s+1,last)),220);}
 if(locked)return <section className="tm"><div className="tm-locked"><span>⏳</span><h3>With the reviewer</h3><p>Saved. We&apos;ll let you know.</p></div></section>;
 return <section className="tm">
  <header className="tm-top">
   <button type="button" className="tm-back" aria-label="Back" disabled={step===0} onClick={()=>setStep(s=>s-1)}>←</button>
   <div className="tm-bar" aria-label={`Question ${step+1} of ${fields.length}`}><i style={{width:`${(step+1)*100/fields.length}%`}}/></div>
   <span className="tm-count">{step+1}/{fields.length}</span>
  </header>
  <p className="tm-mission">{missionTitle}</p>
  <h2 className="tm-q">{field.label.replace(/[?!.]$/,"")}</h2>
  <div className="tm-options" key={field.name}>
   {options.map(o=><button key={o} type="button" aria-pressed={value===o} className={value===o?"tm-opt on":"tm-opt"} onClick={()=>pick(o)}><span>{o}</span><i>{value===o?"✓":""}</i></button>)}
  </div>
  <form action={saveMissionWork} className="tm-foot">
   <input type="hidden" name="business_id" value={businessId}/><input type="hidden" name="mission_id" value={missionId}/>
   {allFields.map(f=><input key={f.name} type="hidden" name={f.name} value={f.value}/>)}
   {step<last
    ? <button type="button" className="tm-go" disabled={!value} onClick={()=>setStep(s=>s+1)}>Next</button>
    : <button type="submit" name="claim" value="1" className="tm-go" disabled={!done}>{missionId==="launch"?"Submit my launch 🚀":"Finish & claim XP 🎉"}</button>}
  </form>
 </section>;
}
