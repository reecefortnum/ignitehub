"use server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
export async function updateBusinessName(formData: FormData) {
 const supabase=await createClient(); const {data:auth}=await supabase.auth.getClaims(); const userId=auth?.claims?.sub; if(!userId) redirect("/login");
 const id=String(formData.get("business_id")??""); const name=String(formData.get("name")??"").trim().slice(0,80); if(!/^[0-9a-f-]{36}$/i.test(id)||!name) redirect("/dashboard");
 const {error}=await supabase.from("businesses").update({name}).eq("id",id).eq("user_id",userId); if(error) redirect(`/workspace/${id}?error=Could%20not%20save%20the%20business%20name.`); redirect(`/workspace/${id}?saved=1`);
}
export async function saveValidationNote(formData: FormData) {
 const supabase=await createClient(); const {data:auth}=await supabase.auth.getClaims(); const userId=auth?.claims?.sub; if(!userId) redirect("/login");
 const businessId=String(formData.get("business_id")??"");
 const customerType=String(formData.get("customer_type")??"").trim().slice(0,120);
 const problem=String(formData.get("problem")??"").trim().slice(0,1200);
 const alternative=String(formData.get("alternative")??"").trim().slice(0,1200);
 const reaction=String(formData.get("reaction")??"").trim().slice(0,1200);
 const followUp=String(formData.get("follow_up")??"").trim().slice(0,500);
 if(!/^[0-9a-f-]{36}$/i.test(businessId)||!customerType||!problem||!reaction) redirect("/dashboard");
 const {data:business}=await supabase.from("businesses").select("id").eq("id",businessId).eq("user_id",userId).maybeSingle();
 if(!business) redirect("/dashboard");
 const {error}=await supabase.from("deliverables").insert({user_id:userId,business_id:businessId,type:"customer_validation",title:"Conversation with "+customerType,content:{customer_type:customerType,problem,alternative,reaction,follow_up:followUp,evidence_type:"founder_recorded_conversation"}});
 if(error) redirect(`/workspace/${businessId}?error=Could%20not%20save%20the%20customer%20note.`);
 redirect(`/workspace/${businessId}?note=1`);
}

export async function saveFounderToolkit(formData: FormData) {
 const supabase=await createClient(); const {data:auth}=await supabase.auth.getClaims(); const userId=auth?.claims?.sub; if(!userId) redirect("/login");
 const businessId=String(formData.get("business_id")??""); const deliverableId=String(formData.get("deliverable_id")??"");
 if(!/^[0-9a-f-]{36}$/i.test(businessId)) redirect("/dashboard");
 const {data:business}=await supabase.from("businesses").select("id").eq("id",businessId).eq("user_id",userId).maybeSingle(); if(!business) redirect("/dashboard");
 const get=(key:string,max:number)=>String(formData.get(key)??"").trim().slice(0,max);
 const num=(key:string)=>{const n=Number(formData.get(key));return Number.isFinite(n)&&n>=0?Math.min(n,100000000):0};
 let executionPlan:{task:string;done:boolean}[]=[];
 try { const parsed=JSON.parse(get("execution_plan",8000)); if(Array.isArray(parsed)) executionPlan=parsed.slice(0,10).filter((item):item is {task:string;done:boolean}=>item&&typeof item.task==="string"&&typeof item.done==="boolean").map(item=>({task:item.task.slice(0,240),done:item.done})); } catch { executionPlan=[]; }
 const content={version:1,business_name:get("business_name",80),customer:get("customer",1000),problem:get("problem",1500),offer:get("offer",1500),positioning:get("positioning",1500),customer_feedback:get("customer_feedback",2000),marketing_channel:get("marketing_channel",1000),target_launch_date:get("target_launch_date",20),execution_plan:executionPlan,pricing:{selling_price:num("selling_price"),variable_cost:num("variable_cost"),monthly_fixed_costs:num("monthly_fixed_costs"),startup_costs:num("startup_costs"),target_monthly_sales:num("target_monthly_sales")},updated_at:new Date().toISOString()};
 if(deliverableId && /^[0-9a-f-]{36}$/i.test(deliverableId)) {
  const {data:updated,error}=await supabase.from("deliverables").update({content,title:"Founder toolkit · "+(content.business_name||"Business plan"),updated_at:new Date().toISOString()}).eq("id",deliverableId).eq("business_id",businessId).eq("user_id",userId).eq("type","founder_toolkit").select("id").maybeSingle();
  if(error||!updated) redirect("/workspace/"+businessId+"/toolkit?error=Could%20not%20save%20your%20toolkit.");
 } else {
  const {error}=await supabase.from("deliverables").insert({user_id:userId,business_id:businessId,type:"founder_toolkit",title:"Founder toolkit · "+(content.business_name||"Business plan"),content});
  if(error) redirect("/workspace/"+businessId+"/toolkit?error=Could%20not%20save%20your%20toolkit.");
 }
 redirect("/workspace/"+businessId+"/toolkit?saved=1");
}
