import Link from "next/link";
import {notFound,redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import {missionGuides} from "../mission-content";
import {saveMissionWork,submitMissionForReview} from "../actions";
import "../missions.css";
import MissionFieldFlow from "./MissionFieldFlow";
import MissionCompletion from "./MissionCompletion";
const stages=["Discover","Define","Build","Validate","Prepare","Launch"];
export default async function MissionWorkPage({params,searchParams}:{params:Promise<{id:string;missionId:string}>;searchParams:Promise<{saved?:string;submitted?:string;error?:string}>}){
 const [{id,missionId},query]=await Promise.all([params,searchParams]);
 const guide=missionGuides[missionId];if(!guide)notFound();
 const supabase=await createClient();const {data:auth}=await supabase.auth.getClaims();const userId=auth?.claims?.sub;if(!userId)redirect("/login");
 const [{data:business},{data:mission},{data:profile},{data:purchase},{data:draft},{data:submission},{data:journeyMissions}]=await Promise.all([
  supabase.from("businesses").select("id,name,concept").eq("id",id).eq("user_id",userId).maybeSingle(),
  supabase.from("missions").select("id,stage,position,title,objective,xp,requires_purchase,deliverable_type").eq("id",missionId).maybeSingle(),
  supabase.from("profiles").select("onboarding_completed_at").eq("id",userId).maybeSingle(),
  supabase.from("purchases").select("id").eq("user_id",userId).eq("status","paid").eq("product","launch").limit(1).maybeSingle(),
  supabase.from("deliverables").select("content,updated_at").eq("user_id",userId).eq("business_id",id).eq("mission_id",missionId).eq("type","mission_work").limit(1).maybeSingle(),
  supabase.from("mission_submissions").select("status,submitted_at,review_feedback").eq("user_id",userId).eq("business_id",id).eq("mission_id",missionId).maybeSingle(),
  supabase.from("missions").select("id,stage,position,title,requires_purchase").order("stage").order("position")
 ]);
 if(!profile?.onboarding_completed_at)redirect("/onboarding");if(!business||!mission)notFound();
 if(mission.requires_purchase&&!purchase)redirect("/missions?locked=1");
 const saved=(draft?.content??{}) as Record<string,string>;
 const completedFields=guide.fields.filter(f=>String(saved[f.name]??"").trim()).length;
 const nextMission=(journeyMissions??[]).find(item=>item.stage>mission.stage||(item.stage===mission.stage&&item.position>mission.position));
 const nextLocked=Boolean(nextMission?.requires_purchase&&!purchase);
 const nextHref=nextMission?(nextLocked?"/missions?locked=1":"/workspace/"+id+"/missions/"+nextMission.id):undefined;
 return <main className="mission-work-shell"><header className="mission-work-nav"><Link className="brand" href="/dashboard"><span className="brand-mark">I</span> IGNITE<span>HUB</span></Link><nav><Link href="/missions">All missions</Link><Link href={"/workspace/"+id}>Business workspace</Link></nav></header><div className="mission-work-back"><Link href="/missions">← Back to journey</Link><span>STAGE 0{mission.stage} · {stages[mission.stage-1]}</span></div><section className="mission-work-hero"><span className="eyebrow">MISSION 0{mission.stage}.{mission.position} · {mission.deliverable_type||"WORKING DOCUMENT"}</span><h1>{mission.title}</h1><p>{mission.objective}</p><div className="mission-work-meta"><span>+{mission.xp} XP AVAILABLE ON VERIFIED COMPLETION</span><span>{completedFields}/{guide.fields.length} SECTIONS DRAFTED</span></div></section><div className="mission-work-grid"><aside className="mission-guide-card"><span className="eyebrow">WHY THIS MATTERS</span><p>{guide.why}</p><h3>Your steps</h3><ol>{guide.steps.map((step,i)=><li key={i}>{step}</li>)}</ol><div className="mission-deliverable"><small>YOUR DELIVERABLE</small><strong>{guide.deliverable}</strong></div><div className="mission-quality"><small>QUALITY CHECK</small><p>{guide.quality}</p></div></aside><section className="mission-editor">{submission?.status==="approved"&&<MissionCompletion businessId={id} missionTitle={mission.title} xp={mission.xp} nextTitle={nextMission?.title} nextHref={nextHref} nextLocked={nextLocked}/>}{submission?.status==="submitted"&&<section className="mission-review-pending"><span className="eyebrow">SUBMISSION RECEIVED</span><h2>Your work is in review.</h2><p>Your saved working document has been sent to the IGNITEHUB review queue. Editing is paused while it is assessed, so the reviewer sees the exact version you submitted.</p><div><span className="mission-review-pending-dot"/> Awaiting review</div></section>}{query.saved&&<p className="mission-feedback">Your work has been saved to this business workspace.</p>}{query.submitted&&<p className="mission-feedback">Your work has been submitted for review. XP is only awarded after an approved review.</p>}{submission?.status==="submitted"&&<p className="mission-feedback pending">Submitted for review · {new Date(submission.submitted_at).toLocaleDateString("en-GB")}</p>}{submission?.status==="revision_required"&&<p className="mission-feedback error">Changes requested. Update your work and submit it again. {String((submission.review_feedback as Record<string,unknown>)?.message??"")}</p>}{query.error&&<p className="mission-feedback error">Please complete the required fields and try again.</p>}{submission?.status!=="approved"&&submission?.status!=="submitted"&&<><MissionFieldFlow businessId={id} missionId={missionId} fields={guide.fields} initialValues={saved} businessName={business.name||"Your business"} hasDraft={Boolean(draft)}/><form action={submitMissionForReview} className="mission-review-submit"><input type="hidden" name="business_id" value={id}/><input type="hidden" name="mission_id" value={missionId}/><p>Ready for feedback? Submitting sends your saved work into the review queue. It does not automatically complete the mission.</p><button className="mission-review-button" type="submit" disabled={!draft}>Submit for review ↗</button></form></>}</section></div><footer className="mission-work-footer">IGNITEHUB · FROM ZERO TO LAUNCHED</footer></main>;
}
