import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import TeamManager from "./team-manager";

export default async function TeamPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: memberships } = await supabase
    .from("tenant_memberships")
    .select("tenant_id, role")
    .eq("user_id", user.id)
    .eq("status", "active")
    .in("role", ["owner", "admin"])
    .limit(1);

  const membership = memberships?.[0];
  if (!membership) {
    return <main style={{ maxWidth: 720, margin: "48px auto", padding: 24 }}>
      <h1>Ekip yönetimi</h1>
      <p>Bu sayfaya erişmek için kurum sahibi veya yönetici yetkisi gerekir.</p>
      <a href="/">Ana panele dön</a>
    </main>;
  }

  return <TeamManager tenantId={membership.tenant_id} />;
}
