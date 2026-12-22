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

const writableRoles = ["owner", "admin", "accountant", "staff"];
const validStatuses = ["pending", "in_progress", "completed", "overdue"];

export async function GET() {
  const context = await getContext();
  if ("error" in context) return context.error;

  const { data: obligations, error } = await context.supabase
    .from("obligations")
    .select("id, client_id, title, obligation_type, period, due_date, status, created_at")
    .eq("tenant_id", context.tenantId)
    .order("due_date", { ascending: true });

  if (error) return NextResponse.json({ error: "Yükümlülük listesi alınamadı." }, { status: 500 });

  const clientIds = [...new Set((obligations ?? []).map((item) => item.client_id).filter(Boolean))];
  let clientNames = new Map<string, string>();
  if (clientIds.length) {
    const { data: clients, error: clientError } = await context.supabase
      .from("clients")
      .select("id, legal_name")
      .eq("tenant_id", context.tenantId)
      .in("id", clientIds);
    if (clientError) return NextResponse.json({ error: "Mükellef bilgileri alınamadı." }, { status: 500 });
    clientNames = new Map((clients ?? []).map((client) => [client.id, client.legal_name]));
  }

  return NextResponse.json({
    obligations: (obligations ?? []).map((item) => ({
      ...item,
      client_name: item.client_id ? clientNames.get(item.client_id) ?? "Mükellef kaydı bulunamadı" : "Genel görev",
    })),
  });
}

export async function POST(request: Request) {
  const context = await getContext();
  if ("error" in context) return context.error;
  if (!writableRoles.includes(context.role)) {
    return NextResponse.json({ error: "Yükümlülük ekleme yetkiniz yok." }, { status: 403 });
  }

  let body: { title?: string; obligationType?: string; period?: string; dueDate?: string; clientId?: string | null };
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Geçersiz istek." }, { status: 400 }); }

  const title = body.title?.trim();
  const obligationType = body.obligationType?.trim();
  const period = body.period?.trim() || null;
  const dueDate = body.dueDate?.trim();
  const clientId = body.clientId?.trim() || null;

  if (!title || title.length > 160) return NextResponse.json({ error: "Başlık zorunludur (en fazla 160 karakter)." }, { status: 400 });
  if (!obligationType || obligationType.length > 80) return NextResponse.json({ error: "Yükümlülük türü zorunludur." }, { status: 400 });
  if (!dueDate || !/^\d{4}-\d{2}-\d{2}$/.test(dueDate) || Number.isNaN(Date.parse(dueDate))) {
    return NextResponse.json({ error: "Geçerli bir son tarih girin." }, { status: 400 });
  }
  if (period && period.length > 40) return NextResponse.json({ error: "Dönem bilgisi çok uzun." }, { status: 400 });
  if (clientId) {
    const { data: client, error } = await context.supabase.from("clients")
      .select("id").eq("id", clientId).eq("tenant_id", context.tenantId).maybeSingle();
    if (error || !client) return NextResponse.json({ error: "Seçilen mükellef bulunamadı." }, { status: 400 });
  }

  const { data, error } = await context.supabase.from("obligations").insert({
    tenant_id: context.tenantId,
    client_id: clientId,
    title,
    obligation_type: obligationType,
    period,
    due_date: dueDate,
    status: "pending",
  }).select("id, client_id, title, obligation_type, period, due_date, status, created_at").single();

  if (error) return NextResponse.json({ error: "Yükümlülük kaydedilemedi." }, { status: 500 });
  return NextResponse.json({ obligation: data }, { status: 201 });
}

export async function PATCH(request: Request) {
  const context = await getContext();
  if ("error" in context) return context.error;
  if (!writableRoles.includes(context.role)) {
    return NextResponse.json({ error: "Yükümlülük güncelleme yetkiniz yok." }, { status: 403 });
  }

  let body: { id?: string; status?: string };
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Geçersiz istek." }, { status: 400 }); }

  if (!body.id || !validStatuses.includes(body.status ?? "")) {
    return NextResponse.json({ error: "Kayıt ve geçerli durum bilgisi gerekli." }, { status: 400 });
  }

  const { data, error } = await context.supabase.from("obligations")
    .update({ status: body.status })
    .eq("id", body.id)
    .eq("tenant_id", context.tenantId)
    .select("id, status")
    .maybeSingle();

  if (error) return NextResponse.json({ error: "Durum güncellenemedi." }, { status: 500 });
  if (!data) return NextResponse.json({ error: "Kayıt bulunamadı veya erişim yetkiniz yok." }, { status: 404 });
  return NextResponse.json({ obligation: data });
}
