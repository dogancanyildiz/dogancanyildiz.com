# Özet, Stack ve Kararlar

Durum: v0.19.0 canlıda (2026-12-23) · Güncelleme: 2026-12-23 · Kapsam: dogancanyildiz.com

Projenin giriş noktası: bugünkü durum, ana kararlar, stack, karar geçmişi ve
kapsam dışı bırakılanlar. Konu ayrıntıları numaralı dokümanlarda, açık işler
[11-acik-isler.md](./11-acik-isler.md)'de.

## Bugünkü durum

- Canlı adres `https://www.dogancanyildiz.com`; apex Cloudflare kuralıyla 301
  ile www'ya gider (Coolify'ın 307'si yedek katman).
- Depo `dogancanyildiz/dogancanyildiz.com`, public; kod MIT, içerik ayrı
  lisansta (`LICENSE-CONTENT.md`). Sürüm geçmişi `CHANGELOG.md`'de ve sitede
  `/degisiklikler` sayfasında.
- İki dil: Türkçe kökte ve Türkçe yollarda, İngilizce `/en` altında. Yol
  tablosu [04-i18n.md](./04-i18n.md)'de.
- Sayfalar: ana sayfa, Hakkımda, Projeler (liste ve Tech stack görünümü, yıla
  göre gruplu), Yazılar ve etiket sayfaları, Notlar, Hizmetler, İletişim,
  Gizlilik, Değişiklikler, Kurulum, Marka kiti.
- İçerik iki dilde: sekiz proje case study'si, sekiz yazı, dokuz not. Velite ile
  build zamanında MDX; profil, deneyim ve sertifika verisi
  `src/content/profile.ts`'te.
- Posta sahibinin Mailcow sunucusundan SMTP ile gidiyor; ölçüm merkezi
  Umami'de (`umami.dravcore.com`), izleme Uptime Kuma'da
  (`uptime.dravcore.com`).

## Ana kararlar

| Kategori | Karar | Detay |
| --- | --- | --- |
| Stack | Next.js'te kalınır, yeniden yazım yok | bu dosya, "Stack" |
| Tasarım / UI | Terminal Editorial yönü, nötr palet + tek yeşil aksan, vendor'lanmış fontlar | [03](./03-tasarim-ui-ux.md) |
| i18n | `app/[lang]` + next-intl, `localePrefix: "as-needed"`, TR varsayılan, yerelleştirilmiş yollar | [04](./04-i18n.md) |
| İçerik ve servisler | Velite + MDX, katmanlı contact savunması, Mailcow SMTP, Systems paneli, merkezi Umami | [05](./05-backend-icerik-ve-servisler.md) |
| DevOps / deploy | Coolify GitHub App + git tabanlı Dockerfile build, Cloudflare proxied, Traefik önde | [06](./06-devops-ve-deploy.md) |
| SEO / metadata | `generateMetadata` + canonical/hreflang/x-default + JSON-LD + sayfa başına OG kartı | [07](./07-seo-ve-metadata.md) |
| İçerik stratejisi | Case study omurgası, düşük hacimli TR-first blog, kısa notlar, placeholder yok | [08](./08-icerik-stratejisi.md) |
| Güvenlik | Güvenlik başlıkları + CSP, Dependabot + CodeQL, origin kilidi | [09](./09-guvenlik.md) |
| Domain | `dogancanyildiz.com` tek alan adı, kanonik host `www` | [06](./06-devops-ve-deploy.md) |
| Dallanma ve sürüm | `feature/* -> dev -> main`, main'e her merge otomatik sürüm üretir | [06](./06-devops-ve-deploy.md) |

## Stack

Next.js'te kalma kararı üç kritere dayanıyor:

1. **i18n mesaj katmanı.** next-intl ICU çoğul kurallarını, locale duyarlı
   tarih/sayı formatlamasını ve tipli mesaj anahtarlarını kutudan veriyor.
2. **Profil değeri.** Sitenin kanıtladığı iddia framework seçimi değil,
   Next.js'i Vercel olmadan kendi sunucusunda Coolify/Docker/Traefik ile
   çalıştırmak.
3. **Taşınabilirlik.** shadcn bileşenleri, cva varyantları, token mimarisi ve
   OG rotaları Next'te yerinde kalıyor.

Astro, SvelteKit, Nuxt ve TanStack Start ölçülüp elendi; Astro tripwire'a
bağlı canlı alternatif. Gerçekçi first-load hedefi 125-130 KB gzip (React 19 +
App Router tabanı boş sayfada bile 127 KB); asıl kazanç prerender'dan geliyor.

### Sürümler

| Bağımlılık | Sürüm | Not |
| --- | --- | --- |
| next | 16.5.3 | Majorlar Dependabot'ta ignore, elle yükseltilir |
| react / react-dom | 19.3.1 | |
| tailwindcss | 4 | oklch token mimarisi + `@theme inline` |
| next-intl | 4.17.4 | |
| velite | 0.4.0 | Exact pin, `^` yok; 0.x API kırılma riskine karşı |
| nodemailer | ^10 | |
| node | 24 | `.nvmrc` ve `engines.node >=24` |

Sitede JS animasyon kütüphanesi yok; hareket yalnızca CSS ile.

### Tripwire'lar

- **Astro yeniden değerlendirilir** eğer blog ciddi büyürse (kabaca 40+ yazı),
  contact ve status ayrı bir servise taşınırsa ya da içerik pipeline'ının
  bakımı yük olmaya başlarsa.
