import { IDEA_ECONOMICS } from "./economics";

/**
 * Tap-to-answer options for every mission question, so nobody has to type.
 * Options are built from the founder's chosen idea (customer, problem, offer,
 * costs) so they feel personal without needing an AI call.
 */
export type MissionCtx = {
  title: string; customer: string; problem: string; offer: string;
  capital: number; hours: number; keep: number; unit: string;
  businessName: string; publicUrl: string | null;
};

const lc = (s: string) => (s ? s.charAt(0).toLowerCase() + s.slice(1) : s);
const trim = (s: string) => s.replace(/\.$/, "");

export function buildMissionCtx(input: {
  businessName?: string | null;
  concept?: { title?: string; details?: Record<string, unknown> } | null;
  publicUrl?: string | null;
}): MissionCtx {
  const d = (input.concept?.details ?? {}) as Record<string, unknown>;
  const title = input.concept?.title || input.businessName || "your business";
  const e = IDEA_ECONOMICS[title] ?? { keep: 20, unit: "sale" };
  return {
    title,
    customer: trim(String(d.customer ?? "People nearby who need this")),
    problem: trim(String(d.problem ?? "They don't have a simple, reliable option")),
    offer: trim(String(d.offer ?? "A simple, clear first offer")),
    capital: Number(d.indicative_startup_capital_gbp ?? 100) || 100,
    hours: Number(d.indicative_hours_per_week ?? 5) || 5,
    keep: e.keep, unit: e.unit,
    businessName: input.businessName || title,
    publicUrl: input.publicUrl ?? null,
  };
}

type Builder = (c: MissionCtx) => string[];

