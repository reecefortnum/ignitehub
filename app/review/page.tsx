import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { reviewSubmission } from "./actions";
import "./review.css";

type ReviewItem={submission_id:string;user_id:string;founder_name:string;business_id:string;business_name:string;mission_id:string;mission_title:string;mission_objective:string;mission_xp:number;submission_status:string;submitted_at:string;deliverable_content:Record<string,unknown>;review_feedback:Record<string,unknown>};

export default async function ReviewPage({searchParams}:{searchParams:Promise<{updated?:string;error?:string}>}){
 const supabase=await createClient();
 const {data:auth}=await supabase.auth.getClaims();
 const claims=auth?.claims as {sub?:string;app_metadata?:{role?:string}}|undefined;
 if(!claims?.sub)redirect("/login");
 if(!["admin","reviewer"].includes(claims.app_metadata?.role??""))redirect("/dashboard");
 const [{data},{updated,error}]=await Promise.all([
  supabase.rpc("list_mission_review_queue"),
  searchParams
 ]);
 const items=(data??[]) as ReviewItem[];
 return <main className="review-shell">
  <header className="review-nav"><Link href="/dashboard" className="review-brand"><span>I</span> IGNITEHUB</Link><Link href="/dashboard">← Command centre</Link></header>
  <section className="review-hero"><div className="review-eyebrow">INTERNAL OPERATIONS · FOUNDER SUCCESS</div><h1>Mission <em>review desk.</em></h1><p>Review founder work against the mission objective and quality bar. Approval records completion and awards the mission XP once.</p><div className="review-stats"><div><small>AWAITING REVIEW</small><strong>{items.filter(x=>x.submission_status==="submitted").length}</strong></div><div><small>RESUBMISSIONS</small><strong>{items.filter(x=>x.submission_status==="revision_required").length}</strong></div><div><small>QUEUE TOTAL</small><strong>{items.length}</strong></div></div></section>
  {updated&&<p className="review-notice">Review decision saved.</p>}{error&&<p className="review-error">Could not save that review. Refresh and try again.</p>}
  <section className="review-queue"><div className="review-section-heading"><div><span>THE WORK</span><h2>Submission queue</h2></div><small>OLDEST FIRST</small></div>
  {items.length===0?<div className="review-empty"><strong>All clear.</strong><p>There are no submissions waiting for review.</p></div>:items.map(item=><article className="review-card" key={item.submission_id}>
   <div className="review-card-top"><div><span className="review-tag">{item.submission_status==="revision_required"?"RESUBMITTED":"NEW SUBMISSION"}</span><h3>{item.mission_title}</h3><p>{item.founder_name} · {item.business_name}</p></div><div className="review-xp">+{item.mission_xp} XP</div></div>
   <p className="review-objective">{item.mission_objective}</p>
   <div className="review-work"><div className="review-work-label">FOUNDER SUBMISSION</div>{Object.entries(item.deliverable_content??{}).filter(([key])=>!key.startsWith("_")).map(([key,value])=><div className="review-answer" key={key}><strong>{key.replace(/_/g," ")}</strong><p>{String(value||"—")}</p></div>)}</div>
   <div className="review-meta">Submitted {new Date(item.submitted_at).toLocaleString("en-GB")} · Founder ID {item.user_id.slice(0,8)}</div>
   <form action={reviewSubmission} className="review-form"><input type="hidden" name="submission_id" value={item.submission_id}/><label htmlFor={"feedback-"+item.submission_id}>Feedback to founder</label><textarea id={"feedback-"+item.submission_id} name="feedback" rows={3} maxLength={2000} placeholder="Explain what is strong, or exactly what needs improving. Required when requesting changes."/><div className="review-actions"><button name="decision" value="revision_required" className="review-revise">Request changes</button><button name="decision" value="approved" className="review-approve">Approve · award {item.mission_xp} XP ↗</button></div></form>
  </article>)}</section>
 </main>;
}
