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
  { title: "Skills-to-service micro agency", summary: "A small service business packaging a skill you already have into a clear outcome for a narrow customer group.", interests: ["Technology", "Media & content", "Property", "Food & drink", "Beauty"], skills: ["Sales", "Marketing", "Technology", "Design", "Operations", "Communication"], capital: 150, hours: 5, customer: "Small organisations that need a specialist task handled reliably", problem: "The task is important but not frequent enough to justify hiring someone.", offer: "A fixed-scope service with a clear deliverable, turnaround and price.", firstSteps: ["List skills you can confidently demonstrate.", "Choose one customer type with that problem.", "Offer a small paid pilot and document the result."], validation: ["How often does this problem occur?", "Who currently handles it?", "What would make an external provider trustworthy?"] },
  { title: "Pet care on demand", summary: "A reliable local dog-walking or pet-visit service for owners with busy schedules.", interests: ["Sport", "Home & lifestyle"], skills: ["Customer service", "Operations", "Communication"], capital: 120, hours: 5, customer: "Pet owners with busy workdays or changing schedules", problem: "Owners need trusted help with walks and check-ins when they are unavailable.", offer: "Pre-booked walks, drop-in visits and simple recurring care packages.", firstSteps: ["Choose one small service area.", "Check insurance, animal-care competence and local requirements.", "Speak with 10 pet owners and test recurring bookings."], validation: ["What care do owners need most often?", "What makes a provider trustworthy?", "Would owners prefer one-off or recurring bookings?"] },
  { title: "Home reset service", summary: "A practical decluttering and home-organisation service for people who want calmer, more usable spaces.", interests: ["Home & lifestyle", "Fashion"], skills: ["Operations", "Communication", "Making things"], capital: 180, hours: 6, customer: "Busy households and people moving home", problem: "Rooms, storage and everyday routines become difficult to manage without time to reset them.", offer: "Fixed-scope room resets, wardrobe organisation and storage planning.", firstSteps: ["Choose a clear first service and boundaries.", "Create a simple before-and-after portfolio with permission.", "Interview five households about what they would pay to organise."], validation: ["Which room or problem matters most?", "Would customers pay for a half-day package?", "What trust or privacy concerns would they have?"] },
  { title: "Event content capture", summary: "Short-form video and photo coverage for small events, launches and celebrations.", interests: ["Media & content", "Marketing", "Food & drink", "Beauty"], skills: ["Design", "Communication", "Marketing"], capital: 350, hours: 6, customer: "Independent venues, event hosts and small brands", problem: "Events create valuable moments but organisers often lack usable social content afterwards.", offer: "A short event shoot with edited vertical clips and a fast delivery window.", firstSteps: ["Pick one event type and content style.", "Create two sample edits using staged or permissioned footage.", "Ask five organisers what content they need and what budget they have."], validation: ["Which moments must be captured?", "How quickly do organisers need edits?", "Would they book a repeat package?"] },
  { title: "Product photo mini-studio", summary: "Affordable product photography for small online sellers who need clean, consistent product images.", interests: ["Media & content", "Fashion", "Beauty", "Food & drink"], skills: ["Design", "Marketing", "Making things"], capital: 300, hours: 6, customer: "Small ecommerce sellers and makers", problem: "Poor product photos make listings look inconsistent and reduce buyer confidence.", offer: "A fixed number of edited product images with simple background options.", firstSteps: ["Choose one product category.", "Build a small sample portfolio with your own objects.", "Offer a paid pilot to three small sellers."], validation: ["How do sellers create images today?", "How many images do they need per product?", "What turnaround and price would be useful?"] },
  { title: "Rental turnover support", summary: "A reliable changeover service for local short-let hosts and small property operators.", interests: ["Property", "Home & lifestyle"], skills: ["Operations", "Customer service", "Leadership"], capital: 250, hours: 8, customer: "Small landlords and short-let hosts", problem: "Cleaning, restocking and checks between bookings take time and can be inconsistent.", offer: "Scheduled changeover checks, restocking and photo-confirmed completion.", firstSteps: ["Check insurance, safety and local rules.", "Define a precise checklist and service radius.", "Speak to five hosts about their current changeover process."], validation: ["Which tasks are most unreliable?", "What proof of completion do hosts need?", "Would they pay per changeover or monthly?"] },
  { title: "Personal gift concierge", summary: "A curated gift-finding and presentation service for people who want thoughtful gifts without the research.", interests: ["Fashion", "Beauty", "Home & lifestyle"], skills: ["Communication", "Design", "Sales"], capital: 220, hours: 5, customer: "Busy professionals, couples and small teams", problem: "Finding suitable gifts takes time and often feels generic or last-minute.", offer: "A short discovery call followed by curated gift options and optional wrapping or delivery coordination.", firstSteps: ["Choose one gifting occasion or audience.", "Create three example gift concepts at different budgets.", "Ask 10 people how they currently choose gifts."], validation: ["Which occasions create the most stress?", "Would customers pay a curation fee?", "What budget ranges are common?"] },
  { title: "Niche resale curator", summary: "A tightly focused resale shop built around one category, with careful sourcing and clear product descriptions.", interests: ["Fashion", "Cars", "Sport", "Home & lifestyle"], skills: ["Sales", "Marketing", "Operations"], capital: 500, hours: 7, customer: "Enthusiasts who want a trusted source for a specific second-hand category", problem: "Buyers spend time searching through inconsistent listings and uncertain condition descriptions.", offer: "A curated selection with honest condition notes, clear photos and reliable fulfilment.", firstSteps: ["Choose a category you understand.", "Research sold prices, fees, returns and sourcing risks.", "Test a small batch before buying significant stock."], validation: ["What makes buyers trust a reseller?", "Which items sell consistently?", "Can the margin cover fees, returns and time?"] },
  { title: "Niche digital templates", summary: "Ready-to-use templates that help one audience organise a recurring task or workflow.", interests: ["Technology", "Media & content", "Fitness", "Property", "Home & lifestyle"], skills: ["Design", "Operations", "Marketing"], capital: 80, hours: 4, customer: "A specific group that repeats the same planning or admin task", problem: "People rebuild the same documents and systems from scratch or use tools that do not fit their needs.", offer: "A focused template pack with a short setup guide and examples.", firstSteps: ["Choose one audience and repeated task.", "Interview five people about their current workaround.", "Create one sample template and test whether they would pay."], validation: ["How often does the task happen?", "What tools do people already use?", "What would make a template worth paying for?"] },
  { title: "Small business admin partner", summary: "A simple remote admin service that helps sole traders keep routine customer and booking tasks organised.", interests: ["Technology", "Property", "Beauty", "Home & lifestyle"], skills: ["Operations", "Communication", "Customer service"], capital: 100, hours: 5, customer: "Sole traders and small appointment-based businesses", problem: "Messages, bookings and follow-ups interrupt the work that earns revenue.", offer: "A weekly block of inbox triage, booking updates and customer follow-ups.", firstSteps: ["Define tasks you can competently and securely handle.", "Set clear privacy and data-handling practices.", "Interview five sole traders about admin bottlenecks."], validation: ["Which tasks consume the most time?", "Would owners delegate them?", "What access and confidentiality safeguards are required?"] },
  { title: "Mobile vehicle care", summary: "A convenient, appointment-based vehicle cleaning service with clear packages and repeat maintenance options.", interests: ["Cars", "Home & lifestyle"], skills: ["Customer service", "Operations", "Sales"], capital: 650, hours: 8, customer: "Local drivers and small businesses with vehicles to maintain", problem: "Finding time to take a vehicle for cleaning is inconvenient.", offer: "Booked mobile interior and exterior cleaning packages, subject to local rules and water access.", firstSteps: ["Research equipment, insurance, water use and local permissions.", "Choose a small service area and package scope.", "Test demand with 10 local drivers before buying full equipment."], validation: ["Which package would customers book?", "What travel radius is viable?", "Would customers pay extra for recurring visits?"] },
  { title: "Community sports sessions", summary: "Small-group beginner sessions for a local sport or activity, built around a specific age or ability group.", interests: ["Sport", "Fitness"], skills: ["Leadership", "Communication", "Customer service"], capital: 250, hours: 5, customer: "Beginners, parents or adults returning to sport", problem: "People want to get active but find formal clubs intimidating or difficult to fit around work.", offer: "Short, welcoming group sessions with a clear level and progression.", firstSteps: ["Confirm qualifications, safeguarding, insurance and venue requirements.", "Choose one group and session format.", "Ask local participants what would make them attend regularly."], validation: ["What stops people joining existing sessions?", "Which times work best?", "What qualifications or trust signals do participants expect?"] },
  { title: "Beauty booking support", summary: "A client-experience and booking support service for independent beauty professionals.", interests: ["Beauty", "Marketing", "Technology"], skills: ["Customer service", "Communication", "Operations"], capital: 120, hours: 5, customer: "Independent beauty professionals with busy appointment books", problem: "Enquiries, reminders and rebooking can become difficult to manage alongside client work.", offer: "A weekly admin package covering enquiry sorting, appointment reminders and rebooking prompts.", firstSteps: ["Define exactly which admin tasks you can handle.", "Set strict client-data and privacy procedures.", "Speak to five independent professionals about booking friction."], validation: ["Where do bookings get lost?", "What tools do professionals already use?", "Would they pay a fixed monthly fee for support?"] }
];