const B: Record<string, Builder> = {
  // Stage 1
  skills: () => ["Talking to people and selling", "Making things look good online", "Organising and getting stuff done", "Being reliable and hard-working", "Making or fixing things"],
  time: () => ["2–3 hours a week", "4–6 hours a week", "7–10 hours a week", "10–20 hours a week", "20+ hours a week"],
  budget: () => ["Under £50", "£50–£150", "£150–£300", "£300–£600", "£600+"],
  industries: () => ["Local services", "Online and digital", "Fashion and beauty", "Food and drink", "Fitness and sport", "Pets and home"],
  idea_one: c => [`${c.title}: ${lc(c.offer)}`, `${c.title} for ${lc(c.customer)}`],
  idea_two: c => [`A cheaper, simpler version of ${lc(c.title)}`, `${c.title} done online instead of in person`, `A premium version of ${lc(c.title)}`],
  idea_three: c => [`Teaching others how to do ${lc(c.title)}`, `Selling the tools or kits behind ${lc(c.title)}`, `${c.title} for local businesses`],
  best_fit: c => [`${c.title}, because it's cheap to start (about £${c.capital})`, `${c.title}, because I can reach the customers easily`, `${c.title}, because it fits my time (${c.hours} hrs a week)`],
  chosen_idea: c => [c.title, `${c.title} for ${lc(c.customer)}`],
  reason: c => [`Low cost to start: about £${c.capital}`, "I can reach these customers myself", "It fits my skills and my week", "I'd genuinely enjoy doing it"],
  assumption: c => [`That ${lc(c.customer)} will actually pay for this`, `That ${lc(c.problem)}`, "That I can find customers without paid ads", `That around £${c.keep} per ${c.unit} is a price people accept`],
  strongest_point: c => [`Cheap to start (about £${c.capital})`, `A clear problem: ${lc(c.problem)}`, "I can test it in a week", `Each ${c.unit} could keep me about £${c.keep}`],
  unknowns: () => ["Whether enough people want it", "What people will really pay", "How I'll find my first customers", "Any rules, licences or insurance I need"],
  next_step: () => ["Talk to 5 possible customers this week", "Post about it and see who replies", "Ask friends and family who they know", "Check what similar businesses charge"],
  // Stage 2
  segment: c => [c.customer, `${c.customer} near me`, `${c.customer} who are short on time`, `${c.customer} on a budget`],
  context: c => [c.problem, `When they're busy and ${lc(c.problem)}`, "When something goes wrong and they need help fast", "When they want it done properly but can't do it themselves"],
  current_solution: () => ["They do it themselves", "They ask friends or family", "They use a bigger, pricier company", "They just put up with the problem"],
  access: () => ["Instagram and TikTok", "Local Facebook groups", "Friends, family and their contacts", "Knocking on doors or visiting in person", "My school, college or workplace"],
  customer_problem: c => [`${c.customer}: ${lc(c.problem)}`, `${c.customer} with no time to sort it`, `${c.customer} who want it done properly`],
  outcome: () => ["It saves them time", "It saves them hassle and stress", "It gets done properly, first time", "It costs less than the alternatives"],
  difference: () => ["Faster: I reply the same day", "Cheaper than the big companies", "More personal: you deal with me directly", "Easier: book in one message"],
  proposition: c => [`I help ${lc(c.customer)} with ${lc(c.title)}, so they don't have to worry about it.`, `${c.offer}, without the hassle.`, `${c.title} that's quick, friendly and fairly priced.`],
  payer: c => [c.customer, "Individual customers", "Small local businesses", "Parents or family members"],
  revenue: c => [`Per ${c.unit}`, "One-off payment", "Monthly plan", "Bundle or package deal", "Deposit up front, rest after"],
  delivery: c => [c.offer, `I deliver each ${c.unit} myself`, "Book, I turn up or send it, they pay", "Order online, delivered within a few days"],
  costs: () => ["Mostly my time", "Materials or stock", "Travel and fuel", "Apps, software or fees", "Insurance"],
  // Stage 3
  offer_name: c => [`The ${c.title} Starter`, `${c.businessName} Basic`, `The Easy ${c.unit.replace(/^./, m => m.toUpperCase())}`, `${c.businessName} Plus`],
  included: c => [c.offer, `One ${c.unit}, done properly`, `A ${c.unit} plus a quick follow-up`, `A bundle of 3 ${c.unit}s`],
  excluded: () => ["Anything outside my local area", "Rush or same-day jobs", "Extra changes after it's done", "Big or specialist jobs"],
  "create-offer.next_step": c => [`Message me to book your first ${c.unit}`, "Fill in the enquiry form on my page", "DM me on Instagram", "Call or text me"],
  test_price: c => {
    const k = c.keep;
    const set = [Math.max(5, Math.round(k * 0.8)), Math.round(k * 1.1), Math.round(k * 1.4), Math.round(k * 1.8)];
    return [...new Set(set)].map(n => `£${n}`);
  },
  price_logic: () => ["Cheaper than the big companies", "Covers my costs with profit left", "About what others charge locally", "A fair price for my time"],
  validation: () => ["Ask 5 people if they'd pay it today", "Take 3 paid bookings", "Offer it and see who says yes", "Compare with 3 local prices"],
  essential: c => [`Under £${Math.round(c.capital / 2)}`, `About £${c.capital}`, `About £${Math.round(c.capital * 1.5)}`, `More than £${c.capital * 2}`],
  recurring: () => ["£0", "Under £25 a month", "£25–£50 a month", "£50–£100 a month"],
  per_sale: c => [`Under £${Math.max(1, Math.round(c.keep * 0.1))}`, `About £${Math.max(2, Math.round(c.keep * 0.25))}`, `About £${Math.max(3, Math.round(c.keep * 0.5))}`, "Just my time"],
  optional: () => ["A logo and branding", "A proper website", "Paid ads", "Business cards and printing", "Fancy equipment"],
  name: c => [c.businessName, `${c.businessName} Co.`, `${c.title.split(" ")[0]} Crew`, `${c.title.split(" ")[0]} & Co`],
  description: c => [`${c.offer}.`, `${c.title} for ${lc(c.customer)}.`],
  voice: () => ["Friendly, reliable, local", "Bold, fast, confident", "Premium, calm, professional", "Fun, young, creative"],
  intro: c => [`Hey! I'm the person behind ${c.businessName}. ${c.offer}. Message me to book.`, `Need help? ${c.businessName} offers ${lc(c.offer)}. Quick, friendly and fairly priced.`],
  // Stage 4
  competitor_one: () => ["A big national company", "A local business doing the same", "An app or website people use"],
  competitor_two: () => ["Doing it themselves", "Asking friends or family", "A freelancer on Facebook or Gumtree"],
  competitor_three: () => ["Not bothering at all", "A cheaper, lower-quality option", "A pricier, premium option"],
  gap: () => ["Nobody replies quickly", "Too expensive for most people", "Nothing local and personal", "Too complicated to book"],
  conversation_one: () => ["Has the problem often and would pay", "Has it sometimes, maybe would pay", "Doesn't really have this problem", "Already happy with what they use"],
  conversation_two: () => ["Has the problem often and would pay", "Has it sometimes, maybe would pay", "Doesn't really have this problem", "Already happy with what they use"],
  conversation_three: () => ["Has the problem often and would pay", "Has it sometimes, maybe would pay", "Doesn't really have this problem", "Already happy with what they use"],
  patterns: () => ["Most people want it: keep going", "Some want it, the price needs work", "People want something slightly different", "Not many want it: rethink"],
  before: c => [c.offer, `One ${c.unit} at my first price`],
  evidence: () => ["People said it's too expensive", "People wanted it faster", "People wanted more included", "People loved it as it was"],
  after: c => [`Same offer, cheaper starter price`, `Faster: booked within 24 hours`, `Added a bundle of 3 ${c.unit}s`, "Kept it the same, it works"],
  test: () => ["Offer the new version to 5 people", "Post it and count replies", "Get 3 bookings this week"],
  // Stage 5
  audience: c => [c.customer, `${c.customer} near me`, "Friends of friends", "Local businesses"],
  channel: () => ["TikTok", "Instagram", "Local Facebook groups", "Messaging people directly", "Flyers and word of mouth"],
  message: c => [`Struggling because ${lc(c.problem)}? I can help. Message me.`, `New: ${lc(c.offer)}. First booking discounted!`, `Hi! I've started ${c.businessName}. Know anyone who needs this?`],
  action: () => ["Get 5 messages this week", "Get 3 bookings this week", "Get 20 people to visit my page", "Get 1 paying customer"],
  structure: () => ["Sole trader (register with HMRC once earning)", "Just testing for now, not trading yet", "Limited company", "Not sure yet: need to check"],
  licences: () => ["Public liability insurance", "No licence needed (checked)", "A licence or qualification may be needed", "Not sure yet: need to check"],
  tax: () => ["Keep every receipt and sale in a spreadsheet", "Register as self-employed when I pass £1,000", "Ask HMRC or an adviser", "Not sure yet: need to check"],
  customer_data: () => ["I only keep names and contact details", "Simple refund policy on my page", "Privacy note on my enquiry form", "Not sure yet: need to check"],
  offer_page: c => c.publicUrl ? [c.publicUrl, "My IGNITEHUB business page (not published yet)"] : ["My IGNITEHUB business page (not published yet)", "Instagram profile", "Facebook page"],
  enquiry_route: () => ["Enquiry form on my IGNITEHUB page", "Instagram DMs", "Text or WhatsApp", "Email"],
  fulfilment: () => ["I reply within 24 hours and book them in", "I reply the same day", "I confirm by message, then deliver"],
  checks: () => ["All checked, ready to go", "Insurance still to sort", "Registration still to sort", "A few things still to check"],
  // Stage 6
  public_url: c => c.publicUrl ? [c.publicUrl] : ["Publish my business page first"],
  route_test: () => ["I sent myself a test enquiry and it arrived", "A friend sent a test enquiry and it arrived", "I tested booking start to finish"],
  response_process: () => ["I reply within 24 hours", "I reply the same day", "I reply within 1 hour"],
  launched_at: () => [`Launched today. Next: get my first 3 customers`, "Launched today. Next: post every day for a week", "Launched today. Next: ask for reviews"],
};

export function missionOptions(missionId: string, fieldName: string, ctx: MissionCtx): string[] {
  const b = B[missionId + "." + fieldName] ?? B[fieldName];
  const opts = b ? b(ctx) : [];
  return [...new Set(opts.filter(Boolean))].slice(0, 6);
}
