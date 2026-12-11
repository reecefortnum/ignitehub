"use server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { missionGuides } from "./mission-content";
export async function saveMissionWork(formData:FormData){
 const supabase=await createClient();
 const {data:auth}=await supabase.auth.getClaims();
 const userId=auth?.claims?.sub;
 if(!userId)redirect("/login");
 const businessId=String(formData.get("business_id")??"");
 const missionId=String(formData.get("mission_id")??"");
 if(!/^[0-9a-f-]{36}$/i.test(businessId)||!missionGuides[missionId])redirect("/dashboard");
 const [{data:business},{data:mission}]=await Promise.all([
  supabase.from("businesses").select("id").eq("id",businessId).eq("user_id",userId).maybeSingle(),
  supabase.from("missions").select("id,stage,title,requires_purchase,deliverable_type").eq("id",missionId).maybeSingle()
 ]);
 if(!business||!mission)redirect("/dashboard");
 const {data:submission}=await supabase.from("mission_submissions").select("status").eq("user_id",userId).eq("business_id",businessId).eq("mission_id",missionId).maybeSingle();
 if(submission?.status==="submitted"||submission?.status==="approved")redirect("/workspace/"+businessId+"/missions/"+missionId);
 if(mission.requires_purchase){
  const {data:purchase}=await supabase.from("purchases").select("id").eq("user_id",userId).eq("status","paid").eq("product","launch").limit(1).maybeSingle();
  if(!purchase)redirect("/missions?locked=1");
 }
 const guide=missionGuides[missionId];
 const content:Record<string,string>={};
 for(const field of guide.fields){
  const value=String(formData.get(field.name)??"").trim().slice(0,4000);
  content[field.name]=value;
 }
 content._saved_at=new Date().toISOString();
 content._evidence_note="Founder-entered working document. Not independently verified.";
 const {data:existing}=await supabase.from("deliverables").select("id").eq("user_id",userId).eq("business_id",businessId).eq("mission_id",missionId).limit(1).maybeSingle();
 if(existing){
  const {error}=await supabase.from("deliverables").update({title:mission.title,content,updated_at:new Date().toISOString()}).eq("id",existing.id).eq("user_id",userId).eq("business_id",businessId);
  if(error)redirect("/workspace/"+businessId+"/missions/"+missionId+"?error=save");
 }else{
  const {error}=await supabase.from("deliverables").insert({user_id:userId,business_id:businessId,mission_id:missionId,type:"mission_work",title:mission.title,content});
  if(error)redirect("/workspace/"+businessId+"/missions/"+missionId+"?error=save");
 }
 redirect("/workspace/"+businessId+"/missions/"+missionId+"?saved=1");
}

export async function submitMissionForReview(formData:FormData){
 const supabase=await createClient();
 const {data:auth}=await supabase.auth.getClaims();
 const userId=auth?.claims?.sub;
 if(!userId)redirect("/login");
 const businessId=String(formData.get("business_id")??"");
 const missionId=String(formData.get("mission_id")??"");
 if(!/^[0-9a-f-]{36}$/i.test(businessId)||!missionGuides[missionId])redirect("/dashboard");
 const guide=missionGuides[missionId];
 const {data:draft,error:draftError}=await supabase.from("deliverables").select("content").eq("user_id",userId).eq("business_id",businessId).eq("mission_id",missionId).eq("type","mission_work").limit(1).maybeSingle();
 if(draftError||!draft)redirect("/workspace/"+businessId+"/missions/"+missionId+"?error=complete");
 const saved=(draft.content??{}) as Record<string,unknown>;
 const complete=guide.fields.every(field=>!field.required||String(saved[field.name]??"").trim().length>0);
 if(!complete)redirect("/workspace/"+businessId+"/missions/"+missionId+"?error=complete");
 const {error}=await supabase.rpc("submit_mission_for_review",{p_business_id:businessId,p_mission_id:missionId});
 if(error)redirect("/workspace/"+businessId+"/missions/"+missionId+"?error=submit");
 redirect("/workspace/"+businessId+"/missions/"+missionId+"?submitted=1");
}
