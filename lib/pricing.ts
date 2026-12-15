export type PlanId = "starter" | "launch" | "pro";

export type Plan = {
  id: PlanId;
  name: string;
  tagline: string;
  pricePence: number;
  /** Highest journey stage this plan unlocks (paid missions only). */
  maxStage: number;
  /** Rows written to public.purchases when this plan is paid. */
  grants: PlanId[];
  features: string[];
  highlight?: string;
};

// Order matters: shown top tier first ("Best-Better-Good").
export const PLANS: Plan[] = [
  {
    id: "pro",
    name: "Launch Pro",
    tagline: "The full journey, with a real person checking your work.",
    pricePence: 29900,
    maxStage: 6,
    grants: ["launch", "pro"],
    features: [
      "Everything in Launch",
      "Priority review of your mission work",
      "Detailed written feedback on every mission",
      "One 30-minute launch-readiness call",
    ],
  },
  {
    id: "launch",
    name: "Launch",
    tagline: "All six stages, from first idea to open for business.",
    pricePence: 14999,
    maxStage: 6,
    grants: ["launch"],
    highlight: "MOST POPULAR",
    features: [
      "All six stages and every mission",
      "Your work reviewed before each mission is signed off",
      "Founder toolkit, pricing and break-even tools",
      "Your public business page and enquiry inbox",
      "XP, levels and achievements",
    ],
  },
  {
    id: "starter",
    name: "Starter",
    tagline: "Get from idea to a built offer, then decide.",
    pricePence: 6999,
    maxStage: 3,
    grants: ["starter"],
    features: [
      "Stages 1 to 3: Discover, Define, Build",
      "Shape your customer, problem and offer",
      "Upgrade any time, paying only the difference",
    ],
  },
];

export const PLAN_RANK: Record<PlanId, number> = { starter: 1, launch: 2, pro: 3 };

export function getPlan(id: string | null | undefined): Plan | undefined {
  return PLANS.find(plan => plan.id === id);
}

export function formatPounds(pence: number): string {
  const pounds = pence / 100;
  return "£" + (Number.isInteger(pounds) ? pounds.toFixed(0) : pounds.toFixed(2));
}

/** Klarna Pay in 3 splits evenly; show the rounded instalment, never instead of the total. */
export function payInThree(pence: number): string {
  return formatPounds(Math.ceil(pence / 3));
}