- **next-intl bir tercih, zorunluluk değil.** Bağımlılıksız `[lang]` + elle
  sözlük yolu tam statik üretimle çalışıyor (build ile doğrulandı); next-intl
  bir Next major'ında takılırsa o yola dönülür.
- **Velite 0.x.** Exact pin ve lockfile commit'i dışında koruma yok.
- **Turbopack + standalone** (vercel/next.js#88844): `serverExternalPackages`
  trace edilmiyor. Bugün tanımlı değil; harici bir native paket eklenirse
  `next build --webpack` denenir.
- **Google Fonts build bağımlılığı** (vercel/next.js#91653): `next/font/google`
  kabul edilmez, yalnızca vendor edilmiş woff2 + `next/font/local`.

## Karar geçmişi

Yön değiştiren kararlar tek yerde; gövde metinleri yalnızca güncel durumu
anlatır.

| Tarih | Karar | Sonuç |
| --- | --- | --- |
| 2026-08-27 | Ana domain `.sh` yerine `.com` | Kod, env ve dokümanlar `.com`'a çevrildi |
| 2026-08-27 | Cloudflare DNS-only yerine proxied mod | Domain yönlendirmesi, rate limiting ve `CF-Connecting-IP` kararları buna göre |
| 2026-08-28 | Renovate yerine Dependabot + CodeQL | Haftalık gruplu PR'lar `dev`'e açılıyor |
| 2026-08-28 | JS animasyon katmanı kaldırıldı | `motion` bağımlılığı silindi; hareket CSS ile |
| 2026-12-23 | HSTS yalnız Cloudflare'da | Edge uygulamanın değerini zaten eziyordu; apex yönlendirmesini de yalnız edge kapsıyor. 2026-08-28'deki geçici uygulama satırı kaldırıldı |
| 2026-08-30 | Varsayılan dil Türkçe | TR kökte, `/en` altında İngilizce; eski yollar 308 |
| 2026-08-30 | Gatus yerine Uptime Kuma, merkezi Umami | `infra/` klasörü silindi |
| 2026-08-31 | Resend yerine Mailcow SMTP | `src/lib/mailer.ts` (nodemailer, 587 STARTTLS); üçüncü taraf runtime bağımlılığı kalmadı |
| 2026-09-02 | Kanonik host `www` | `NEXT_PUBLIC_SITE_URL`, security.txt ve dokümanlar www'ye sabitlendi |
| 2026-09-02 | TR yolları tamamen Türkçe, çeviri başına slug | `translationKey` frontmatter alanı, üç 308 tablosu |
| 2026-09-02 | Depo adı `portfolio` yerine `dogancanyildiz.com` | LICENSE saf MIT, içerik ayrımı `LICENSE-CONTENT.md`'de |
| 2026-09-03 | İzin bandı kaldırıldı | Umami çerezsiz ve IP saklamıyor, izin beklemeden yükleniyor |
| 2026-09-03 | İkinci alan adı alınmayacak | Kapsam dışı; ikinci zone, `sh to com` Redirect Rule ve Traefik yedek regex'i dokümanlardan silindi |
| 2026-09-03 | Preview Deployments kullanılmayacak | Tek geliştirici, her PR CI'dan geçiyor |
| 2026-09-03 | Systems paneli Kuma verisini sunucu tarafında okur | 60 saniyelik ISR; tarayıcıdan istek gitmiyor, CSP değişmedi |
| 2026-09-05 | Origin kilidi Hetzner Cloud Firewall ile, `DOCKER-USER` değil | 80/443 yalnızca Cloudflare aralıklarından ([deploy/traefik-ve-origin.md](./deploy/traefik-ve-origin.md) bölüm 5) |
| 2026-09-08 | CV ve profil fotoğrafı dizine açık | İki dilli PDF `public/cv/`, sitemap'te |
| 2026-12-08 | Paylaşımlar (X akışı) reddedildi | Sahibinin kararı; bölüm eklenmedi |

## Kapsam dışı (YAGNI)

Kanıtlanmış ihtiyaç olmadan eklenmeyen, yolu açık bırakılan öğeler:

- **llms.txt:** ertelenmiş öneri, sahibi istemedikçe eklenmez.
- **Cloudflare Turnstile:** honeypot + rate limit + uzunluk sınırı yeterli.
  Gerçek spam gelirse ilk adım budur; doğrulama seam'i route'ta açık.
- **Upstash/Redis rate limit:** tek container çalıştığı sürece process içi
  sliding window yeterli.
- **GHCR image + Coolify pull:** gelecek bir yükseltme kapısı; geçilirse git
  SHA tag zorunlu, floating `latest` kullanılmaz.
- **Nixpacks** ve **docker-compose build pack:** ilki aktif geliştirilmiyor,
  ikincisi Coolify'da zero-downtime rolling update'i kapatıyor. Depodaki
  `docker-compose.yml` yalnızca yerel doğrulama için.
- **Alt domain (`tr.dogancanyildiz.com`):** Google alt domainleri ayrı site
  sayıyor, gereksiz DNS/TLS yükü.
- **Traefik'te HTTP/3 ve Brotli:** Cloudflare edge'de zaten var.
- **Üçüncü taraf hata takibi (Sentry vb.):** gözlem yüzeyi Coolify logları ve
  Uptime Kuma.

## Kaynaklar

- https://nextjs.org/docs/app/guides/self-hosting
- https://nextjs.org/docs/app/guides/internationalization
- https://github.com/vercel/next.js/issues/88844
- https://github.com/vercel/next.js/issues/91653
