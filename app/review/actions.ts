"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function reviewSubmission(formData:FormData) {
 const supabase=await createClient();
 const {data:auth}=await supabase.auth.getClaims();
 const claims=auth?.claims as Record<string,unknown>|undefined;
 const role=(claims?.app_metadata as Record<string,unknown>|undefined)?.role;
 if(!claims?.sub) redirect("/login");
 if(role!=="admin"&&role!=="reviewer") redirect("/dashboard");
 const id=String(formData.get("submission_id")??"");
 const decision=String(formData.get("decision")??"");
 const feedback=String(formData.get("feedback")??"").trim().slice(0,2000);
 if(!/^[0-9a-f-]{36}$/i.test(id)||(decision!=="approved"&&decision!=="revision_required")) redirect("/review");
 if(decision==="revision_required"&&!feedback) redirect("/review?error=feedback");
 const {error}=await supabase.rpc("review_mission_submission",{p_submission_id:id,p_decision:decision,p_feedback:feedback});
 if(error) redirect("/review?error=1");
 revalidatePath("/review");
 revalidatePath("/dashboard");
 redirect("/review?updated=1");
}
