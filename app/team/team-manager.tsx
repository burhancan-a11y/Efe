"use client";

import { useCallback, useEffect, useState } from "react";

type Member = {
  id: string;
  user_id: string;
  email: string;
  role: string;
  status: string;
  created_at: string;
};

export default function TeamManager({ tenantId }: { tenantId: string }) {
  const [members, setMembers] = useState<Member[]>([]);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("staff");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const loadMembers = useCallback(async () => {
    const response = await fetch(`/api/team?tenantId=${encodeURIComponent(tenantId)}`);
    const result = await response.json();
    if (!response.ok) throw new Error(result.error ?? "Ekip listesi alınamadı.");
    setMembers(result.members);
  }, [tenantId]);

  useEffect(() => {
    loadMembers().catch((error: unknown) => setMessage(error instanceof Error ? error.message : "Bir hata oluştu."));
  }, [loadMembers]);

  async function invite(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tenantId, email, role }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Davet gönderilemedi.");
      setMessage(result.message);
      setEmail("");
      await loadMembers();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Bir hata oluştu.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main style={{ maxWidth: 900, margin: "0 auto", padding: "28px 18px", color: "#172b3d" }}>
      <a href="/" style={{ color: "#245d86", textDecoration: "none" }}>← Ana panele dön</a>
      <header style={{ margin: "22px 0" }}>
        <div style={{ color: "#245d86", fontSize: 11, fontWeight: 700, letterSpacing: 1.5 }}>KURUM AYARLARI</div>
        <h1 style={{ color: "#102b46", margin: "7px 0" }}>Ekip ve yetkilendirme</h1>
        <p style={{ color: "#6e8090" }}>Personel davet edin ve kurum içindeki rollerini belirleyin.</p>
      </header>
      <form onSubmit={invite} style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) 170px auto", gap: 10, padding: 18, background: "#fff", border: "1px solid #e3eaf0", borderRadius: 14 }}>
        <label style={{ display: "grid", gap: 6, fontSize: 12, fontWeight: 600 }}>Personel e-postası
          <input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="personel@ornek.com" style={fieldStyle} />
        </label>
        <label style={{ display: "grid", gap: 6, fontSize: 12, fontWeight: 600 }}>Rol
          <select value={role} onChange={(event) => setRole(event.target.value)} style={fieldStyle}>
            <option value="accountant">Muhasebe personeli</option>
            <option value="staff">Ofis personeli</option>
            <option value="viewer">Salt okunur</option>
            <option value="admin">Yönetici</option>
          </select>
        </label>
        <button disabled={busy} type="submit" style={{ alignSelf: "end", border: 0, borderRadius: 10, padding: "12px 16px", color: "#fff", background: "#147d70", fontWeight: 700 }}>{busy ? "Gönderiliyor..." : "Davet gönder"}</button>
      </form>
      {message && <p role="status" style={{ padding: 12, background: "#edf5f8", borderRadius: 10 }}>{message}</p>}
      <section style={{ marginTop: 24, background: "#fff", border: "1px solid #e3eaf0", borderRadius: 14, overflow: "hidden" }}>
        <h2 style={{ padding: "16px 18px", margin: 0, color: "#102b46", fontSize: 16 }}>Kurum üyeleri</h2>
        {members.length === 0 ? <p style={{ padding: 18, color: "#6e8090" }}>Henüz listelenecek üye bulunamadı.</p> : members.map((member) => (
          <div key={member.id} style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "14px 18px", borderTop: "1px solid #e3eaf0", flexWrap: "wrap" }}>
            <div><strong>{member.email}</strong><div style={{ color: "#6e8090", fontSize: 12, marginTop: 4 }}>{member.status === "active" ? "Aktif" : "Devre dışı"}</div></div>
            <span style={{ color: "#245d86", fontSize: 12, fontWeight: 700 }}>{roleLabel(member.role)}</span>
          </div>
        ))}
      </section>
      <p style={{ color: "#6e8090", fontSize: 12, marginTop: 18 }}>Not: Personel davetleri e-posta ile gönderilir. Rol değişikliği ve üyelik devre dışı bırakma işlemleri sonraki sürümde eklenecektir.</p>
    </main>
  );
}

function roleLabel(role: string) {
  return ({ owner: "Kurum sahibi", admin: "Yönetici", accountant: "Muhasebe personeli", staff: "Ofis personeli", viewer: "Salt okunur" } as Record<string, string>)[role] ?? role;
}

const fieldStyle = { width: "100%", border: "1px solid #d6dee8", borderRadius: 9, padding: "11px 12px", font: "inherit", background: "#fff" };
