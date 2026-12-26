# SEO, Metadata ve Yapılandırılmış Veri

Durum: Uygulandı · Güncelleme: 2026-12-26 · Kapsam: dogancanyildiz.com

## Kararlar

1. **`generateMetadata` yalnızca `lang` route param'ından üretilir;**
   `metadataBase` `siteUrl()`'den.
2. **Her sayfada `alternates.canonical` + `alternates.languages` +
   `x-default`.** Her sayfa kendi dilini de yazar (self-referencing);
   `x-default` TR karşılığı.
3. **`sitemap.ts` iki locale için girdi üretir,** yalnızca var olan çeviriler.
4. **`robots.ts` gerçek domain'i kullanır,** `/api/` disallow, `Host:` ve
   `Sitemap:` satırları var.
5. **JSON-LD:** ana sayfada `Person` + `WebSite`, yazıda `BlogPosting`, projede
   `CreativeWork`, notta `TechArticle`, detay sayfalarında `BreadcrumbList`;
   liste ve etiket sayfalarında koleksiyon şemaları.
6. **Unvan iki dilde de İngilizce, arama terimi sayfanın dilinde**
   (2026-12-23): `jobTitle` LinkedIn'le aynı; Türkçe sekme başlığı, ana sayfa
   girişi, Hakkımda metni ve `hasOccupation` "Full Stack Geliştirici" ile
   "yapay zeka" terimlerini taşır. `worksFor` Dravcore'u kurucusuyla bağlar.
7. **Her detay sayfası kendi OG kartını basar.**
8. **`NEXT_PUBLIC_SITE_URL` build'de zorunlu:** eksikse build düşer
   (`src/lib/env.ts`); yanlış domain'e sessiz fallback yok.
9. **Sekme başlığı görünen başlıktan ayrılabilir** (2026-12-23): projede
   isteğe bağlı `seoTitle` (en çok 50 karakter), liste sayfalarında ve
   İletişim'de `metaTitle` mesajı. H1, kart, breadcrumb, şema `name` ve OG
   kartı görünen başlıkta kalır; `og:title` sekme başlığını izler.
10. **Hakkımda `ProfilePage`'dir**, tam `Person` düğümü `mainEntity` içinde
    durur. `SoftwareApplication` eklenmez: Google puan ya da yorum istiyor.
11. **Hizmetler `Service` ve `FAQPage` taşır** (2026-12-26): sağlayıcı
    `#person`, teklifler sayfadaki üç hizmet, SSS metni görünenle birebir
    aynı. Google FAQ zengin sonucunu 7 Mayıs 2026'dan beri hiçbir site için
    göstermiyor; şema öbür okuyucular için durur. `ProfessionalService`
    kullanılmaz: fiziksel işletme türüdür, burada adres yok.

## Uygulama

### Metadata katmanı

