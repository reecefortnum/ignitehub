import { PLANS } from "./pricing";

/**
 * Illustrative "make it back" maths for each idea in the catalogue.
 * `keep` is a rough example of what a beginner might keep from one sale after
 * direct costs (not revenue, not a forecast). Every figure shown to users is
 * labelled as an example; nothing here promises earnings.
 */
export type IdeaEconomics = { keep: number; unit: string; emoji: string };

export const IDEA_ECONOMICS: Record<string, IdeaEconomics> = {
  "Local content studio": { keep: 120, unit: "client package", emoji: "🎬" },
  "Niche digital toolkit": { keep: 10, unit: "download", emoji: "📲" },
  "Workplace essentials service": { keep: 5, unit: "order", emoji: "📦" },
  "Mobile specialist service": { keep: 30, unit: "appointment", emoji: "🧰" },
  "Curated online store": { keep: 8, unit: "order", emoji: "🛍️" },
  "Skills-to-service micro agency": { keep: 100, unit: "project", emoji: "💼" },
  "Pet care on demand": { keep: 12, unit: "dog walk", emoji: "🐕" },
  "Home reset service": { keep: 60, unit: "session", emoji: "🏠" },
  "Event content capture": { keep: 120, unit: "event", emoji: "📸" },
  "Product photo mini-studio": { keep: 50, unit: "shoot", emoji: "📷" },
  "Rental turnover support": { keep: 35, unit: "changeover", emoji: "🧹" },
  "Personal gift concierge": { keep: 20, unit: "gift order", emoji: "🎁" },
  "Niche resale curator": { keep: 12, unit: "item sold", emoji: "👟" },
  "Niche digital templates": { keep: 7, unit: "download", emoji: "🗂️" },
  "Small business admin partner": { keep: 80, unit: "client a month", emoji: "📅" },
  "Mobile vehicle care": { keep: 25, unit: "car valet", emoji: "🚗" },
  "Community sports sessions": { keep: 40, unit: "session", emoji: "⚽" },
  "Beauty booking support": { keep: 80, unit: "client a month", emoji: "💅" },
};

const LAUNCH_POUNDS = (PLANS.find((p) => p.id === "launch")?.pricePence ?? 1499) / 100;

export type MakeItBack = {
  keep: number; unit: string; emoji: string;
  salesToPayBackPlan: number;   // sales to cover the Launch plan
  salesToProfit: number;        // sales to cover Launch + startup spend
  tenSales: number;             // what 10 sales would keep you
  planPounds: number; startup: number;
};

export function makeItBack(title: string, startupPounds = 0): MakeItBack | null {
  const e = IDEA_ECONOMICS[title];
  if (!e) return null;
  return {
    ...e,
    salesToPayBackPlan: Math.max(1, Math.ceil(LAUNCH_POUNDS / e.keep)),
    salesToProfit: Math.max(1, Math.ceil((LAUNCH_POUNDS + startupPounds) / e.keep)),
    tenSales: e.keep * 10,
    planPounds: LAUNCH_POUNDS,
    startup: startupPounds,
  };
}

export const gbp = (n: number) => "£" + (Number.isInteger(n) ? n.toLocaleString("en-GB") : n.toFixed(2));
