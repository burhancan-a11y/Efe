import {
  ArrowUpRight, Bell, CalendarDays, CheckCircle2, ClipboardList,
  FileText, Landmark, Menu, Search, ShieldCheck, Users, WalletCards
} from "lucide-react";

const modules = [
  { title: "Mükellef Yönetimi", detail: "Müşteri kartları ve temel bilgiler", icon: Users },
  { title: "Beyanname & SGK Takvimi", detail: "Yasal süreler ve görev takibi", icon: CalendarDays },
  { title: "LUCA Veri Kontrolü", detail: "Mizan, fiş ve e-belge aktarımı", icon: Landmark },
  { title: "Evrak Merkezi", detail: "Belge, fatura ve dosya takibi", icon: FileText },
  { title: "AI Denetim Asistanı", detail: "Kontrol önerileri ve risk işaretleri", icon: ShieldCheck },
  { title: "Görev Yönetimi", detail: "Ekip işleri ve tamamlanma durumu", icon: ClipboardList },
];

export default function Home() {
  return (
    <main className="shell">
      <header className="topbar">
        <div className="brand"><div className="brand-mark">D</div><div><strong>DMMO</strong><small>Dijital Mali Müşavir Ofisi</small></div></div>
        <div className="top-actions"><button className="icon-button" aria-label="Ara"><Search size={19}/></button><button className="icon-button" aria-label="Bildirimler"><Bell size={19}/></button><div className="avatar">BM</div></div>
      </header>
      <section className="welcome">
        <div><span className="eyebrow">ÇALIŞMA ALANI</span><h1>Hoş geldiniz.</h1><p>Mali müşavirlik süreçlerinizi tek merkezden yönetin.</p></div>
        <button className="date-pill"><CalendarDays size={16}/> 21 Aralık 2026</button>
      </section>
      <section className="stats">
        <article className="stat-card"><span>Aktif mükellef</span><strong>—</strong><small>Veri bağlantısı bekleniyor</small></article>
        <article className="stat-card"><span>Bekleyen görev</span><strong>—</strong><small>Görev modülü kurulacak</small></article>
        <article className="stat-card"><span>Yaklaşan süre</span><strong>—</strong><small>Takvim entegrasyonu bekleniyor</small></article>
      </section>
      <div className="section-heading"><div><span className="eyebrow">MODÜLLER</span><h2>Ofis yönetimi</h2></div><div className="dashboard-links"><a className="text-button" href="/clients">Mükellef yönetimi <ArrowUpRight size={16}/></a><a className="text-button" href="/team">Ekip yönetimi <ArrowUpRight size={16}/></a></div></div>
      <section className="module-grid">
        {modules.map(({ title, detail, icon: Icon }) => <article className="module-card" key={title}><div className="module-icon"><Icon size={21}/></div><h3>{title}</h3><p>{detail}</p><span className="module-link">Kurulum aşamasında <ArrowUpRight size={15}/></span></article>)}
      </section>
      <section className="notice"><div className="notice-icon"><CheckCircle2 size={20}/></div><div><strong>İlk kurulum başladı</strong><p>Bu ekran başlangıç arayüzüdür. Gerçek mükellef veya beyanname verisi içermez.</p></div></section>
      <footer><span>DMMO · Güvenli ve kontrollü mesleki iş akışı</span><span>Ön izleme sürümü 0.1.0</span></footer>
    </main>
  );
}
