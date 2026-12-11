import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { reviewSubmission } from "./actions";
import "./review.css";

type Submission = { submission_id:string; user_id:string; founder_name:string; business_id:string; business_name:string; mission_id:string; mission_title:string; mission_objective:string; mission_xp:number; submission_status:string; submitted_at:string; deliverable_content:Record<string,unknown>; review_feedback:Record<string,unknown> };

export default async function ReviewPage({searchParams}:{searchParams:Promise<{updated?:string;error?:string}>}) {
 const query=await searchParams;
 const supabase=await createClient();
 const {data:auth}=await supabase.auth.getClaims();
 const claims=auth?.claims as Record<string,unknown>|undefined;
 const role=(claims?.app_metadata as Record<string,unknown>|undefined)?.role;
 if(!claims?.sub) redirect("/login");
 if(role!=="admin"&&role!=="reviewer") redirect("/dashboard");
 const {data,error}=await supabase.rpc("list_mission_review_queue");
 const submissions=(Array.isArray(data)?data:[]) as Submission[];
 return <main className="review-shell">
  <header className="review-nav"><Link className="review-brand" href="/dashboard">IGNITE<span>HUB</span></Link><Link href="/dashboard">← Founder dashboard</Link></header>
  <section className="review-hero"><span>PRIVATE REVIEW AREA</span><h1>Founder work.<br/><em>Real progress.</em></h1><p>Review the evidence, not the polish. Approve work when the deliverable meets the mission objective; request a revision when it needs more substance.</p><div className="review-count"><strong>{submissions.length}</strong><span>SUBMISSIONS AWAITING REVIEW</span></div></section>
  {query.updated&&<p className="review-notice">Review decision saved.</p>}{query.error&&<p className="review-notice">{query.error==="feedback"?"Add clear feedback before requesting a revision.":"That decision could not be saved. Check the submission and reviewer permissions."}</p>}
  {error&&<p className="review-notice">The review queue could not be loaded. Check reviewer permissions.</p>}
  <section className="review-list">{submissions.map((item)=><article className="review-card" key={item.submission_id}><div className="review-card-head"><div><span>FROM {item.founder_name||"FOUNDER"}</span><h2>{item.business_name||"Untitled business"}</h2></div><small>{new Date(item.submitted_at).toLocaleString("en-GB")}</small></div><div className="review-mission"><span>{item.mission_id.replaceAll("-"," ").toUpperCase()} · +{item.mission_xp} XP</span><h3>{item.mission_title}</h3><p>{item.mission_objective}</p></div><div className="review-evidence"><span>FOUNDER&apos;S SUBMISSION</span>{Array.isArray(item.deliverable_content?.choices)&&item.deliverable_content.choices.length>0&&<div className="review-choice-list">{(item.deliverable_content.choices as string[]).map(choice=><b key={choice}>{choice}</b>)}</div>}<p>{String(item.deliverable_content?.work??"")}</p></div><form action={reviewSubmission} className="review-form"><input type="hidden" name="submission_id" value={item.submission_id}/><label>Feedback (optional for approval)<textarea name="feedback" rows={3} maxLength={2000} placeholder="Explain what was strong or what needs improving..."/></label><div><button name="decision" value="revision_required" className="review-revise" type="submit">Request revision</button><button name="decision" value="approved" className="review-approve" type="submit">Approve · award {item.mission_xp} XP</button></div></form></article>)}
   {submissions.length===0&&!error&&<div className="review-empty"><span>✦</span><h2>All caught up.</h2><p>New founder submissions will appear here when they are ready for review.</p></div>}
  </section>
 </main>;
}
