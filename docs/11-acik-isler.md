# Açık İşler

Durum: v0.17.0 canlıda (2026-12-08); aşağıdakiler kapanmamış işler · Güncelleme: 2026-12-21 · Kapsam: dogancanyildiz.com

Kapanan madde bu dosyadan silinir; gerekiyorsa ilgili dokümana tek cümleyle
işlenir. Kapsam dışı bırakılan ve reddedilen öneriler (ikinci alan adı, X
akışı, llms.txt) [00-ozet-ve-karar.md](./00-ozet-ve-karar.md)'de.

## 1. Sahibinin teslimatları ve kararları

- [ ] **Konuşmalar verisi.** `src/content/profile.ts` içindeki `speaking.en` ve
      `speaking.tr` boş; Hakkımda blok boşken render etmiyor. Her kayıt
      `{ event, topic, date }`.
- [ ] **Beş proje kapağı:** Stack Cargo, Bilet Satın Alma Sistemi, Wikonya,
      Hubit, Not Ortalaması Hesaplayıcı. Bugün çizgisel motif kapakla
      görünüyorlar (`project-motif-cover.tsx`). Gerçek ekran görüntüsü gelirse
      `content/images/<slug>-cover.<ext>` ve frontmatter'a `cover` + `coverAlt`.
- [ ] **Stack Cargo linki.** Eski demo (`cargopilot.divizyon.org`) 404 verdiği
      için kaldırıldı. Yeni adres canlıya çıkıp dışarıdan 200 verince
      `content/projects/*/cargo-pilot.mdx` dosyalarına `links.live` eklenir ve
      `outcome`'daki "henüz yayında değil" silinir.
- [ ] **Kurulum sayfası metni** (`/kurulum`, `messages/*.json` `setup`)
      sahibinin ağzından yazıldı ve henüz okunmadı; donanım bilgisi yok.
- [ ] **Wikonya linki.** `https://wikonya.vercel.app` artık "Konya Genç - Bilgi
      Evreni" başlığıyla açılıyor (2026-12-21); case study'nin bu hedefi
      göstermesi doğru mu, sahibi karar verecek.
- [ ] **Etiket kararı.** `guvenlik`/`security` ve `sertifika`/`certificate`
      ayrı etiket olarak kalıyor; etiket sayfasında dil değiştirici diğer
      dilin yazılar köküne gidiyor. Öneri: böyle kalsın, sahibi onaylayınca
      madde silinir.

## 2. Panel adımları

- [ ] **Traefik `forwardedHeaders.trustedIPs`** Cloudflare IP listesiyle set
      edilmeli ([deploy/traefik-ve-origin.md](./deploy/traefik-ve-origin.md)).
- [ ] **`TRUST_CF_CONNECTING_IP=true`** (Coolify, Runtime), sonra redeploy.
      Origin kilidi 2026-09-05'te tamamlandı, kalan tek adım bu. Bugün rate
      limit `X-Forwarded-For`'un son hop'una, yani Cloudflare edge adresine
      göre sayıyor.
- [ ] **HSTS tek katmana inmeli.** 2026-12-21 ölçümü: canlı yanıtta tek
      başlık `strict-transport-security: max-age=31536000` (`includeSubDomains`
      yok), yani edge'in ayarı uygulamanın `max-age=31536000;
      includeSubDomains` değerini eziyor. Ya `next.config.ts`'teki
      `HSTS_HEADER` kaldırılır ya da edge HSTS kapatılır. Cloudflare
      checklist'indeki HSTS ve Bot Fight Mode satırları panelin gerçek haline
      göre düzeltilmeli.
- [ ] **CSP ölçüm penceresi.** `CSP_REPORT_ONLY=1` ile tek deploy,
      `csp-violation` log satırları 1-2 saat izlenir, sonra değişken kaldırılır
      ([09](./09-guvenlik.md)).

## 3. Canlı doğrulamalar

Legacy 308 tablosu 2026-12-21'de canlıda doğrulandı (tek atlama, döngü yok).
Kalanlar:

- [ ] Search Console: `www.dogancanyildiz.com` property'si, sitemap gönderimi,
      `/` ve `/en` kapsamı, URL inceleme aracıyla birkaç sayfa.
- [ ] Bağımsız bir hreflang aracıyla ana sayfa, `/hakkimda`, `/en/about`, bir
      proje, bir yazı ve bir etiket sayfası.
- [ ] Rich Results Test: `/` (Person + WebSite), bir yazı (BlogPosting +
      BreadcrumbList), bir proje (CreativeWork), bir not (TechArticle).
- [ ] Bir paylaşım önizlemesi (LinkedIn/Slack) doğru OG kartını göstermeli.
- [ ] Lighthouse (mobil, production): SEO 100, Accessibility 95 altına
      düşmemeli; CLS ve LCP not edilir.
- [ ] Kırılım noktalarında (320, 375, 768, 1280) ekran görüntüsü turu.
- [ ] Contact formu uçtan uca: gerçek gönderim `me@dogancanyildiz.com`'a
      ulaşmalı, yanıttaki `X-Request-Id` Coolify logunda görünmeli; `Origin`
      başlığı olmayan POST 403, honeypot dolu istek 200 alıp posta
      göndermemeli.

## 4. Bakım ve kabul edilmiş teknik borç

- [ ] **`npm audit` bir moderate bulgu** (2026-12-21, üretim ağacı): `sharp`'ın
      kendi `semver` kopyası, `GHSA-rfgr-cjwv-66j6` (ReDoS). Düzeltme mevcut;
      Dependabot PR'ı ya da `npm audit fix` ile kapanır. CI kapısı yalnızca
      high'ta durduğu için engel değil.

- **`sharp` `overrides` ile `^0.35.0`'a sabit.** velite hâlâ `^0.34.5`
  istiyor; override kalkarsa libvips zinciri (`GHSA-f88m-g3jw-g9cj`) geri
  gelir. velite aralığını `^0.35`'e taşıyınca override silinir
  ([09](./09-guvenlik.md)).
- **typescript ve eslint majorları Dependabot'ta ignore.** eslint 10'u
  `eslint-config-next` üzerinden gelen `eslint-plugin-react`, typescript
  majorunu typescript-eslint desteklemiyor; elle yükseltilir.
- **Harici prob yok.** Uptime Kuma izlediği altyapıda çalışıyor, sunucu
  tümden düşerse uyarı gönderemez; kontrol dışı bir yerden ikinci prob
  öneriliyor.
- **`tests/scripts/dev.test.ts` yük altında düşebiliyor,** tek başına geçiyor.
  Düşerse önce tek başına yeniden koşulur.

## İlgili dokümanlar

- [00-ozet-ve-karar.md](./00-ozet-ve-karar.md)
- [09-guvenlik.md](./09-guvenlik.md)
- [deploy/](./deploy/) - panel checklist'leri
- [runbooks/infrastructure.md](./runbooks/infrastructure.md)
