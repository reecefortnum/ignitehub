import type { SupabaseClient } from "@supabase/supabase-js";
import { PLANS, PLAN_RANK, type PlanId } from "./pricing";

export type Access = {
  /** Highest plan the user has paid for, or null for free Discover only. */
  plan: PlanId | null;
  /** Highest journey stage whose paid missions are unlocked (0 = none). */
  maxStage: number;
  /** Amount already paid toward the highest plan, used for upgrade credit. */
  paidPence: number;
};

const PAID_PRODUCTS: PlanId[] = ["starter", "launch", "pro"];

export async function getAccess(supabase: SupabaseClient, userId: string): Promise<Access> {
  const { data } = await supabase
    .from("purchases")
    .select("product")
    .eq("user_id", userId)
    .eq("status", "paid")
    .in("product", PAID_PRODUCTS);

  let plan: PlanId | null = null;
  for (const row of data ?? []) {
    const product = row.product as PlanId;
    if (!plan || PLAN_RANK[product] > PLAN_RANK[plan]) plan = product;
  }
  const details = PLANS.find(p => p.id === plan);
  return { plan, maxStage: details?.maxStage ?? 0, paidPence: details?.pricePence ?? 0 };
}

export function canOpenMission(access: Access, mission: { requires_purchase: boolean; stage: number }): boolean {
  return !mission.requires_purchase || mission.stage <= access.maxStage;
}