`src/lib/seo/page-metadata.ts`'teki `buildPageMetadata(locale, path,
options)` bütün rotalı sayfaların ortak çağrı noktası; `title`/`description`
next-intl kataloğundan, `alternates` ve tam `openGraph`
`src/lib/seo/alternates.ts`'ten.

**Kritik davranış:** Next alt segmentin `openGraph`'ını üstündekiyle
birleştirmiyor, **değiştiriyor**. Bu yüzden her sayfa kendi tam `openGraph`
nesnesini kuruyor (`tests/pages/**` kilitliyor).

### OG kartları

Dört rota: `[lang]/opengraph-image.tsx` (kimlik kartı) ve `blog`, `projects`,
`notes` altındaki `[slug]/opengraph-image.tsx`. Detay sayfaları kartın mutlak
adresini `ogImageHref(locale, kind, slug)` ile kuruyor
(`src/i18n/navigation.ts`). Slug bulunamazsa kart rotası `notFound()`
çağırıyor; kontrol handler'da, çünkü metadata görsel rotalarında
`dynamicParams = false` gerçek kartları da 404'e düşürüyor.

Satori değişken font okuyamıyor; `scripts/vendor-fonts.mjs` statik TTF
instance'ları üretiyor (`public/fonts/og/*.ttf`). `tests/og-image.test.ts`
gerçek render yapıp PNG imzasını doğruluyor.

### JSON-LD kimlikleri

`Person` `@id` `https://www.dogancanyildiz.com/#person`, `WebSite` `@id`
`/#website`; ikisinin `url`'i varsayılan dilin kökü. Detay şemalarında `image`
sayfanın kendi OG kartı, `publisher`/`author` `#person`'a referans,
`dateModified = updated ?? date`. `WebSite` `alternateName` ana sayfada
görünen `dogancanyildiz.com`. `CreativeWork` `sameAs` alanında projenin
canlı adresi, varsa App Store sayfası ve deposu; `TechArticle` `citation` alanı notun `sources`
listesi. Sertifikalar Person üzerinde `hasCredential`. Şemalar
`src/lib/seo/jsonld.ts`'te; `JsonLd` bileşeni `<` karakterini kaçırıyor.

### Sitemap ve feed

Sitemap statik sayfaları (Değişiklikler ve Kurulum dahil) iki locale için,
proje, yazı, not ve etiket sayfalarını yalnızca var olan çeviriyle ekliyor;
`alternates.languages` aynı locale listesinden geliyor, tek dilde olan bir
içerik 404 veren hreflang almıyor. Statik sayfalar `lastmod` taşımıyor,
içerik girdileri `updated ?? date` taşıyor. `/cv/*` PDF'leri ve
`/hakkimda`'daki portre (image sitemap) de listede.

RSS locale başına (`/feed.xml` TR, `/en/feed.xml` EN), yalnızca yazılar:

- Her `<item>` `<media:content>` ile sayfanın kartını taşıyor; namespace kök
  `<rss>`'te. `<enclosure>` seçilmedi (`length` bayt boyutu istiyor, kart
  istek anında üretiliyor).
- Guid `tag:dogancanyildiz.com,2026:post/<locale>/<translationKey>` (RFC 4151).
  Tarih bileşeni kalıcı sözleşme: değişirse bütün arşiv abonelere yeniden
  düşer. `tests/seo/feed.test.ts` literal dizeyle kilitliyor.

### Bilinçli kabuller

- Kök canonical ve hreflang eğik çizgisiz, sitemap `loc`'u eğik çizgili.
- `/cv/*` dizine açık; eski `/cv/dogancanyildiz-cv.pdf` İngilizce dosyaya 308.
- IndexNow `main`'e her yeşil CI'dan sonra canlı sitemap'i bildiriyor
  (`indexnow.yml`); Google IndexNow kullanmıyor.

## Riskler ve tripwire'lar

| Risk | Tripwire |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` unutulur | Build düşer (`src/lib/env.ts`) |
| Eksik self-referencing hreflang kümeyi yok saydırır | Search Console + bağımsız hreflang aracı ([11](./11-acik-isler.md)) |
| `setRequestLocale` unutulan sayfa dinamikleşir | `npm run verify:routes` CI'da |
| Çevrilmemiş slug sitemap'e veya hreflang'a sızar | `tests/seo/**` |
| Alt sayfa jenerik OG kartı ilan eder | `tests/pages/**` |

## İlgili dokümanlar

- [04-i18n.md](./04-i18n.md) - URL şeması, 308 tabloları, OG kart sonek kuralı
- [03-tasarim-ui-ux.md](./03-tasarim-ui-ux.md) - OG kartının görsel düzeni
- [08-icerik-stratejisi.md](./08-icerik-stratejisi.md) - JSON-LD'yi besleyen içerik

## Kaynaklar

- https://nextjs.org/docs/app/api-reference/functions/generate-metadata
- https://developers.google.com/search/docs/appearance/structured-data/profile-page
- https://developers.google.com/search/updates (FAQ zengin sonucunun kaldırılması, Mayıs ve Haziran 2026)
- https://developers.google.com/search/docs/fundamentals/ai-optimization-guide
- https://developers.google.com/search/docs/specialty/international/localized-versions
