"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";

type Client = { id: string; legal_name: string; status: "active" | "passive" };
type Obligation = {
  id: string;
  client_id: string | null;
  client_name: string;
  title: string;
  obligation_type: string;
  period: string | null;
  due_date: string;
  status: "pending" | "in_progress" | "completed" | "overdue";
};

const statusLabels: Record<Obligation["status"], string> = {
  pending: "Bekliyor",
  in_progress: "Devam ediyor",
  completed: "Tamamlandı",
  overdue: "Süresi geçti",
};

function todayLocal() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDate(value: string) {
  const [year, month, day] = value.split("-");
  return `${day}.${month}.${year}`;
}

export default function ObligationManager({ role }: { role: string }) {
  const [obligations, setObligations] = useState<Obligation[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [title, setTitle] = useState("");
  const [obligationType, setObligationType] = useState("KDV 1");
  const [period, setPeriod] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [clientId, setClientId] = useState("");
  const [filter, setFilter] = useState("all");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const canEdit = ["owner", "admin", "accountant", "staff"].includes(role);

  const load = useCallback(async () => {
    const [obligationResponse, clientResponse] = await Promise.all([
      fetch("/api/obligations", { cache: "no-store" }),
      fetch("/api/clients", { cache: "no-store" }),
    ]);
    const obligationResult = await obligationResponse.json();
    const clientResult = await clientResponse.json();
    if (!obligationResponse.ok) throw new Error(obligationResult.error || "Takvim yüklenemedi.");
    if (!clientResponse.ok) throw new Error(clientResult.error || "Mükellef listesi yüklenemedi.");
    setObligations(obligationResult.obligations ?? []);
    setClients((clientResult.clients ?? []).filter((client: Client) => client.status === "active"));
  }, []);

  useEffect(() => { load().catch((error) => setMessage(error.message)); }, [load]);

  const visibleItems = useMemo(() => {
    const items = obligations.filter((item) => filter === "all" || item.status === filter);
    return [...items].sort((a, b) => a.due_date.localeCompare(b.due_date));
  }, [obligations, filter]);

  const openCount = obligations.filter((item) => item.status !== "completed").length;
  const completedCount = obligations.filter((item) => item.status === "completed").length;
  const lateCount = obligations.filter((item) => item.status !== "completed" && item.due_date < todayLocal()).length;

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/obligations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, obligationType, period, dueDate, clientId: clientId || null }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Kayıt oluşturulamadı.");
      setTitle("");
      setPeriod("");
      setDueDate("");
      setClientId("");
      await load();
      setMessage("Takvim kaydı oluşturuldu.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Beklenmeyen hata oluştu.");
    } finally {
      setBusy(false);
    }
  }

  async function changeStatus(id: string, status: Obligation["status"]) {
    setMessage("");
    try {
      const response = await fetch("/api/obligations", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Durum güncellenemedi.");
      await load();
      setMessage("Yükümlülük durumu güncellendi.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Beklenmeyen hata oluştu.");
    }
  }

  return (
    <main className="shell">
      <header className="topbar">
        <div className="brand"><div className="brand-mark">D</div><div><strong>DMMO</strong><small>Dijital Mali Müşavir Ofisi</small></div></div>
        <Link className="text-button" href="/">Ana panele dön</Link>
      </header>

      <section className="welcome">
        <div><span className="eyebrow">YASAL SÜREÇ TAKİBİ</span><h1>Beyanname ve SGK Takvimi</h1><p>Mükellef bazında beyan, bildirim ve ödeme yükümlülüklerini kaydedin.</p></div>
      </section>

      <section className="calendar-stats">
        <article><span>Açık kayıt</span><strong>{openCount}</strong></article>
        <article><span>Tamamlanan</span><strong>{completedCount}</strong></article>
        <article><span>Son tarihi geçmiş</span><strong>{lateCount}</strong></article>
      </section>

      {canEdit && <section className="client-form-card">
        <span className="eyebrow">YENİ KAYIT</span>
        <h2>Yükümlülük ekle</h2>
        <form className="client-form obligation-form" onSubmit={save}>
          <label>Görev / beyanname adı<input required maxLength={160} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Örn. KDV 1 beyannamesi" /></label>
          <label>Yükümlülük türü<select value={obligationType} onChange={(event) => setObligationType(event.target.value)}>
            <option>KDV 1</option><option>KDV 2</option><option>Muhtasar ve Prim Hizmet</option><option>Geçici Vergi</option><option>Kurumlar Vergisi</option><option>Gelir Vergisi</option><option>SGK Bildirgesi</option><option>SGK Prim Ödemesi</option><option>Diğer</option>
          </select></label>
          <label>Dönem<input maxLength={40} value={period} onChange={(event) => setPeriod(event.target.value)} placeholder="Örn. 2026 / Kasım" /></label>
          <label>Son tarih<input required type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} /></label>
          <label>Mükellef<select value={clientId} onChange={(event) => setClientId(event.target.value)}><option value="">Genel görev / mükellef seçilmedi</option>{clients.map((client) => <option value={client.id} key={client.id}>{client.legal_name}</option>)}</select></label>
          <div className="client-form-actions"><button type="submit" disabled={busy}>{busy ? "Kaydediliyor…" : "Takvime ekle"}</button></div>
        </form>
      </section>}

      {message && <p className="client-message" role="status">{message}</p>}

      <section className="client-list-card">
        <div className="client-list-heading"><div><span className="eyebrow">YÜKÜMLÜLÜKLER</span><h2>Takvim kayıtları</h2></div><strong>{obligations.length} kayıt</strong></div>
        <div className="calendar-filter">
          <label htmlFor="obligation-filter">Durum filtresi</label>
          <select id="obligation-filter" value={filter} onChange={(event) => setFilter(event.target.value)}>
            <option value="all">Tüm kayıtlar</option><option value="pending">Bekliyor</option><option value="in_progress">Devam ediyor</option><option value="completed">Tamamlandı</option><option value="overdue">Süresi geçti</option>
          </select>
        </div>
        {visibleItems.length === 0 ? <p className="empty-state">{obligations.length ? "Bu filtrede kayıt bulunmuyor." : "Henüz takvim kaydı yok. İlk yükümlülüğü yukarıdaki formdan ekleyebilirsiniz."}</p> : (
          <div className="obligation-list">
            {visibleItems.map((item) => {
              const isLate = item.status !== "completed" && item.due_date < todayLocal();
              return <article className="obligation-row" key={item.id}>
                <div className="obligation-date"><strong>{formatDate(item.due_date)}</strong><small>Son tarih</small></div>
                <div className="obligation-main"><strong>{item.title}</strong><span>{item.client_name} · {item.obligation_type}{item.period ? ` · ${item.period}` : ""}</span></div>
                <div className="obligation-state"><span className={isLate ? "obligation-badge late" : `obligation-badge ${item.status}`}>{isLate ? "Süresi geçti" : statusLabels[item.status]}</span>{canEdit && <select aria-label={`${item.title} durumunu değiştir`} value={item.status} onChange={(event) => changeStatus(item.id, event.target.value as Obligation["status"])}><option value="pending">Bekliyor</option><option value="in_progress">Devam ediyor</option><option value="completed">Tamamlandı</option><option value="overdue">Süresi geçti</option></select>}</div>
              </article>;
            })}
          </div>
        )}
      </section>

      <section className="notice"><div className="notice-icon">i</div><div><strong>Mevzuat ve süre uyarısı</strong><p>Bu sürümde son tarihler kullanıcı tarafından girilir; resmî beyanname veya SGK süreleri otomatik hesaplanmaz. Kayıt oluşturmadan önce ilgili dönem için yürürlükteki resmî süreyi GİB veya SGK duyurularından doğrulayın.</p></div></section>
      <footer><span>DMMO · Beyanname ve SGK Takvimi</span><span>Ön izleme sürümü</span></footer>
    </main>
  );
}
