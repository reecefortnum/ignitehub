import Link from "next/link";
import {notFound,redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import {getAccess,canOpenMission} from "@/lib/access";
import {missionGuides} from "../mission-content";
import {submitMissionForReview} from "../actions";
import StepByStepMission from "../StepByStepMission";
import {buildMissionCtx,missionOptions} from "@/lib/mission-options";
import {computeUpNext} from "@/lib/next-mission";
import UpNextCard from "@/app/components/UpNextCard";
import "../missions.css";
export default async function MissionWorkPage({params,searchParams}:{params:Promise<{id:string;missionId:string}>;searchParams:Promise<{saved?:string;submitted?:string;error?:string}>}){
 const [{id,missionId},query]=await Promise.all([params,searchParams]);
 const guide=missionGuides[missionId];if(!guide)notFound();
 const supabase=await createClient();const {data:auth}=await supabase.auth.getClaims();const userId=auth?.claims?.sub;if(!userId)redirect("/login");
 const [{data:business},{data:mission},{data:profile},{data:access},{data:draft},{data:submission}]=await Promise.all([
  supabase.from("businesses").select("id,name,concept,public_slug,public_is_published").eq("id",id).eq("user_id",userId).maybeSingle(),
  supabase.from("missions").select("id,stage,position,title,objective,xp,requires_purchase,deliverable_type").eq("id",missionId).maybeSingle(),
  supabase.from("profiles").select("onboarding_completed_at").eq("id",userId).maybeSingle(),
  getAccess(supabase,userId).then(access=>({data:access})),
  supabase.from("deliverables").select("content,updated_at").eq("user_id",userId).eq("business_id",id).eq("mission_id",missionId).eq("type","mission_work").limit(1).maybeSingle(),
  supabase.from("mission_submissions").select("status,submitted_at,review_feedback").eq("user_id",userId).eq("business_id",id).eq("mission_id",missionId).maybeSingle()
 ]);
 if(!profile?.onboarding_completed_at)redirect("/onboarding");if(!business||!mission)notFound();
 if(!canOpenMission(access,mission))redirect("/missions?locked=1");
 const saved=(draft?.content??{}) as Record<string,string>;
 const completedFields=guide.fields.filter(f=>String(saved[f.name]??"").trim()).length;
 const locked=submission?.status==="submitted"||submission?.status==="approved";
 const siteUrl=(process.env.NEXT_PUBLIC_SITE_URL||"").replace(/\/$/,"");
 const ctx=buildMissionCtx({businessName:business.name,concept:business.concept as {title?:string;details?:Record<string,unknown>}|null,publicUrl:business.public_is_published&&business.public_slug?`${siteUrl}/b/${business.public_slug}`:null});
 const optionsByField=Object.fromEntries(guide.fields.map(f=>[f.name,missionOptions(missionId,f.name,ctx)]));
 const status=submission?.status;
 let upNext=null;
 if(status==="approved"){
  const [{data:allMissions},{data:progress}]=await Promise.all([
   supabase.from("missions").select("id,stage,position,title,xp,requires_purchase"),
   supabase.from("user_missions").select("mission_id,status").eq("user_id",userId)
  ]);
  upNext=computeUpNext(allMissions??[],new Map((progress??[]).map(p=>[p.mission_id,p.status])),access,id,missionId);
 }
 return <main className="tm-shell">
  <header className="tm-nav"><Link href="/missions" aria-label="Back to missions">✕</Link><span>Level {mission.stage} · +{mission.xp} XP</span></header>
  {query.submitted&&status==="submitted"&&<p className="tm-flash">Sent! We&apos;ll check your launch and let you know 🚀</p>}
  {query.saved&&!query.submitted&&status!=="submitted"&&status!=="approved"&&<p className="tm-flash">Saved ✓</p>}
  {status==="revision_required"&&<p className="tm-flash warn">Small change needed: {String((submission!.review_feedback as Record<string,unknown>)?.message??"have another look at your answers.")}</p>}

  {query.error&&<p className="tm-flash warn">Something went wrong. Try again.</p>}
  {status==="approved"?<section className="tm-win"><div className="tm-win-burst">🎉</div><h2>Mission complete!</h2><p className="tm-win-xp">+{mission.xp} XP</p>{upNext&&<UpNextCard next={upNext}/>}</section>:<StepByStepMission businessId={id} missionId={missionId} missionTitle={mission.title} fields={guide.fields} saved={saved} locked={locked} optionsByField={optionsByField}/>}
  {status!=="submitted"&&status!=="approved"&&draft&&completedFields===guide.fields.length&&<form action={submitMissionForReview} className="tm-submit"><input type="hidden" name="business_id" value={id}/><input type="hidden" name="mission_id" value={missionId}/><button className="tm-go" type="submit">{missionId==="launch"?"Submit my launch 🚀":`Claim +${mission.xp} XP 🎉`}</button></form>}
 </main>;
}
