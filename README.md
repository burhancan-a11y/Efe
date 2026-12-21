# DMMO — Dijital Mali Müşavir Ofisi

Mobil öncelikli mali müşavirlik iş akışı uygulamasının başlangıç deposu.

## İlk sürüm kapsamı
- Mükellef yönetimi
- Beyanname ve SGK yükümlülük takvimi
- LUCA mizan / fiş / e-belge veri kontrolü
- Evrak ve fatura takibi
- AI destekli kontrol önerileri
- Müşteri bilgilendirme ve görev yönetimi

## Teknoloji
Next.js App Router, React, TypeScript ve planlanan Supabase/PostgreSQL altyapısı.

## Yerel geliştirme
Node.js 20.9 veya üzeri gerekir.
```bash
npm install
cp .env.example .env.local
npm run dev
```
Uygulama http://localhost:3000 adresinde açılır.

## Güvenlik
- Bu başlangıç sürümü gerçek mükellef verisi içermez.
- API anahtarlarını, GİB/TÜRMOB/LUCA şifrelerini, mali mühür veya imza bilgilerini GitHub'a koymayın.
- Gizli anahtarlar yalnızca sunucu tarafında şifreli ortam değişkenlerinde tutulmalıdır.
- Kurum entegrasyonları güncel yetki ve teknik koşullar doğrulanmadan etkinleştirilmez.
- LUCA kayıt sistemi olarak kalır; kayıt ve beyan gönderimi gibi kritik işlemler insan onayı olmadan otomatikleştirilmez.
- Gerçek veri öncesinde kimlik doğrulama, tenant izolasyonu, RLS politikaları, rol bazlı yetki, denetim izi, yedekleme ve KVKK kontrolleri tamamlanmalıdır.

Sürüm 0.1.0 — başlangıç dashboard ve veritabanı taslağı.
