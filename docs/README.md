# dogancanyildiz.com Dokümanları

Durum: v0.19.0 canlıda · Güncelleme: 2026-12-23 · Kapsam: dogancanyildiz.com

Sitenin kararları, panel checklist'leri ve açık işler. Başlangıç noktası
[00-ozet-ve-karar.md](00-ozet-ve-karar.md). Sürüm geçmişi kökteki
[`CHANGELOG.md`](../CHANGELOG.md)'de.

İçeriğin tek kaynağı depodur: `content/` (projeler, yazılar, notlar),
`src/content/profile.ts` (biyografi, deneyim, sertifikalar) ve
`messages/*.json` (arayüz metinleri).

## Dosyalar

| Dosya | Konu |
| --- | --- |
| [00-ozet-ve-karar.md](00-ozet-ve-karar.md) | Bugünkü durum, ana kararlar, stack, karar geçmişi, kapsam dışı bırakılanlar |
| [03-tasarim-ui-ux.md](03-tasarim-ui-ux.md) | Terminal Editorial yönü, tipografi, nötr palet, token sözleşmesi, marka paketi, erişilebilirlik |
| [04-i18n.md](04-i18n.md) | `app/[lang]` + next-intl, yol tablosu, `translationKey`, 308 tabloları |
| [05-backend-icerik-ve-servisler.md](05-backend-icerik-ve-servisler.md) | Velite içerik modeli, contact formu savunması, Mailcow SMTP, Systems paneli, Umami |
| [06-devops-ve-deploy.md](06-devops-ve-deploy.md) | Dockerfile, CI, Coolify, Cloudflare ve Traefik kararları, env katmanları, dallanma ve sürüm akışı |
| [07-seo-ve-metadata.md](07-seo-ve-metadata.md) | `generateMetadata`, canonical/hreflang/x-default, sitemap, robots, JSON-LD, OG kartları, RSS |
| [08-icerik-stratejisi.md](08-icerik-stratejisi.md) | Case study formatı, blog ve not politikası, sertifika sunumu, içerik kontrol listesi |
| [09-guvenlik.md](09-guvenlik.md) | Güvenlik başlıkları ve CSP, env sırları, Cloudflare güven sınırı, bakım otomasyonu |
| [11-acik-isler.md](11-acik-isler.md) | Kapanmamış işler: teslimatlar, panel adımları, canlı doğrulamalar, kabul edilmiş teknik borç |
| [gelistirici-rehberi.md](gelistirici-rehberi.md) | Betikler, ortam değişkenleri, dağıtım, sürüm akışı, içerik ekleme |
| [trust-maintenance-checklist.md](trust-maintenance-checklist.md) | Güven sinyallerinin bakım ritmi |
| [deploy/](deploy/) | Panel checklist'leri: Coolify, Cloudflare, Traefik/origin, Mailcow SMTP |
| [runbooks/infrastructure.md](runbooks/infrastructure.md) | Uptime Kuma, Umami, ortam değişkenleri, bakım ritmi |

Numaralar dosya kimliğidir, sıra değil; kaynak koddaki referanslar bu adları
kullandığı için boşluklar (01, 02, 10) doldurulmaz.

## Nasıl güncellenir

- Karar değişirse ilgili dosya ve `00-ozet-ve-karar.md`'deki kararlar tablosu
  birlikte güncellenir; yön değiştiren karar "Karar geçmişi" tablosuna bir
  satır ekler. Gövde metni yalnızca güncel durumu anlatır.
- Kapanan iş `11-acik-isler.md`'den silinir.
- `npm run verify:docs` domain yönü, locale şeması ve deploy checklist'lerinin
  yayınlanan davranışla uyumunu CI'da denetler; dosya yeniden adlandırılırken
  `scripts/verify-docs.mjs` de güncellenir.
