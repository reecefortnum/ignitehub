import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {getAccess,canOpenMission} from "@/lib/access";
import MissionJourney from "./MissionJourney";
import UpNextCard from "@/app/components/UpNextCard";
import { computeUpNext } from "@/lib/next-mission";
import { cookies } from "next/headers";
import { confirmCheckout, PENDING_CHECKOUT_COOKIE } from "@/lib/stripe-purchase";
import "./missions.css";

const stages = [
 { id:1, name:"Discover", description:"Find a business opportunity worth investigating." },
 { id:2, name:"Define", description:"Turn the idea into a clear customer, problem and business model." },
 { id:3, name:"Build", description:"Create the offer, pricing, costs and brand foundations." },
 { id:4, name:"Validate", description:"Research alternatives and speak to real potential customers." },
 { id:5, name:"Prepare", description:"Set up marketing, operations and the route to your first customer." },
 { id:6, name:"Launch", description:"Make the business publicly available and ready to take enquiries or orders." }
];

export default async function MissionsPage() {
 const supabase=await createClient();
 const {data:auth}=await supabase.auth.getClaims();
 const userId=auth?.claims?.sub;
 if(!userId) redirect("/login");
 const pendingCheckout=(await cookies()).get(PENDING_CHECKOUT_COOKIE)?.value;
 if(pendingCheckout) await confirmCheckout(pendingCheckout,userId);
 const [{data:profile},{data:missions},{data:progress},{data:businesses},{data:access}]=await Promise.all([
  supabase.from("profiles").select("display_name,onboarding_completed_at").eq("id",userId).maybeSingle(),
  supabase.from("missions").select("id,stage,position,title,objective,xp,requires_purchase,deliverable_type").order("stage").order("position"),
  supabase.from("user_missions").select("mission_id,status").eq("user_id",userId),
  supabase.from("businesses").select("id,current_stage").eq("user_id",userId).order("updated_at",{ascending:false}).limit(1),
  getAccess(supabase,userId).then(access=>({data:access}))
 ]);
 if(!profile?.onboarding_completed_at) redirect("/onboarding");
 const progressById=new Map((progress??[]).map(item=>[item.mission_id,item.status]));
 const allMissions=missions??[];
 const freeMissions=allMissions.filter(m=>!m.requires_purchase);
 const freeMissionIds=new Set(freeMissions.map(m=>m.id));
 const completedCount=(progress??[]).filter(item=>item.status==="completed"&&freeMissionIds.has(item.mission_id)).length;
 const business=businesses?.[0];
 const journey=stages.map(stage=>{
  const stageMissions=allMissions.filter(m=>m.stage===stage.id);
  const isComplete=stageMissions.length>0&&stageMissions.every(m=>progressById.get(m.id)==="completed");
  const isLocked=stageMissions.some(m=>!canOpenMission(access,m));
  return {...stage,isComplete,isLocked,missions:stageMissions.map(m=>({...m,status:progressById.get(m.id)}))};
 });
 const activeStage=journey.find(stage=>!stage.isComplete&&!stage.isLocked)?.id??journey.find(stage=>stage.isLocked)?.id??1;
 const upNext=computeUpNext(allMissions,progressById,access,business?.id??null);
 const displayJourney=journey.map(stage=>{
  const state: "complete" | "active" | "upcoming" | "locked" = stage.isComplete?"complete":stage.isLocked?"locked":stage.id===activeStage?"active":"upcoming";
  return {...stage,state,href:stage.id===1?"/discover":business?"/workspace/"+business.id:"/discover"};
 });
 return <main className="missions-shell">
  <header className="missions-nav"><Link className="brand" href="/dashboard"><span className="brand-mark">I</span> IGNITE<span>HUB</span></Link><nav><Link href="/dashboard">Dashboard</Link><Link href="/discover">Discover</Link><Link className="current" href="/missions">Missions</Link></nav></header>
  <UpNextCard next={upNext}/>
  <MissionJourney stages={displayJourney} completedCount={completedCount} freeCount={freeMissions.length}/>
  <footer className="missions-footer"><span>IGNITEHUB · FROM ZERO TO LAUNCHED</span><Link href="/dashboard">Back to command centre ↗</Link></footer>
 </main>;
}
