# İçerik Stratejisi

Durum: Uygulandı · Güncelleme: 2026-12-21 · Kapsam: dogancanyildiz.com

İçeriğin tek kaynağı depo: `content/` (projeler, yazılar, notlar),
`src/content/profile.ts` (biyografi, deneyim, eğitim, sertifikalar,
konuşmalar), `messages/*.json` (sayfa metinleri).

## Kararlar

1. **Omurga case study.** Derin case study'ler + ince bir altyapı vitrini
   (Systems paneli) + düşük hacimli blog + kısa notlar.
2. **Placeholder yok.** Görseli olmayan proje görsel kapak almaz; listede
   yalnızca proje adı ve stack'ten oluşan metin kapağı görünür. CSS gradyan,
   stok görsel, mockup ve köşeli parantezli yer tutucu metin yayına çıkmaz.
3. **Blog TR-first.** Yazılar önce Türkçe yazılır, uygun olanlar çevrilir.
   Çekirdek sayfalar iki dilde eksiksiz; tek dilli yazı serbest ve diğer dilin
   sitemap/hreflang'ına girmez.
4. **Notlar** (`/notlar`): yazıdan kısa, her biri depoda belgelenmiş tek bir
   karara dayanan teknik not; uydurma deneyim yok. Kategoriye göre gruplu
   (`src/lib/note-categories.ts`), her not "Aklında kalsın" listesi taşır,
   varsa kavram tanımları ve kaynaklarla; konusu bir yazıyla örtüşüyorsa ona
   bağlanır.
5. **Konuşmalar** Hakkımda içinde medyasız kompakt blok (etkinlik · konu ·
   tarih); veri boşken render edilmez.
6. **Sertifikalar** Hakkımda içinde; CAPT önde, kalanı verene göre gruplu,
   katılım rozetleri ayrı başlıkta; rozet, veriliş
   tarihi, varsa kimlik ve `verifyUrl`. Doğrulama linki olmayan kayıt listede
   kalır, eksiklik için özür metni yazılmaz. Anahtar kelimeler verenin kendi
   etiketlerinden seçilir (Credly, sertifika metni), yeniden yazılmaz; iki
   dilde en çok altı.
7. **Eğitim ve dil çerçevelemesi.** Harp Okulu satırı "(not completed)"
   ifadesi olmadan, yıl aralığı ve program adıyla nötr; CEFR seviyesi sitede
   yok.
8. **CV:** `public/cv/dogancanyildiz-cv-tr.pdf` ve `dogancanyildiz-cv-en.pdf`.
   Hakkımda'da sayfanın dili birincil düğme; dosyası olmayan dil render
   edilmez (`src/lib/cv.ts`).

Gerekçe: işe alımcılar repo yanında çalışan demo görmek istiyor ve az sayıda derin
case study düz listeden ikna edici; site başvuru hunisi değil kanıt katmanı.
Temsili ekran görüntüsü ve placeholder dürüstlük problemi olduğu için
reddedildi.

## Case study formatı

1. **Mono künye (4 hücre):** Rol / Stack / Yıl / Sonuç. Sonuç ölçülebilir
   ifade, ölçüm yoksa somut kapsam cümlesi.
2. **Gövde sırası:** ne yaptım -> neden böyle kurgulandı -> sonuç veya ne
   öğrendim.
3. **Görsel:** gerçek ekran görüntüsü, yoksa metin kapağı.
4. **Canlı link:** varsa künyenin altında; yoksa alan boş, "coming soon"
   yazılmaz.
5. **Ton:** ilk şahıs, somut fiil, ölçülebilir sonuç; pazarlama dili yok.
   Yıllar ve teknoloji yığınları herkese açık repolarla doğrulanır.

## İçerik kontrol listesi

Yeni içerik veya sertifika eklerken:

- Case study'de künye alanları dolu, `translationKey` iki dilde aynı.
- Kapaklı projede `coverAlt` var (`tests/content-layer.test.ts`).
- Yazı etiketi `POST_TAGS` listesinde ve iki dilin `tags` mesajlarında.
- Etiketler iki dilde ayrı kalır (`guvenlik`/`security`, sahibin kararı,
  2026-12-23); etiket sayfasında dil değiştirici diğer dilin yazılar köküne gider.
- İngilizce içerikte iç link `/en` ön eki almaz (`/blog/...`), ön eki site ekler.
- Sertifika rozeti `public/images/badges/` altında, veri katmanındaki boyut
  dosyanın boyutuyla aynı (`tests/profile.test.ts`).
- Her sertifikada iki dilde eşit sayıda, en çok altı anahtar kelime
  (`withCheckedCertificates` build'i düşürüyor).
- Okul amblemi `public/images/schools/` altında, kaynağı ve lisansı aynı
  klasörün `README.md`'sinde.
- `tests/no-template-residue.test.ts` şablon kalıntısını (Alex Chen,
  `example.com` vb.) `src`, `content`, `messages`, `public` ve
  `.env.example`'da kilitliyor.
- `npm run verify:links` canlı demo ve doğrulama linklerini haftalık
  workflow'da kontrol ediyor.

Bakım ritmi: [trust-maintenance-checklist.md](./trust-maintenance-checklist.md).

## Otomatik SEO, GEO ve AEO kontrolü

`velite build` her içerik dosyasını `src/lib/content-seo.ts` ile denetler;
taslaklar kapsam dışıdır.

- **Derlemeyi durdurur:** `summary` 70-160 karakter dışındaysa (meta
  description'dır), aynı dilde tekrar ediyorsa ya da gövdede en az iki `##`
  bölümü yoksa.
- **Yalnız uyarır (`[seo]` satırı):** 60 karakteri aşan başlık, site içi link
  yokluğu, kaynaksız not, `coverAlt`'sız kapak, eksik çeviri.

Statik sayfaların açıklamalarını aynı sınırla `tests/seo/content-seo.test.ts`
tutar. Eşikler arama sonucundaki kesilmeye göre seçildi, bir sıralama kuralı
değildir.

## Riskler ve tripwire'lar

- **Blog sürdürülebilirliği.** İki ay üst üste yeni yazı ya da not gelmezse
  hedef gözden geçirilir.
- **Kapak eksikliği ikna gücünü düşürüyor.** Beş proje görsel kapak
  bekliyor ([11-acik-isler.md](./11-acik-isler.md)).
- **Altyapı vitrini sınırı.** Panelde yalnızca takma ad, durum, build bilgisi
  ve public status linki; hostname, port ve iç topoloji gösterilmez.

## İlgili dokümanlar

- [05-backend-icerik-ve-servisler.md](./05-backend-icerik-ve-servisler.md) - Velite şeması
- [07-seo-ve-metadata.md](./07-seo-ve-metadata.md) - JSON-LD, hreflang
- [11-acik-isler.md](./11-acik-isler.md) - bekleyen teslimatlar

## Kaynaklar

- https://slategit.com/blog/how-many-projects-to-feature-on-a-developer-portfolio
- https://dev.to/abpanic/how-to-add-a-credly-badge-page-to-your-site-cbo
