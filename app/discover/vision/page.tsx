import Link from "next/link";
import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import VisionExperience from "./VisionExperience";
import "./vision.css";
export default async function VisionPage(){
 const supabase=await createClient();const {data:auth}=await supabase.auth.getClaims();const userId=auth?.claims?.sub;if(!userId)redirect("/login");
 const {data:profile}=await supabase.from("profiles").select("display_name,ambition,startup_capital_gbp,hours_per_week,onboarding_completed_at").eq("id",userId).maybeSingle();
 if(!profile?.onboarding_completed_at)redirect("/onboarding");
 return <main className="ih-vision-shell"><header><Link className="brand" href="/dashboard"><span className="brand-mark">I</span> IGNITE<span>HUB</span></Link><span>YOUR NEXT CHAPTER STARTS NOW</span></header><VisionExperience firstName={profile.display_name?.split(" ")[0]||"Founder"} ambition={profile.ambition||"side_hustle"}/></main>;
}
