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
    tagline: "Everything, plus a real person on your side.",
    pricePence: 3999,
    maxStage: 6,
    grants: ["launch", "pro"],
    features: [
      "Everything in Launch",
      "A real person checks your launch",
      "Personal feedback on your page",
      "1 call before you launch",
    ],
  },
  {
    id: "launch",
    name: "Launch",
    tagline: "All 6 levels. Idea to launch.",
    pricePence: 1499,
    maxStage: 6,
    grants: ["launch"],
    highlight: "MOST POPULAR",
    features: [
      "All 6 levels",
      "Instant XP as you go",
      "Money tools",
      "Your own business page",
      "XP and rewards",
    ],
  },
  {
    id: "starter",
    name: "Starter",
    tagline: "Try the first 3 levels.",
    pricePence: 499,
    maxStage: 3,
    grants: ["starter"],
    features: [
      "Levels 1–3",
      "Build your offer",
      "Upgrade any time",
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
