import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/** Bottom-nav "Business" tab: open the founder's current business, or help them pick one. */
export default async function BusinessTab() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) redirect("/login");
  const { data: business } = await supabase.from("businesses").select("id").eq("user_id", userId).order("updated_at", { ascending: false }).limit(1).maybeSingle();
  redirect(business ? `/workspace/${business.id}` : "/discover");
}
