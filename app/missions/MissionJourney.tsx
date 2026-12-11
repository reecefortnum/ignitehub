"use client";

import { useState } from "react";
import Link from "next/link";

type Mission = { id:string; title:string; objective:string|null; xp:number|null; requires_purchase:boolean; deliverable_type:string|null; status?:string };
type Stage = { id:number; name:string; description:string; missions:Mission[]; href:string; state:"complete"|"active"|"upcoming"|"locked" };

export default function MissionJourney({ stages, completedCount, freeCount }: { stages:Stage[]; completedCount:number; freeCount:number }) {
 const initial=stages.find(s=>s.state==="active")?.id??1;
 const [active,setActive]=useState(initial);
 const selected=stages.find(s=>s.id===active)??stages[0];
 const completedStages=stages.filter(s=>s.state==="complete").length;
 return <div className="ih-journey-experience">
  <div className="ih-journey-overview">
   <div className="ih-journey-overview-copy"><span>YOUR BUILD SEQUENCE</span><strong>{completedStages}<i>/6</i></strong><small>stages completed</small></div>
   <div className="ih-journey-orbit"><div className="ih-journey-orbit-core">✦</div><i/><b/><em/></div>
   <div className="ih-journey-overview-copy right"><span>YOUR MOMENTUM</span><strong>{completedCount}<i>/{freeCount}</i></strong><small>free missions completed</small></div>
  </div>
  <div className="ih-stage-selector" role="tablist" aria-label="Business stages">
   {stages.map(stage=><button key={stage.id} type="button" role="tab" aria-selected={active===stage.id} className={"ih-stage-node "+(active===stage.id?"active ":"")+stage.state} onClick={()=>setActive(stage.id)}>
    <span className="ih-stage-node-icon">{stage.state==="complete"?"✓":stage.id===1?"✳":stage.id===2?"◎":stage.id===3?"✦":stage.id===4?"↗":stage.id===5?"◇":"↟"}</span><small>0{stage.id}</small><b>{stage.name}</b>
   </button>)}
  </div>
  {selected&&<section className="ih-stage-detail" key={selected.id}>
   <div className="ih-stage-detail-head"><div><span>STAGE 0{selected.id} · {selected.state==="complete"?"COMPLETED":selected.state==="active"?"CURRENT FOCUS":selected.state==="locked"?"COMING SOON":"UP NEXT"}</span><h2>{selected.name}<i>.</i></h2><p>{selected.description}</p></div><div className="ih-stage-detail-symbol">{selected.id===1?"✳":selected.id===2?"◎":selected.id===3?"✦":selected.id===4?"↗":selected.id===5?"◇":"↟"}</div></div>
   <div className="ih-stage-mission-grid">{selected.missions.map((mission,index)=><article className="ih-stage-mission" key={mission.id}><span className={mission.status==="completed"?"complete":"number"}>{mission.status==="completed"?"✓":String(index+1).padStart(2,"0")}</span><div><b>{mission.title}</b><p>{mission.objective}</p><small>{mission.deliverable_type||"PRACTICAL BUSINESS STEP"}</small></div><strong>{mission.requires_purchase?"✦":mission.xp?"+ "+mission.xp+" XP":""}</strong></article>)}</div>
   {selected.missions.length===0&&<p className="ih-stage-empty">Your next guided actions will appear here as this stage becomes available.</p>}
   <div className="ih-stage-detail-footer"><span>{selected.state==="complete"?"STAGE COMPLETE":selected.state==="locked"?"AVAILABLE IN IGNITEHUB LAUNCH":"READY WHEN YOU ARE"}</span>{selected.state==="locked"?<strong className="ih-stage-unlock-note">✦ Included with IGNITEHUB Launch</strong>:<Link href={selected.href}>{selected.id===1?"Explore your ideas":selected.id===6?"Prepare to launch":"Continue building"} <b>↗</b></Link>}</div>
  </section>}
  <p className="ih-journey-footnote">Your journey moves forward as you complete meaningful business work. The roadmap is here to guide you—not give you busywork.</p>
 </div>;
}
