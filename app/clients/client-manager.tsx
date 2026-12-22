"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

type Client = {
  id: string;
  legal_name: string;
  tax_number: string | null;
  contact_email: string | null;
  status: "active" | "passive";
  created_at: string;
};

export default function ClientManager({ role }: { role: string }) {
  const [clients, setClients] = useState<Client[]>([]);
  const [legalName, setLegalName] = useState("");
  const [taxNumber, setTaxNumber] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [status, setStatus] = useState<"active" | "passive">("active");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const canEdit = ["owner", "admin", "accountant"].includes(role);

  const load = useCallback(async () => {
    const response = await fetch("/api/clients", { cache: "no-store" });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Mükellefler yüklenemedi.");
    setClients(result.clients);
  }, []);

  useEffect(() => { load().catch((error) => setMessage(error.message)); }, [load]);

  function resetForm() {
    setLegalName(""); setTaxNumber(""); setContactEmail("");
    setEditingId(null); setStatus("active");
  }

  function edit(client: Client) {
    setEditingId(client.id);
    setLegalName(client.legal_name);
    setTaxNumber(client.tax_number ?? "");
    setContactEmail(client.contact_email ?? "");
    setStatus(client.status);
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/clients", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: editingId, legalName, taxNumber, contactEmail, status }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "İşlem tamamlanamadı.");
      await load();
      resetForm();
      setMessage(editingId ? "Mükellef kaydı güncellendi." : "Mükellef kaydı oluşturuldu.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Beklenmeyen hata oluştu.");
    } finally { setBusy(false); }
  }

  return (
    <main className="shell">
      <header className="topbar">
        <div className="brand"><div className="brand-mark">D</div><div><strong>DMMO</strong><small>Dijital Mali Müşavir Ofisi</small></div></div>
        <Link className="text-button" href="/">Ana panele dön</Link>
      </header>
      <section className="welcome">
        <div><span className="eyebrow">MÜŞTERİ PORTFÖYÜ</span><h1>Mükellef Yönetimi</h1><p>Mükellef kartlarını kurumunuza özel ve güvenli biçimde yönetin.</p></div>
      </section>
      {canEdit && <section className="client-form-card">
        <h2>{editingId ? "Mükellef kaydını düzenle" : "Yeni mükellef ekle"}</h2>
        <form onSubmit={save} className="client-form">
          <label>Unvan / Ad Soyad<input required maxLength={200} value={legalName} onChange={(e) => setLegalName(e.target.value)} placeholder="Mükellef unvanı veya adı" /></label>
          <label>VKN / TCKN<input inputMode="numeric" maxLength={11} value={taxNumber} onChange={(e) => setTaxNumber(e.target.value.replace(/\D/g, "").slice(0, 11))} placeholder="10 veya 11 haneli numara" /></label>
          <label>İletişim e-postası<input type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} placeholder="ornek@firma.com" /></label>
          {editingId && <label>Kayıt durumu<select value={status} onChange={(e) => setStatus(e.target.value as "active" | "passive")}><option value="active">Aktif</option><option value="passive">Pasif</option></select></label>}
          <div className="client-form-actions"><button type="submit" disabled={busy}>{busy ? "Kaydediliyor…" : editingId ? "Değişiklikleri kaydet" : "Mükellefi kaydet"}</button>{editingId && <button type="button" className="secondary-button" onClick={resetForm}>Vazgeç</button>}</div>
        </form>
      </section>}
      {message && <p className="client-message" role="status">{message}</p>}
      <section className="client-list-card">
        <div className="client-list-heading"><div><span className="eyebrow">KAYITLAR</span><h2>Mükellef listesi</h2></div><strong>{clients.length} kayıt</strong></div>
        {clients.length === 0 ? <p className="empty-state">Henüz mükellef kaydı bulunmuyor.</p> : <div className="client-table-wrap"><table className="client-table"><thead><tr><th>Unvan / Ad Soyad</th><th>VKN / TCKN</th><th>E-posta</th><th>Durum</th>{canEdit && <th>İşlem</th>}</tr></thead><tbody>{clients.map((client) => <tr key={client.id}><td data-label="Unvan / Ad Soyad">{client.legal_name}</td><td data-label="VKN / TCKN">{client.tax_number || "—"}</td><td data-label="E-posta">{client.contact_email || "—"}</td><td data-label="Durum"><span className={client.status === "active" ? "status-active" : "status-passive"}>{client.status === "active" ? "Aktif" : "Pasif"}</span></td>{canEdit && <td data-label="İşlem"><button className="table-action" onClick={() => edit(client)}>Düzenle</button></td>}</tr>)}</tbody></table></div>}
      </section>
      <footer><span>DMMO · Mükellef kayıtları</span><span>Ön izleme sürümü</span></footer>
    </main>
  );
}
