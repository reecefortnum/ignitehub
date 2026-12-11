"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import type { MissionField } from "../mission-content";
import { saveMissionWork } from "../actions";

type Props={businessId:string;missionId:string;fields:MissionField[];initialValues:Record<string,string>;businessName:string;hasDraft:boolean};
export default function MissionFieldFlow({businessId,missionId,fields,initialValues,businessName,hasDraft}:Props){
 const [step,setStep]=useState(0); const [values,setValues]=useState<Record<string,string>>(()=>Object.fromEntries(fields.map(f=>[f.name,initialValues[f.name]??""]))); const reduce=useReducedMotion();
 const completed=useMemo(()=>fields.filter(f=>String(values[f.name]??"").trim().length>0).length,[fields,values]);
 const current=fields[step]; const isLast=step===fields.length-1; const canContinue=!current.required||Boolean(values[current.name]?.trim()); const allRequiredDone=fields.every(f=>!f.required||Boolean(values[f.name]?.trim()));
 function update(value:string){setValues(old=>({...old,[current.name]:value}));}
 return <form action={saveMissionWork} className="mission-flow-form">
  <input type="hidden" name="business_id" value={businessId}/><input type="hidden" name="mission_id" value={missionId}/>
  {fields.map(field=><input key={field.name} type="hidden" name={field.name} value={values[field.name]??""}/>)}
  <div className="mission-flow-top"><div><span className="eyebrow">YOUR WORKING DOCUMENT</span><h2>{businessName||"Your business"}</h2></div><span className="draft-pill">{hasDraft?"DRAFT SAVED":"NEW MISSION"}</span></div>
  <div className="mission-flow-progress"><div className="mission-flow-progress-label"><span>YOUR PROGRESS</span><strong>{completed} OF {fields.length} COMPLETE</strong></div><div className="mission-flow-track"><motion.div className="mission-flow-fill" initial={false} animate={{width:(completed/fields.length*100)+"%"}} transition={{duration:reduce?0:.35}}/></div><div className="mission-flow-dots">{fields.map((field,i)=><button key={field.name} type="button" aria-label={"Go to step "+(i+1)+": "+field.label} aria-current={step===i?"step":undefined} className={(i===step?"active ":"")+(values[field.name]?.trim()?"done":"")} onClick={()=>setStep(i)}><span>{values[field.name]?.trim()?"✓":i+1}</span></button>)}</div></div>
  <div className="mission-flow-card"><div className="mission-flow-card-meta"><span>STEP {String(step+1).padStart(2,"0")} / {String(fields.length).padStart(2,"0")}</span><span>{current.required?"REQUIRED":"OPTIONAL"}</span></div>
   <AnimatePresence mode="wait" initial={false}><motion.div key={current.name} initial={reduce?false:{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={reduce?undefined:{opacity:0,y:-8}} transition={{duration:reduce?0:.2}} className="mission-flow-question"><label htmlFor={"mission-field-"+current.name}>{current.label}</label><p>{current.hint}</p>{current.kind==="input"?<input id={"mission-field-"+current.name} value={values[current.name]??""} onChange={e=>update(e.target.value)} placeholder={current.placeholder} maxLength={4000}/>:<textarea id={"mission-field-"+current.name} value={values[current.name]??""} onChange={e=>update(e.target.value)} placeholder={current.placeholder} rows={5} maxLength={4000}/>}<small>{(values[current.name]??"").length}/4000 characters</small></motion.div></AnimatePresence>
   <div className="mission-flow-actions"><button type="button" className="mission-flow-back" onClick={()=>setStep(s=>Math.max(0,s-1))} disabled={step===0}>← Back</button><div className="mission-flow-action-right">{!isLast&&<button type="submit" className="mission-flow-save">Save draft</button>}{!isLast?<button type="button" className="mission-flow-next" onClick={()=>setStep(s=>Math.min(fields.length-1,s+1))} disabled={!canContinue}>Continue <span>→</span></button>:<button type="submit" className="mission-save-button" disabled={!allRequiredDone}>Save mission work ↗</button>}</div></div>
   {!isLast&&<p className="mission-flow-tip">One question at a time. Save a draft whenever you want; you can return and finish it later.</p>}{isLast&&!allRequiredDone&&<p className="mission-flow-tip">Complete the required steps before saving the finished working document. You can still save an unfinished draft.</p>}
  </div>
 </form>;
}