export async function generateOpportunities() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims?.sub;
  if (!userId) redirect("/login");

  const { data: profile } = await supabase.from("profiles")
    .select("interests,skills,startup_capital_gbp,hours_per_week,risk_tolerance,ambition,onboarding_completed_at")
    .eq("id", userId).maybeSingle();
  if (!profile?.onboarding_completed_at) redirect("/onboarding");

  const interests = (profile?.interests ?? []) as string[];
  const skills = (profile?.skills ?? []) as string[];
  const capital = profile?.startup_capital_gbp ?? 0;
  const hours = profile?.hours_per_week ?? 0;
  const risk = profile?.risk_tolerance ?? "medium";
  const ambition = profile?.ambition ?? "side_hustle";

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
    const riskScore = risk === "low" ? (idea.capital <= 250 ? 2 : 0) : risk === "high" ? (idea.capital >= 500 ? 2 : 0) : (idea.capital > 100 && idea.capital <= 500 ? 1 : 0);
    const scalesWell = /digital|online|micro agency|curator/i.test(idea.title);
    const ambitionScore = ambition === "side_hustle" ? (idea.hours <= 6 ? 2 : 0) : ambition === "full_time" || ambition === "replace_income" ? (idea.hours >= 6 ? 2 : 0) : ambition === "scalable" || ambition === "exit" ? (scalesWell ? 3 : 0) : 0;
    const matchedInterests=idea.interests.filter((x)=>interests.includes(x)).slice(0,2);
    const matchedSkills=idea.skills.filter((x)=>skills.includes(x)).slice(0,2);
    const fitParts=[...matchedInterests.map((x)=>"your interest in "+x.toLowerCase()),...matchedSkills.map((x)=>"your "+x.toLowerCase()+" skills")];
    if(risk==="low"&&idea.capital<=250)fitParts.push("a lower-cost starting point");
    if(ambition==="side_hustle"&&idea.hours<=6)fitParts.push("a part-time test");
    const fitSummary=fitParts.length?("A match for "+fitParts.slice(0,3).join(" and ")+"."):"A starting point matched to your time and budget.";
    return { idea, score: interestScore + skillScore + resourceScore + riskScore + ambitionScore, fitSummary, tieBreak: Math.random() };
  }).sort((a, b) => b.score - a.score || a.tieBreak - b.tieBreak).slice(0, 3);

  const batchId = crypto.randomUUID();
  const rows = ranked.map(({ idea, score, fitSummary }) => ({
    user_id: userId,
    batch_id: batchId,
    title: idea.title,
    summary: idea.summary,
    saved: false,
    selected: false,
    details: {
      matching_score: score,
      fit_summary: fitSummary,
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
