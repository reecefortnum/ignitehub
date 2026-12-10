"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type IdeaTemplate = {
  title: string;
  summary: string;
  interests: string[];
  skills: string[];
  capital: number;
  hours: number;
  customer: string;
  problem: string;
  offer: string;
  firstSteps: string[];
  validation: string[];
};

const catalogue: IdeaTemplate[] = [
  { title: "Local content studio", summary: "A focused content service helping independent businesses create consistent short-form social content.", interests: ["Media & content", "Marketing", "Fashion", "Food & drink", "Beauty"], skills: ["Marketing", "Communication", "Design", "Sales"], capital: 250, hours: 6, customer: "Independent local businesses with inconsistent social content", problem: "Owners know social media matters but lack time or confidence to produce content consistently.", offer: "A monthly package of planned short-form videos, photos and captions.", firstSteps: ["Choose one local business niche.", "Interview five owners about their current content process.", "Create three sample pieces and test a simple monthly offer."], validation: ["Would the owner pay for this rather than do it themselves?", "Which deliverables matter most?", "What monthly price would feel worthwhile?"] },
  { title: "Niche digital toolkit", summary: "A practical downloadable toolkit that helps one clearly defined audience solve a recurring work or life problem.", interests: ["Technology", "Media & content", "Fitness", "Sport", "Home & lifestyle"], skills: ["Marketing", "Communication", "Design", "Operations"], capital: 100, hours: 5, customer: "A specific audience looking for a practical, repeatable solution", problem: "Useful advice is scattered, hard to apply or takes too long to organise.", offer: "A concise guide, templates and checklists sold as a one-off digital product.", firstSteps: ["Choose one audience and one painful problem.", "Speak to five potential buyers before creating the full product.", "Build a small sample and test willingness to pay."], validation: ["Have people already tried to solve this problem?", "What do they currently use?", "Would they pay for a more practical shortcut?"] },
  { title: "Workplace essentials service", summary: "A local recurring supply or convenience service for a defined group of shift workers or trade professionals.", interests: ["Food & drink", "Cars", "Sport", "Home & lifestyle"], skills: ["Sales", "Operations", "Customer service", "Leadership"], capital: 500, hours: 8, customer: "Workers at a specific site, depot or trade hub", problem: "People on shifts can struggle to access useful everyday essentials at convenient times.", offer: "A pre-ordered weekly bundle or scheduled collection service.", firstSteps: ["Pick one workplace or worker group.", "Ask 10 people what they regularly run out of.", "Test pre-orders before buying stock."], validation: ["What do workers already buy nearby?", "What would make a bundle genuinely useful?", "Would people pre-order it?"] },
  { title: "Mobile specialist service", summary: "A convenient appointment-based service delivered at customers' homes or workplaces.", interests: ["Cars", "Fitness", "Beauty", "Home & lifestyle", "Sport"], skills: ["Customer service", "Sales", "Making things", "Operations"], capital: 350, hours: 7, customer: "Busy local customers who value convenience", problem: "Travelling to a provider or fitting appointments around work is inconvenient.", offer: "A clearly scoped mobile service with transparent packages and booking.", firstSteps: ["Choose a service you can competently and legally deliver.", "Check insurance, training and local requirements.", "Run five customer interviews and test a small pilot."], validation: ["How do customers solve this today?", "What would they pay for convenience?", "What qualifications or trust signals do they expect?"] },
  { title: "Curated online store", summary: "A small online shop focused on a narrow product category and a specific customer taste or need.", interests: ["Fashion", "Beauty", "Cars", "Fitness", "Home & lifestyle"], skills: ["Marketing", "Sales", "Design"], capital: 750, hours: 8, customer: "A clearly defined enthusiast or lifestyle niche", problem: "Existing options may feel generic, difficult to compare or poorly curated.", offer: "A tightly selected range with useful guidance and a distinctive brand point of view.", firstSteps: ["Define the niche and buying occasion.", "Interview potential buyers about current alternatives.", "Test interest with a landing page before purchasing inventory."], validation: ["What brands or products do they buy now?", "Why would they switch?", "Can the margins support fulfilment and returns?"] },
  { title: "Skills-to-service micro agency", summary: "A small service business packaging a skill you already have into a clear outcome for a narrow customer group.", interests: ["Technology", "Media & content", "Property", "Food & drink", "Beauty"], skills: ["Sales", "Marketing", "Technology", "Design", "Operations", "Communication"], capital: 150, hours: 5, customer: "Small organisations that need a specialist task handled reliably", problem: "The task is important but not frequent enough to justify hiring someone.", offer: "A fixed-scope service with a clear deliverable, turnaround and price.", firstSteps: ["List skills you can confidently demonstrate.", "Choose one customer type with that problem.", "Offer a small paid pilot and document the result."], validation: ["How often does this problem occur?", "Who currently handles it?", "What would make an external provider trustworthy?"] }
];

