import { NextResponse } from "next/server";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/utils/supabase/server";

const allowedRoles = ["admin", "accountant", "staff", "viewer"] as const;
type StaffRole = (typeof allowedRoles)[number];

async function authorizeTenant(tenantId: string) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return { response: NextResponse.json({ error: "Oturum gerekli." }, { status: 401 }) };
  }

  const { data: membership, error } = await supabase
    .from("tenant_memberships")
    .select("role")
    .eq("tenant_id", tenantId)
    .eq("user_id", user.id)
    .eq("status", "active")
    .maybeSingle();

  if (error || !membership || !["owner", "admin"].includes(membership.role)) {
    return { response: NextResponse.json({ error: "Bu işlem için yetkiniz yok." }, { status: 403 }) };
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secret) {
    return { response: NextResponse.json({ error: "Sunucu yönetim anahtarı yapılandırılmamış." }, { status: 503 }) };
  }

  const admin = createSupabaseClient(url, secret, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  return { admin, user };
}

export async function GET(request: Request) {
  const tenantId = new URL(request.url).searchParams.get("tenantId");
  if (!tenantId) return NextResponse.json({ error: "tenantId gerekli." }, { status: 400 });

  const auth = await authorizeTenant(tenantId);
  if ("response" in auth) return auth.response;

  const { data: memberships, error } = await auth.admin
    .from("tenant_memberships")
    .select("id, user_id, role, status, created_at")
    .eq("tenant_id", tenantId)
    .order("created_at", { ascending: true });

  if (error) return NextResponse.json({ error: "Ekip listesi alınamadı." }, { status: 500 });

  const { data: usersData, error: usersError } = await auth.admin.auth.admin.listUsers({ perPage: 1000 });
  if (usersError) return NextResponse.json({ error: "Kullanıcı bilgileri alınamadı." }, { status: 500 });

  const users = new Map(usersData.users.map((user) => [user.id, user.email ?? "E-posta yok"]));
  return NextResponse.json({
    members: (memberships ?? []).map((member) => ({
      ...member,
      email: users.get(member.user_id) ?? "Davet bekliyor",
    })),
  });
}

export async function POST(request: Request) {
  let body: { tenantId?: string; email?: string; role?: StaffRole };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Geçersiz istek gövdesi." }, { status: 400 });
  }

  const tenantId = body.tenantId?.trim();
  const email = body.email?.trim().toLowerCase();
  const role = body.role;

  if (!tenantId || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Geçerli kurum ve e-posta bilgisi gerekli." }, { status: 400 });
  }
  if (!role || !allowedRoles.includes(role)) {
    return NextResponse.json({ error: "Geçersiz personel rolü." }, { status: 400 });
  }

  const auth = await authorizeTenant(tenantId);
  if ("response" in auth) return auth.response;

  const { data: invited, error: inviteError } = await auth.admin.auth.admin.inviteUserByEmail(email);
  if (inviteError || !invited.user) {
    return NextResponse.json({ error: inviteError?.message ?? "Davet oluşturulamadı." }, { status: 400 });
  }

  const { error: membershipError } = await auth.admin
    .from("tenant_memberships")
    .upsert({
      tenant_id: tenantId,
      user_id: invited.user.id,
      role,
      status: "active",
    }, { onConflict: "tenant_id,user_id" });

  if (membershipError) {
    return NextResponse.json({ error: "Davet gönderildi ancak kurum üyeliği kaydedilemedi. Yönetici kontrolü gerekiyor." }, { status: 500 });
  }

  return NextResponse.json({ success: true, message: "Davet e-postası gönderildi." });
}
