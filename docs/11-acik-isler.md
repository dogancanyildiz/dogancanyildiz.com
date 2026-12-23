# Açık İşler

Durum: v0.19.0 canlıda (2026-12-23); aşağıdakiler kapanmamış işler · Güncelleme: 2026-12-23 · Kapsam: dogancanyildiz.com

Kapanan madde bu dosyadan silinir; gerekiyorsa ilgili dokümana tek cümleyle
işlenir. Kapsam dışı bırakılan ve reddedilen öneriler (ikinci alan adı, X
akışı, llms.txt) [00-ozet-ve-karar.md](./00-ozet-ve-karar.md)'de.

## 1. Sahibinin teslimatları ve kararları

- [ ] **Konuşmalar verisi.** `src/content/profile.ts` içindeki `speaking.en` ve
      `speaking.tr` boş; Hakkımda blok boşken render etmiyor. Her kayıt
      `{ event, topic, date }`.
- [ ] **Stack Cargo kapağı.** Yeni arayüz canlıya çıkınca, son çekimlerden
      3200x2000 üretilip `content/images/stack-cargo-cover.png` olarak girer;
      o güne kadar çizgisel motif görünür (`project-motif-cover.tsx`).

## 2. Panel adımları

Açık madde yok.

## 3. Canlı doğrulamalar

Legacy 308 tablosu 2026-12-21'de canlıda doğrulandı (tek atlama, döngü yok).
hreflang, JSON-LD ayrışması, OG görselleri, Lighthouse (SEO ve erişilebilirlik
100), ekran görüntüsü turu ve form korumaları 2026-12-23'te geçti.
Kalanlar:

- [ ] Search Console: `www.dogancanyildiz.com` property'si, sitemap gönderimi,
      `/` ve `/en` kapsamı, URL inceleme aracıyla birkaç sayfa.
- [ ] Rich Results Test: `/` (Person + WebSite), bir yazı (BlogPosting +
      BreadcrumbList), bir proje (CreativeWork), bir not (TechArticle).
- [ ] Bir paylaşım önizlemesi (LinkedIn/Slack) doğru OG kartını göstermeli.
- [ ] Contact formu: 2026-12-23 19:47 tarihli "Canlı deneme" iletisi
      `me@dogancanyildiz.com` kutusuna düştü mü? Posta sunucusu kabul etti.

## 4. Bakım ve kabul edilmiş teknik borç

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
