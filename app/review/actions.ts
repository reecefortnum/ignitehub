"use server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function reviewSubmission(formData:FormData){
 const supabase=await createClient();
 const {data:auth}=await supabase.auth.getClaims();
 const claims=auth?.claims as {sub?:string;app_metadata?:{role?:string}}|undefined;
 if(!claims?.sub)redirect("/login");
 if(!["admin","reviewer"].includes(claims.app_metadata?.role??""))redirect("/dashboard");
 const submissionId=String(formData.get("submission_id")??"");
 const decision=String(formData.get("decision")??"");
 const feedback=String(formData.get("feedback")??"").trim().slice(0,2000);
 if(!/^[0-9a-f-]{36}$/i.test(submissionId)||!["approved","revision_required"].includes(decision))redirect("/review");
 if(decision==="revision_required"&&!feedback)redirect("/review?error=feedback");
 const {error}=await supabase.rpc("review_mission_submission",{p_submission_id:submissionId,p_decision:decision,p_feedback:feedback});
 if(error)redirect("/review?error=review");
 redirect("/review?updated=1");
}
