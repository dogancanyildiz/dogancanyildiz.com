# Güvenlik ve Bakım Operasyonu

Durum: Uygulandı · Güncelleme: 2026-12-26 · Kapsam: dogancanyildiz.com

Self-host'un bedeli: kritik bir açıkta Vercel'in WAF mitigasyonu Coolify
kutusuna gelmiyor, yama kadansı otomasyonla taşınıyor. Contact endpoint'inin
tasarımı [05-backend-icerik-ve-servisler.md](./05-backend-icerik-ve-servisler.md)'de.

## Kararlar

### 1. Sürüm hattı ve CVE takibi

Next.js aylık güvenlik yayın programında; Active LTS hattında kalınır, majorlar
elle ve migration rehberi açıkken yükseltilir. Next blogunun aylık taraması
insan elinde, çünkü bazı mitigasyonlar sürüm numarası değişmeden duyuruluyor.

### 2. Güvenlik başlıkları ve CSP

`next.config.ts` `headers()` ile bütün rotalara: `X-Content-Type-Options:
nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, geniş
`Permissions-Policy` (camera, microphone, geolocation, payment, usb, serial,
midi, display-capture, browsing-topics, interest-cohort kapalı),
`X-Frame-Options: DENY`, `Cross-Origin-Opener-Policy: same-origin`,
`Cross-Origin-Resource-Policy: same-origin`. İstisna üç ikon dosyası (`/favicon.ico`,
`/icon.png`, `/apple-icon.png`): `Cross-Origin-Resource-Policy: cross-origin`,
çünkü Coolify gibi paneller favicon'u kendi origin'inden `<img>` ile yüklüyor.
`tests/deploy/security-headers.test.ts` kümeyi kilitliyor.

**CSP'de `'unsafe-inline'` kalıyor.** App Router RSC payload'ını inline script
ile stream ediyor; nonce yolu her rotayı dinamik üretime itiyor. `script-src`
ve `connect-src` ortama göre koşullu (dev'de `'unsafe-eval'` ve `ws:`).
`style-src 'unsafe-inline'` Radix/shadcn inline style'ları için, `img-src 'self'
data:` OG rotaları için. Umami origin'i tek sabitten (`src/lib/analytics.ts`);
`UMAMI_SCRIPT_URL` o origin'in dışına çıkarsa production build durur.

**Ölçüm yolu.** `Reporting-Endpoints` + `report-uri /api/csp-report`;
raporlayıcı `application/csp-report` ve `application/reports+json` kabul
ediyor, 64 KB üstü 413, istemci başına dakikada 30 rapor, istek başına en
fazla 20 rapor. `CSP_REPORT_ONLY=1` ile alınan bir deploy `'unsafe-inline'`
içermeyen report-only politikayı da gönderir ve bütçeyi yükseltir; pencere
kapanınca değişken kaldırılır.

2026-12-23 ölçümü (47 dakika, 42 rapor, sayılar alt sınır; ayrıca 72 sayfanın
tarayıcı konsolu): sıkı politikanın takıldığı yalnız iki tür var, inline script
ve `style` özniteliği. Dış kaynak, görsel, yazı tipi ya da bağlantı ihlali yok.
Yani engel yukarıdaki iki neden; `'unsafe-inline'` kalıyor.

**HSTS.** Tek kaynak Cloudflare: `max-age=31536000`, `preload` ve
`includeSubDomains` yok (2026-12-23). Uygulama başlığı göndermez, çünkü edge
onu eziyordu ve apex yönlendirmesi uygulamaya hiç ulaşmıyor.
`includeSubDomains` açılırsa bütün alt alanlar bir yıl https'e kilitlenir,
hepsinin geçerli sertifikası olmalı.

### 3. `remotePatterns` tanımlanmaz

`next.config.ts`'teki `images` bloğu yalnızca çıktı ayarlarını taşıyor
(`formats`: AVIF ve WebP, `qualities`); girdi her zaman yerel dosya. Saldırgan
kontrolündeki bir görselin decoder'a ulaşması (Ağustos 2026 AVIF/libheif RCE
sınıfı) böylece kapalı. Harici host eklenirse ayrı inceleme gerekir.

### 4. Env sırları: Build değil Runtime

Client bundle'a gömülmesi gereken public config Build, sunucuda kalması
gereken her sır Runtime katmanında. Tablo
[06-devops-ve-deploy.md](./06-devops-ve-deploy.md) bölüm 4'te.

### 5. Cloudflare güven sınırı

- **`CF-Connecting-IP` yalnızca güvenilir kaynaktan geldiğinde geçerli.**
  Bunu origin kilidi sağlar; Traefik `forwardedHeaders.trustedIPs` bu
  başlığı etkilemez. `TRUST_CF_CONNECTING_IP` kodda varsayılan `false`,
  canlıda `true` (2026-12-23'te kilitle birlikte doğrulandı).
- **Origin yalnızca Cloudflare'a açık:** Hetzner Cloud Firewall, ağ
  kenarında ([deploy/traefik-ve-origin.md](./deploy/traefik-ve-origin.md)
  bölüm 5). İkisi tek savunma hattı: kilit olmadan başlık güveni eksik.

### 6. Bakım otomasyonu: Dependabot + CodeQL

Dependabot npm patch ve minor güncellemelerini haftalık gruplu PR olarak
`dev`'e açıyor; otomatik merge yok. Majorlar ignore: `next`, `react`,
`react-dom`, `eslint`, `typescript`, `@types/node`; `velite` tümden (exact
pin); Docker'da `node` majoru. Güvenlik güncellemeleri hemen açılıyor.
GitHub Actions ve Docker imajı da haftalık izleniyor. CodeQL
(javascript-typescript) her PR'da ve haftalık.

### 7. MDX güven sınırı

`content/` altındaki MDX sanitize edilmiyor: **`content/`'e yazma yetkisi
build sunucusunda kod çalıştırma yetkisidir.** Dışarıdan gelen içerik PR'ında
JSX, `export`, `import` elle okunur.

## Kişisel veri yüzeyi

HTML'de sabit duran tek kişisel iletişim verisi WhatsApp numarası
(`src/lib/site.ts`, `WHATSAPP_NUMBER`), footer üzerinden her sayfada; iletişim
sayfasında telefon olarak açık yazılı (5651 m.3). Bilinçli
kabul: numara herkese açık iş numarası, CV'de ve diğer kanallarda yayında;
env'e taşımak sızıntıyı azaltmaz. Person JSON-LD'ye girmiyor. Numara
özelleşirse env'den okunur, boşken blok gizlenir.

### KVKK aydınlatması (karar, 2026-12-26)

- **Aydınlatma var, onay yok.** KVKK m.10 bilgilendirmeyi zorunlu kılıyor;
  metin `/gizlilik` sayfasında, iletişim formunun gönder düğmesinin üstünden
  bağlanıyor. Kurul'un 18.02.2026 tarihli ve 2026/347 sayılı İlke Kararı,
  aydınlatma metni için onay ya da rıza istenmesini hukuka aykırı uygulamalar
  arasında sayıyor; açık rıza dışındaki sebeplerde rıza metni de sunulmuyor.
  Bu yüzden formda onay kutusu yok.
- **Çerez bandı yok.** Site çerez koymuyor, tema `localStorage`'da. Cloudflare
  doğrulama sayfası gösterirse `cf_clearance` koyabilir, metinde yazılı.
- **Hukuki sebepler:** teklif talebi m.5/2-c; genel mesaj, form günlüğü, CSP
  raporu, ziyaret sayımı ve bağlantı verisi m.5/2-f.
- **Yurt dışı:** barındırma Almanya'da, trafik ve yedekler Cloudflare'da. Metin
  aktarımı açıkça söylüyor.
- **Metni eskiten değişiklikler:** günlüğe yeni alan, yeni üçüncü taraf, çerez
  koyan bir Cloudflare özelliği, Umami tuz ayarı, yedek süresi. Biri değişirse
  sayfa ve `UPDATED_AT` (`src/app/[lang]/privacy/page.tsx`) aynı PR'da güncellenir.

## Bağımlılık durumu

- `npm audit --omit=dev --audit-level=high` CI'da üretim grafiğini koruyor,
  `dependency-review-action` PR'larda yüksek şiddetli yeni bağımlılığı
  durduruyor.
- **`sharp` override'ı:** velite `^0.34.5` istiyor; `package.json`
  `overrides: { "sharp": "^0.35.0" }` iki ağacı tek kopyada birleştiriyor ve
  libvips zincirini (`GHSA-f88m-g3jw-g9cj`) kapatıyor. Override'a
  dokunulduğunda `npx velite --clean --strict` ve `next build` yeniden
  koşulur; velite aralığını `^0.35` yapınca override silinir.
- `npm ci --ignore-scripts` + beş paketin `npm rebuild`'i install-script
  yüzeyini daraltıyor (`Dockerfile`, `ci.yml`, `links.yml`).
- shadcn CLI bağımlılık değil; gerektiğinde `npx shadcn@latest add ...`.

## Riskler ve tripwire'lar

- `remotePatterns` eklenirse görsel decoder yüzeyi yeniden açılır.
- Dependabot major PR'ları auto-merge edilmez.
- Origin kilidi kalkarsa `CF-Connecting-IP` taklit edilebilir ve rate limit
  atlatılabilir; önce `TRUST_CF_CONNECTING_IP=false` yapılır.
- Status paneline yeni alan eklenirken sızıntı kuralı checklist olarak
  kullanılır ([05](./05-backend-icerik-ve-servisler.md) bölüm 3).
- Yeni script veya font eklendiğinde CSP gözden geçirilir.

## İlgili dokümanlar

- [06-devops-ve-deploy.md](./06-devops-ve-deploy.md) - env katmanları, origin kilidi, CI
- [11-acik-isler.md](./11-acik-isler.md) - açık panel adımları
- Kökte [SECURITY.md](../SECURITY.md) ve canlı sitede `/.well-known/security.txt`

## Kaynaklar

- https://nextjs.org/blog/next-security-release-program
- https://github.com/coollabsio/coolify/issues/7500
- https://www.cloudflare.com/ips/
- [KVKK, 2026/347 sayılı İlke Kararı duyurusu](https://www.kvkk.gov.tr/Icerik/8710/veri-sorumlulari-tarafindan-acik-riza-ve-aydinlatma-metinlerinin-ayri-ayri-duzenlenmesi-gerektigi-hakkinda-kisisel-verileri-koruma-kurulunun-18-02-2026-tarihli-ve-2026-347-sayili-ilke-kararina-iliskin-kamuoyu-duyurusu)
- [KVKK, Çerez Uygulamaları Hakkında Rehber (PDF)](https://www.kvkk.gov.tr/SharedFolderServer/CMSFiles/fb193dbb-b159-4221-8a7b-3addc083d33f.pdf)
- [KVKK, Kişisel Verilerin Yurt Dışına Aktarılması Rehberi](https://www.kvkk.gov.tr/Icerik/8143/Kisisel-Verilerin-Yurt-Disina-Aktarilmasi-Rehberi)
