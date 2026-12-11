"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";

type Props={businessId:string;missionTitle:string;xp:number;nextTitle?:string;nextHref?:string;nextLocked?:boolean};
export default function MissionCompletion({businessId,missionTitle,xp,nextTitle,nextHref,nextLocked=false}:Props){
 const reduce=useReducedMotion();
 return <motion.section className="mission-completion" aria-label="Mission approved"
  initial={reduce?false:{opacity:0,y:18,scale:.985}}
  animate={{opacity:1,y:0,scale:1}}
  transition={{duration:reduce?0:.48,ease:[.22,1,.36,1]}}>
  <div className="completion-orbit" aria-hidden="true"><i/><i/><i/><span>✓</span></div>
  <div className="completion-copy">
   <span className="eyebrow">VERIFIED · MISSION COMPLETE</span>
   <h2>That’s another step forward.</h2>
   <p><strong>{missionTitle}</strong> has been approved. Your work is now part of your business workspace.</p>
   <motion.div className="completion-xp" initial={reduce?false:{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{delay:reduce?0:.2,duration:.35}}>
    <span>XP EARNED</span><strong>+{xp} XP</strong>
   </motion.div>
   {nextTitle&&nextHref?<div className="completion-next"><div><small>UP NEXT</small><strong>{nextTitle}</strong><span>{nextLocked?"Included with IGNITEHUB Launch":"Keep your momentum going"}</span></div><Link href={nextHref}>{nextLocked?"Explore Launch":"Start next mission"} ↗</Link></div>:<div className="completion-next"><div><small>JOURNEY COMPLETE</small><strong>You’ve reached the final mission.</strong><span>Review your launch work and keep improving your business.</span></div><Link href={"/workspace/"+businessId}>Open business workspace ↗</Link></div>}
  </div>
 </motion.section>;
}
