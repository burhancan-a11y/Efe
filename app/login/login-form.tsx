"use client";

import { FormEvent, useState } from "react";
import { createClient } from "@/utils/supabase/client";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      window.location.assign("/");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Giriş yapılamadı.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: "grid", gap: 14, marginTop: 24 }}>
      <label style={{ display: "grid", gap: 6, color: "#243b53", fontWeight: 600 }}>
        E-posta
        <input required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} style={inputStyle} />
      </label>
      <label style={{ display: "grid", gap: 6, color: "#243b53", fontWeight: 600 }}>
        Parola
        <input required type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} style={inputStyle} />
      </label>
      <button disabled={busy} type="submit" style={{ border: 0, borderRadius: 10, padding: 13, color: "#fff", background: "#147d70", fontWeight: 700, opacity: busy ? 0.7 : 1 }}>
        {busy ? "Giriş yapılıyor..." : "Güvenli giriş"}
      </button>
      {message && <p role="alert" style={{ color: "#a12b2b", margin: 0 }}>{message}</p>}
      <small style={{ color: "#718096" }}>Hesap oluşturma işlemi yönetici tarafından yapılır.</small>
    </form>
  );
}

const inputStyle = {
  width: "100%",
  boxSizing: "border-box" as const,
  border: "1px solid #d6dee8",
  borderRadius: 10,
  padding: "12px 13px",
  font: "inherit",
};
