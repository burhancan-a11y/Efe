import LoginForm from "./login-form";

export default function LoginPage() {
  const configured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  );

  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24, background: "#f3f6fa" }}>
      <section style={{ width: "100%", maxWidth: 420, padding: 28, borderRadius: 20, background: "#fff", boxShadow: "0 12px 40px #102b4612" }}>
        <div style={{ color: "#147d70", fontWeight: 800, letterSpacing: 2 }}>DMMO</div>
        <h1 style={{ color: "#102b46", marginBottom: 8 }}>Ofis girişi</h1>
        <p style={{ color: "#617187", marginTop: 0 }}>Güvenli çalışma alanınıza giriş yapın.</p>
        {configured ? (
          <LoginForm />
        ) : (
          <p role="alert" style={{ padding: 14, borderRadius: 10, background: "#fff4df", color: "#754d08" }}>
            Supabase bağlantısı henüz yapılandırılmadı. Önce ortam değişkenlerini ekleyin.
          </p>
        )}
      </section>
    </main>
  );
}