export async function generateOpportunities() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims?.sub;
  if (!userId) redirect("/login");

  const { data: profile } = await supabase.from("profiles")
    .select("interests,skills,startup_capital_gbp,hours_per_week,preferred_industries,onboarding_completed_at")
    .eq("id", userId).maybeSingle();
  if (!profile?.onboarding_completed_at) redirect("/onboarding");

  const interests = (profile?.interests ?? []) as string[];
  const skills = (profile?.skills ?? []) as string[];
  const capital = profile?.startup_capital_gbp ?? 0;
  const hours = profile?.hours_per_week ?? 0;

  // Avoid repeating the immediately previous set. The catalogue is deliberately
  // small for the MVP, so rotate through unseen concepts before recycling any.
  const { data: recentIdeas } = await supabase.from("ideas")
    .select("title,created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(3);
  const recentlyShown = new Set((recentIdeas ?? []).map((row) => row.title));
  let candidates = catalogue.filter((idea) => !recentlyShown.has(idea.title));
  if (candidates.length < 3) candidates = catalogue;

  const ranked = candidates.map((idea) => {
    const interestScore = idea.interests.filter((x) => interests.includes(x)).length * 3;
    const skillScore = idea.skills.filter((x) => skills.includes(x)).length * 2;
    const resourceScore = (capital >= idea.capital ? 2 : capital >= idea.capital / 2 ? 1 : 0) + (hours >= idea.hours ? 2 : hours >= 3 ? 1 : 0);
    return { idea, score: interestScore + skillScore + resourceScore, tieBreak: Math.random() };
  }).sort((a, b) => b.score - a.score || a.tieBreak - b.tieBreak).slice(0, 3);

  const batchId = crypto.randomUUID();
  const rows = ranked.map(({ idea, score }) => ({
    user_id: userId,
    batch_id: batchId,
    title: idea.title,
    summary: idea.summary,
    saved: false,
    selected: false,
    details: {
      matching_score: score,
      customer: idea.customer,
      problem: idea.problem,
      offer: idea.offer,
      indicative_startup_capital_gbp: idea.capital,
      indicative_hours_per_week: idea.hours,
      first_steps: idea.firstSteps,
      validation_questions: idea.validation,
      assessment_type: "starter_hypothesis",
      evidence_status: "not_researched",
      caveat: "This is an initial concept match, not verified market research or a forecast. Validate demand, costs, regulations and customer willingness to pay before investing."
    }
  }));
  const { error } = await supabase.from("ideas").insert(rows);
  if (error) redirect("/discover?error=We%20could%20not%20create%20your%20opportunities.%20Please%20try%20again.");
  redirect("/discover?generated=1");
}

export async function toggleSavedIdea(formData: FormData) {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims?.sub;
  if (!userId) redirect("/login");
  const id = String(formData.get("idea_id") ?? "");
  const saved = String(formData.get("saved") ?? "") === "true";
  if (!/^[0-9a-f-]{36}$/i.test(id)) redirect("/discover");
  const { error } = await supabase.from("ideas").update({ saved: !saved }).eq("id", id).eq("user_id", userId);
  if (error) redirect("/discover?error=Could%20not%20update%20your%20shortlist.");
  redirect("/discover");
}

export async function chooseIdea(formData: FormData) {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims?.sub;
  if (!userId) redirect("/login");
  const id = String(formData.get("idea_id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) redirect("/discover");
  const { data: idea, error: ideaError } = await supabase.from("ideas").select("id,title,summary,details,business_id").eq("id",id).eq("user_id",userId).maybeSingle();
  if (ideaError || !idea) redirect("/discover?error=That%20opportunity%20could%20not%20be%20found.");
  let businessId = idea.business_id as string | null;
  if (!businessId) {
    const { data: business, error: businessError } = await supabase.from("businesses").insert({ user_id:userId, name:idea.title, current_stage:1, concept:{source_idea_id:idea.id,title:idea.title,summary:idea.summary,details:idea.details} }).select("id").single();
    if (businessError || !business) redirect("/discover?error=Could%20not%20create%20your%20business%20workspace.");
    businessId=business.id;
    const {error:linkError}=await supabase.from("ideas").update({business_id:businessId}).eq("id",id).eq("user_id",userId);
    if(linkError) redirect("/discover?error=Workspace%20created%20but%20could%20not%20be%20linked.");
  }
  const {error:clearError}=await supabase.from("ideas").update({selected:false}).eq("user_id",userId);
  if(clearError) redirect("/discover?error=Could%20not%20update%20your%20selection.");
  const {error}=await supabase.from("ideas").update({selected:true,saved:true}).eq("id",id).eq("user_id",userId);
  if(error) redirect("/discover?error=Could%20not%20select%20that%20opportunity.");
  redirect(`/workspace/${businessId}`);
}
