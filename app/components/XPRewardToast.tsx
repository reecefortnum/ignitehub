"use client";

import { useEffect, useState } from "react";

export type XPReward = { id:string; amount:number; label?:string; created_at?:string };
export default function XPRewardToast({ initialReward }: { initialReward?:XPReward|null }) {
 const [reward,setReward]=useState<XPReward|null>(null);
 useEffect(()=>{
  let dismiss:ReturnType<typeof setTimeout>|undefined;
  const show=(detail:XPReward)=>{
   if(!detail||!detail.id||!Number.isFinite(detail.amount)||detail.amount<=0)return;
   try{
    const key="ignitehub:xp_seen:"+detail.id;
    if(sessionStorage.getItem(key))return;
    sessionStorage.setItem(key,"1");
   }catch{}
   setReward({id:detail.id,amount:Math.min(10000,Math.floor(detail.amount)),label:detail.label?.slice(0,100)});
   if(dismiss)clearTimeout(dismiss);
   dismiss=setTimeout(()=>setReward(null),4200);
  };
  const onReward=(event:Event)=>show((event as CustomEvent<XPReward>).detail);
  window.addEventListener("ignitehub:xp",onReward);
  if(initialReward){
   const age=initialReward.created_at?Date.now()-new Date(initialReward.created_at).getTime():Infinity;
   if(age>=0&&age<30*60*1000)show(initialReward);
  }
  return()=>{window.removeEventListener("ignitehub:xp",onReward);if(dismiss)clearTimeout(dismiss);};
 },[initialReward]);
 if(!reward)return null;
 return <div className="ih-xp-toast" role="status" aria-live="polite"><div className="ih-xp-burst" aria-hidden="true"><span>✦</span><i/><b/><em/></div><div className="ih-xp-copy"><small>REWARD UNLOCKED</small><strong>+{reward.amount} XP</strong><span>{reward.label||"Mission approved"}</span></div><div className="ih-xp-spark" aria-hidden="true">✧</div></div>;
}
