import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import BusinessToolkit from "./BusinessToolkit";
import "./toolkit.css";
type Concept={title?:string;summary?:string;details?:{customer?:string;problem?:string;offer?:string;first_steps?:string[];validation_questions?:string[]}};
export default async function ToolkitPage({params}:{params:Promise<{id:string}>}){
 const {id}=await params;const supabase=await createClient();const {data:auth}=await supabase.auth.getClaims();const userId=auth?.claims?.sub;if(!userId)redirect("/login");
 const [{data:profile},{data:business}]=await Promise.all([supabase.from("profiles").select("onboarding_completed_at").eq("id",userId).maybeSingle(),supabase.from("businesses").select("id,name,concept").eq("id",id).eq("user_id",userId).maybeSingle()]);
 if(!profile?.onboarding_completed_at)redirect("/onboarding");if(!business)notFound();const concept=(business.concept??{}) as Concept;const detail=concept.details??{};
 return <main className="toolkit-shell"><header className="toolkit-nav"><Link className="brand" href="/dashboard"><span className="brand-mark">I</span> IGNITE<span>HUB</span></Link><nav><Link href={"/workspace/"+id}>Business workspace</Link><Link href="/missions">Missions</Link></nav></header><div className="toolkit-breadcrumb"><Link href={"/workspace/"+id}>← Back to {business.name||concept.title||"your business"}</Link></div><BusinessToolkit businessName={business.name||concept.title||"Your business"} summary={concept.summary||""} customer={detail.customer||""} problem={detail.problem||""} offer={detail.offer||""} firstSteps={detail.first_steps||[]} validationQuestions={detail.validation_questions||[]}/><footer className="toolkit-footer">IGNITEHUB · YOUR WORK, TURNED INTO SOMETHING REAL</footer></main>;
}
