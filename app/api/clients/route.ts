import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

async function getContext() {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return { error: NextResponse.json({ error: "Oturum gerekli." }, { status: 401 }) };

  const { data: memberships, error } = await supabase
    .from("tenant_memberships")
    .select("tenant_id, role")
    .eq("user_id", user.id)
    .eq("status", "active")
    .in("role", ["owner", "admin", "accountant", "staff", "viewer"])
    .order("created_at", { ascending: true })
    .limit(1);

  const membership = memberships?.[0];
  if (error || !membership) return { error: NextResponse.json({ error: "Aktif kurum üyeliği bulunamadı." }, { status: 403 }) };
  return { supabase, tenantId: membership.tenant_id, role: membership.role };
}

export async function GET() {
  const context = await getContext();
  if ("error" in context) return context.error;

  const { data, error } = await context.supabase
    .from("clients")
    .select("id, legal_name, tax_number, contact_email, status, created_at")
    .eq("tenant_id", context.tenantId)
    .order("legal_name", { ascending: true });

  if (error) return NextResponse.json({ error: "Mükellef listesi alınamadı." }, { status: 500 });
  return NextResponse.json({ clients: data ?? [] });
}

export async function POST(request: Request) {
  const context = await getContext();
  if ("error" in context) return context.error;
  if (!["owner", "admin", "accountant"].includes(context.role)) {
    return NextResponse.json({ error: "Mükellef ekleme yetkiniz yok." }, { status: 403 });
  }

  let body: { legalName?: string; taxNumber?: string; contactEmail?: string };
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Geçersiz istek." }, { status: 400 }); }

  const legalName = body.legalName?.trim();
  const taxNumber = body.taxNumber?.trim() || null;
  const contactEmail = body.contactEmail?.trim().toLowerCase() || null;
  if (!legalName || legalName.length > 200) {
    return NextResponse.json({ error: "Unvan/ad alanı zorunludur (en fazla 200 karakter)." }, { status: 400 });
  }
  if (taxNumber && !/^\d{10,11}$/.test(taxNumber)) {
    return NextResponse.json({ error: "VKN/TCKN 10 veya 11 rakamdan oluşmalıdır." }, { status: 400 });
  }
  if (contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) {
    return NextResponse.json({ error: "E-posta biçimi geçersiz." }, { status: 400 });
  }

  const { data, error } = await context.supabase.from("clients").insert({
    tenant_id: context.tenantId,
    legal_name: legalName,
    tax_number: taxNumber,
    contact_email: contactEmail,
  }).select("id, legal_name, tax_number, contact_email, status, created_at").single();

  if (error) {
    const duplicate = error.code === "23505";
    return NextResponse.json({ error: duplicate ? "Bu VKN/TCKN kurumunuzda kayıtlı." : "Mükellef kaydedilemedi." }, { status: duplicate ? 409 : 500 });
  }
  return NextResponse.json({ client: data }, { status: 201 });
}

export async function PATCH(request: Request) {
  const context = await getContext();
  if ("error" in context) return context.error;
  if (!["owner", "admin", "accountant"].includes(context.role)) {
    return NextResponse.json({ error: "Mükellef düzenleme yetkiniz yok." }, { status: 403 });
  }

  let body: { id?: string; legalName?: string; taxNumber?: string; contactEmail?: string; status?: "active" | "passive" };
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Geçersiz istek." }, { status: 400 }); }

  const id = body.id?.trim();
  const legalName = body.legalName?.trim();
  const taxNumber = body.taxNumber?.trim() || null;
  const contactEmail = body.contactEmail?.trim().toLowerCase() || null;
  const status = body.status;

  if (!id || !legalName || legalName.length > 200) return NextResponse.json({ error: "Kayıt ve unvan/ad bilgisi zorunludur." }, { status: 400 });
  if (taxNumber && !/^\d{10,11}$/.test(taxNumber)) return NextResponse.json({ error: "VKN/TCKN 10 veya 11 rakamdan oluşmalıdır." }, { status: 400 });
  if (contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) return NextResponse.json({ error: "E-posta biçimi geçersiz." }, { status: 400 });
  if (status !== "active" && status !== "passive") return NextResponse.json({ error: "Geçersiz durum." }, { status: 400 });

  const { data, error } = await context.supabase.from("clients")
    .update({ legal_name: legalName, tax_number: taxNumber, contact_email: contactEmail, status, updated_at: new Date().toISOString() })
    .eq("id", id).eq("tenant_id", context.tenantId)
    .select("id, legal_name, tax_number, contact_email, status, created_at").maybeSingle();

  if (error) return NextResponse.json({ error: error.code === "23505" ? "Bu VKN/TCKN kurumunuzda kayıtlı." : "Mükellef güncellenemedi." }, { status: error.code === "23505" ? 409 : 500 });
  if (!data) return NextResponse.json({ error: "Kayıt bulunamadı veya erişim yetkiniz yok." }, { status: 404 });
  return NextResponse.json({ client: data });
}
