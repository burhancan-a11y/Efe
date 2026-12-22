import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import ClientManager from "./client-manager";

export default async function ClientsPage() {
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
      <h1>Mükellef yönetimi</h1>
      <p>Aktif kurum üyeliği bulunamadı.</p>
      <a href="/">Ana panele dön</a>
    </main>;
  }

  return <ClientManager role={membership.role} />;
}
