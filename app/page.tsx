import Link from "next/link";
import {
  ArrowUpRight, CalendarDays, CheckCircle2, ClipboardList,
  FileText, Landmark, ShieldCheck, Users
} from "lucide-react";

const modules = [
  {
    title: "Mükellef Yönetimi",
    detail: "Müşteri kartları, iletişim bilgileri ve aktiflik durumu.",
    icon: Users,
    href: "/clients",
    ready: true,
    label: "Kullanıma hazır",
  },
  {
    title: "Beyanname & SGK Takvimi",
    detail: "Beyan, bildirim ve ödeme sürelerinin takibi.",
    icon: CalendarDays,
    href: "/calendar",
    ready: true,
    label: "Kullanıma hazır",
  },
  {
    title: "LUCA Veri Kontrolü",
    detail: "Mizan, fiş ve e-belge dosyaları için kontrol alanı.",
    icon: Landmark,
    ready: false,
    label: "Planlandı",
  },
  {
    title: "Evrak Merkezi",
    detail: "Mükellef bazlı belge ve fatura takibi.",
    icon: FileText,
    ready: false,
    label: "Planlandı",
  },
  {
    title: "AI Denetim Asistanı",
    detail: "Veri kontrolleri ve risk işaretleri için yardımcı alan.",
    icon: ShieldCheck,
    ready: false,
    label: "Planlandı",
  },
  {
    title: "Ekip Yönetimi",
    detail: "Personel davetleri ve rol bazlı erişim yönetimi.",
    icon: ClipboardList,
    href: "/team",
    ready: true,
    label: "Kullanıma hazır",
  },
];

export default function Home() {
  const dateLabel = new Intl.DateTimeFormat("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Europe/Istanbul",
  }).format(new Date());

  const readyCount = modules.filter((item) => item.ready).length;

  return (
    <main className="shell">
      <header className="topbar">
        <Link className="brand" href="/" aria-label="DMMO ana panel">
          <div className="brand-mark">D</div>
          <div><strong>DMMO</strong><small>Dijital Mali Müşavir Ofisi</small></div>
        </Link>
        <div className="topbar-caption">GÜVENLİ ÇALIŞMA ALANI</div>
      </header>

      <section className="welcome">
        <div>
          <span className="eyebrow">ANA KONTROL PANELİ</span>
          <h1>Ofis yönetimi</h1>
          <p>Mükellef ve ekip süreçlerinizi tek merkezden yönetin.</p>
        </div>
        <div className="date-pill"><CalendarDays size={16} />{dateLabel}</div>
      </section>

      <section className="dashboard-summary" aria-label="Uygulama özeti">
        <article className="summary-card">
          <span>Toplam modül</span><strong>{modules.length}</strong>
          <small>DMMO çalışma alanları</small>
        </article>
        <article className="summary-card">
          <span>Kullanıma hazır</span><strong>{readyCount}</strong>
          <small>Aktif uygulama ekranı</small>
        </article>
        <article className="summary-card">
          <span>Geliştirme aşamasında</span><strong>{modules.length - readyCount}</strong>
          <small>Sıradaki modüller</small>
        </article>
      </section>

      <div className="section-heading dashboard-section-heading">
        <div><span className="eyebrow">UYGULAMALAR</span><h2>Tüm modüller</h2></div>
        <span className="section-hint">Bir modülü açmak için kartı seçin.</span>
      </div>

      <section className="module-grid" aria-label="DMMO modülleri">
        {modules.map(({ title, detail, icon: Icon, href, ready, label }) => {
          const card = (
            <>
              <div className="module-card-top">
                <div className="module-icon"><Icon size={21} /></div>
                <span className={ready ? "module-status ready" : "module-status pending"}>
                  {ready ? <CheckCircle2 size={13} /> : null}{label}
                </span>
              </div>
              <h3>{title}</h3>
              <p>{detail}</p>
              <span className={ready ? "module-link" : "module-link muted"}>
                {ready ? "Modülü aç" : "Henüz kullanıma açık değil"}
                {ready ? <ArrowUpRight size={15} /> : null}
              </span>
            </>
          );

          return ready && href ? (
            <Link className="module-card module-card-link" href={href} key={title}>
              {card}
            </Link>
          ) : (
            <article className="module-card module-card-pending" key={title}>
              {card}
            </article>
          );
        })}
      </section>

      <section className="notice">
        <div className="notice-icon"><ShieldCheck size={20} /></div>
        <div>
          <strong>Kontrollü kullanım</strong>
          <p>Bu panelde yalnızca tamamlanmış modüller açılabilir. Diğer alanlar geliştirme tamamlandığında etkinleştirilecektir. Gerçek müşteri verilerini yalnızca güvenlik ve yetki kontrolleri doğrulandıktan sonra kullanın.</p>
        </div>
      </section>

      <footer>
        <span>DMMO · Dijital Mali Müşavir Ofisi</span>
        <span>Ön izleme sürümü 0.2.0</span>
      </footer>
    </main>
  );
}
