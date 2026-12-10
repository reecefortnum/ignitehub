import Link from "next/link";
import {notFound,redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import {missionGuides} from "../mission-content";
import {saveMissionWork} from "../actions";
import "../missions.css";
const stages=["Discover","Define","Build","Validate","Prepare","Launch"];
export default async function MissionWorkPage({params,searchParams}:{params:Promise<{id:string;missionId:string}>;searchParams:Promise<{saved?:string;error?:string}>}){
 const [{id,missionId},query]=await Promise.all([params,searchParams]);
 const guide=missionGuides[missionId];if(!guide)notFound();
 const supabase=await createClient();const {data:auth}=await supabase.auth.getClaims();const userId=auth?.claims?.sub;if(!userId)redirect("/login");
 const [{data:business},{data:mission},{data:profile},{data:purchase},{data:draft}]=await Promise.all([
  supabase.from("businesses").select("id,name,concept").eq("id",id).eq("user_id",userId).maybeSingle(),
  supabase.from("missions").select("id,stage,position,title,objective,xp,requires_purchase,deliverable_type").eq("id",missionId).maybeSingle(),
  supabase.from("profiles").select("onboarding_completed_at").eq("id",userId).maybeSingle(),
  supabase.from("purchases").select("id").eq("user_id",userId).eq("status","paid").eq("product","launch").limit(1).maybeSingle(),
  supabase.from("deliverables").select("content,updated_at").eq("user_id",userId).eq("business_id",id).eq("mission_id",missionId).limit(1).maybeSingle()
 ]);
 if(!profile?.onboarding_completed_at)redirect("/onboarding");if(!business||!mission)notFound();
 if(mission.requires_purchase&&!purchase)redirect("/missions?locked=1");
 const saved=(draft?.content??{}) as Record<string,string>;
 const completedFields=guide.fields.filter(f=>String(saved[f.name]??"").trim()).length;
 return <main className="mission-work-shell"><header className="mission-work-nav"><Link className="brand" href="/dashboard"><span className="brand-mark">I</span> IGNITE<span>HUB</span></Link><nav><Link href="/missions">All missions</Link><Link href={"/workspace/"+id}>Business workspace</Link></nav></header><div className="mission-work-back"><Link href="/missions">← Back to journey</Link><span>STAGE 0{mission.stage} · {stages[mission.stage-1]}</span></div><section className="mission-work-hero"><span className="eyebrow">MISSION 0{mission.stage}.{mission.position} · {mission.deliverable_type||"WORKING DOCUMENT"}</span><h1>{mission.title}</h1><p>{mission.objective}</p><div className="mission-work-meta"><span>+{mission.xp} XP AVAILABLE ON VERIFIED COMPLETION</span><span>{completedFields}/{guide.fields.length} SECTIONS DRAFTED</span></div></section><div className="mission-work-grid"><aside className="mission-guide-card"><span className="eyebrow">WHY THIS MATTERS</span><p>{guide.why}</p><h3>Your steps</h3><ol>{guide.steps.map((step,i)=><li key={i}>{step}</li>)}</ol><div className="mission-deliverable"><small>YOUR DELIVERABLE</small><strong>{guide.deliverable}</strong></div><div className="mission-quality"><small>QUALITY CHECK</small><p>{guide.quality}</p></div></aside><section className="mission-editor"><div className="mission-editor-heading"><div><span className="eyebrow">YOUR WORKING DOCUMENT</span><h2>{business.name||"Your business"}</h2></div><span className="draft-pill">{draft?"DRAFT SAVED":"NEW MISSION"}</span></div>{query.saved&&<p className="mission-feedback">Your work has been saved to this business workspace.</p>}{query.error&&<p className="mission-feedback error">Please complete the required fields and try again.</p>}<form action={saveMissionWork}><input type="hidden" name="business_id" value={id}/><input type="hidden" name="mission_id" value={missionId}/>{guide.fields.map(field=><label className="mission-field" key={field.name}><span>{field.label}{field.required&&<i>REQUIRED</i>}</span><small>{field.hint}</small>{field.kind==="input"?<input name={field.name} defaultValue={saved[field.name]??""} placeholder={field.placeholder} required={field.required}/>:<textarea name={field.name} rows={4} defaultValue={saved[field.name]??""} placeholder={field.placeholder} required={field.required}/>}</label>)}<div className="mission-submit-row"><p>Saved drafts stay attached to this business. Completing a draft does not automatically award XP or claim the work has been independently verified.</p><button className="mission-save-button" type="submit">Save mission work ↗</button></div></form></section></div><footer className="mission-work-footer">IGNITEHUB · FROM ZERO TO LAUNCHED</footer></main>;
}
