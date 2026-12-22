import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import ObligationManager from "./obligation-manager";

export default async function CalendarPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: memberships } = await supabase
    .from("tenant_memberships")
    .select("tenant_id, role")
    .eq("user_id", user.id)
    .eq("status", "active")
    .order("created_at", { ascending: true })
    .limit(1);

  const membership = memberships?.[0];
  if (!membership) {
    return <main className="shell" style={{ paddingTop: 48 }}>
      <h1>Beyanname ve SGK Takvimi</h1>
      <p>Aktif kurum üyeliği bulunamadı.</p>
      <a href="/">Ana panele dön</a>
    </main>;
  }

  return <ObligationManager role={membership.role} />;
}
