"use client";
import {useMemo,useState,useEffect} from "react";
import {saveMissionWork} from "./actions";
type Field={name:string;label:string;hint:string;placeholder:string;required?:boolean;kind?:"textarea"|"input"};
const presets:Record<string,string[]>={
 test_price:["£9","£19","£29","£49","£79","£99","£149","£249"],
 essential:["Under £100","£100–£300","£300–£500","£500–£1,000","£1,000+"],
 recurring:["£0","Under £25","£25–£50","£50–£100","£100+"],
 segment:["Local consumers","Independent businesses","Shift workers","Students","Parents","Online creators"],
 revenue:["One-off purchase","Monthly subscription","Service fee","Commission","Package or bundle"],
 channel:["TikTok / Instagram","Direct outreach","Local partnerships","Search","Referrals","Marketplaces"],
 voice:["Premium and minimal","Friendly and approachable","Bold and energetic","Trustworthy and practical","Playful and creative"],
};
const icons=["✳","◈","✦","↗","◇","◎","⌁","✧"];
export default function StepByStepMission({businessId,missionId,missionTitle,objective,fields,saved,locked}:{businessId:string;missionId:string;missionTitle:string;objective:string;fields:Field[];saved:Record<string,string>;locked:boolean}){
 const [step,setStep]=useState(0);const [answers,setAnswers]=useState<Record<string,string>>(saved);const [direction,setDirection]=useState(1);const [hydrated,setHydrated]=useState(false);
 const storageKey="ignitehub-mission-"+businessId+"-"+missionId;
 useEffect(()=>{try{const raw=window.sessionStorage.getItem(storageKey);if(raw){const parsed=JSON.parse(raw) as Record<string,string>;setAnswers(a=>({...parsed,...a}));}}catch{}setHydrated(true);},[storageKey]);
 useEffect(()=>{if(hydrated){try{window.sessionStorage.setItem(storageKey,JSON.stringify(answers));}catch{}}},[answers,hydrated,storageKey]);
 const field=fields[step];const value=answers[field?.name]??"";const options=presets[field?.name]??(field?.name==="payer"?["Individual customers","Small businesses","Larger organisations","Employers","Creators"]:field?.name==="best_fit"?[]:[]);
 const progress=fields.length?Object.values(answers).filter(v=>v.trim()).length:0;
 const canContinue=!field?.required||!!value.trim();
 function update(v:string){setAnswers(a=>({...a,[field.name]:v}));}
 function move(next:number){setDirection(next>step?1:-1);setStep(next);}
 const allFields=useMemo(()=>fields.map(f=>({name:f.name,value:answers[f.name]??""})),[fields,answers]);
 return <section className="ih-step-mission">
  <div className="ih-step-top"><div><span className="eyebrow">YOUR NEXT SMALL WIN</span><h2>{missionTitle}</h2><p>{objective}</p></div><span className="ih-step-count">{String(step+1).padStart(2,"0")} <i>/ {String(fields.length).padStart(2,"0")}</i></span></div>
  <div className="ih-step-progress"><i style={{width:((step+1)/fields.length*100)+"%"}}/></div>
  <div className="ih-step-progress-caption"><span>ONE THING AT A TIME</span><span>{progress} OF {fields.length} ANSWERED</span></div>
  {locked?<div className="ih-step-locked"><span>✦</span><h3>{"This step is with the reviewer."}</h3><p>Your work is safely saved. You can continue when feedback arrives.</p></div>:<form action={saveMissionWork} className="ih-step-form" key={field.name}>
   <input type="hidden" name="business_id" value={businessId}/><input type="hidden" name="mission_id" value={missionId}/>
   {allFields.filter(f=>f.name!==field.name).map(f=><input key={f.name} type="hidden" name={f.name} value={f.value}/>)}
   <div className={"ih-step-question "+(direction>0?"enter-next":"enter-prev")}>
    <span className="ih-step-kicker">DECISION {String(step+1).padStart(2,"0")}</span>
    <h3>{field.label.replace(/[?!.]$/,"")}</h3><p>{field.hint}</p>
    {options.length>0?<><input type="hidden" name={field.name} value={value}/><div className="ih-step-options">{options.map((option,i)=><button key={option} type="button" className={value===option?"selected":""} onClick={()=>update(option)}><span>{icons[i%icons.length]}</span><b>{option}</b><i>{value===option?"✓":"＋"}</i></button>)}</div></>:<textarea name={field.name} aria-label={field.label} value={value} onChange={e=>update(e.target.value)} placeholder={field.placeholder} rows={field.kind==="input"?2:4} maxLength={4000}/>}
   </div>
   <div className="ih-step-controls"><button type="button" className="ih-step-back" disabled={step===0} onClick={()=>move(step-1)}>← Back</button>{step<fields.length-1?<button type="button" className="ih-step-next" disabled={!canContinue} onClick={()=>move(step+1)}>Next step <span>↗</span></button>:<button type="submit" className="ih-step-next" disabled={!canContinue}>Save my progress <span>✦</span></button>}</div>
  </form>}
  <div className="ih-step-dots">{fields.map((f,i)=><button type="button" key={f.name} aria-label={"Go to "+f.label} className={i===step?"active":answers[f.name]?.trim()?"done":""} onClick={()=>move(i)}/>)}</div>
 </section>;
}
