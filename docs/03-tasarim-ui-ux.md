# Tasarım Yönü, UI/UX ve Frontend

Durum: Uygulandı · Güncelleme: 2026-12-26 · Kapsam: dogancanyildiz.com

## Kararlar

1. **Yön: Terminal Editorial.** Nötr zemin, rol tabanlı üç fontlu tipografi,
   tek sütun editoryal omurga, minimum hareket. Bento grid kullanılmaz
   (mobilde hiyerarşiyi çökertiyor); altyapı vitrini tek bir Systems
   bölümü. Blog okuma ölçüleri 66ch, 1.6 satır yüksekliği, 18-20px gövde.
2. **Tipografi:** Geist Sans Variable gövde ve başlıklarda, Geist Mono veri
   katmanında (yıl, stack etiketi, commit SHA, sertifika kimliği), Instrument
   Serif yalnızca blockquote ve OG kartında. Hepsi `src/fonts/` altındaki
   woff2'lerden `next/font/local` ile, `latin` + `latin-ext` ayrı yükleyiciyle.
3. **Palet:** nötr gri/siyah-beyaz zemin; yeşil yalnız link ve hover, focus
   ring, birincil eylem ve "çalışıyor" durumu için (marka işareti ayrı).
   Dekoratif ikon, onay işareti, adım numarası ve seçili öğe nötr. Teknoloji ve marka simgeleri her yerde tek renk
   (`currentColor`; `src/components/ui/tech-mark.tsx`, `brand-icon.tsx`).
4. **Layout:** ana sayfa `Hero` -> seçili projeler -> `ExperienceSummary` ->
   `SkillsStrip` -> son yazılar -> `Systems` -> `ContactCta`. Container
   `max-w-6xl` (`.page-shell`).
5. **Projeler:** ilk proje tam genişlik kapakla öne çıkar, kalanı kart
   listesi: sağda (lg altında üstte) kapak slotu, teknolojiler yalnız metin
   (`project-list.tsx`). Ekran görüntüsü olmayan projenin kapağı projeye özgü
   çizgisel motif (`project-motif-cover.tsx`). Ana sayfadaki `SkillsStrip`,
   "Tech stack" görünümünün statik özetidir. Liste yıla göre gruplu, numara
   gruplar boyunca sürüyor. "Tech stack" görünümü aynı sayfada
   (`?gorunum=stack`, `?view=stack`); sayfa statik kalsın diye sorgu
   `useSearchParams` ile Suspense altında okunuyor (`projects-views.tsx`).
   Detay sayfasının künyesi ortak başlıkta: rol ve yıl üst satırda, sonuç,
   teknolojiler ve bağlantılar özetin altında.
6. **Hareket:** JS animasyon katmanı yok. Yalnızca imleç yanıp sönmesi ve
   kalıp açılışı gibi küçük CSS animasyonları ve listeden proje sayfasına
   kapak geçişi (React `<ViewTransition>`), hepsi `prefers-reduced-motion`
   altında kapanıyor.
7. **Erişilebilirlik:** WCAG 2.2 SC 2.5.8 tabanı (24x24 CSS px; kontroller ve
   metin bağlantıları 44px `.tap-target`), form durum mesajlarında
   `role="alert"` / `role="status"`, solid aksan + 2px offset focus ring, dış
   linklerde yeni sekme ipucu (`new-tab-hint.tsx`).

Nötr token değerleri (kontrast hesaplandı, hepsi AA üstü):

| Rol | Dark | Light | Kontrast |
| --- | --- | --- | --- |
| Zemin | #0a0c0f | #f9fafb | - |
| Yüzey / kart | #14171b | #ffffff | - |
| Metin | #f1f3f4 | #14181c | - |
| Muted | #999fa6 | #60656b | 7.32:1 / 5.62:1 |
| Aksan (link/focus/up) | #4fcc8d | #007041 | 9.67:1 / 5.96:1 |

## Uygulama

### Token sözleşmesi

`--border` yalnızca dekoratif hairline (ayırıcı, pill kenarı, kod bloğu
çerçevesi); `--border-strong` bir kontrolün kendi sınırını çizdiği her yer
(outline buton, tema düğmesi, dil değiştirici); `--input-border` form alanları
için alias. İki temada da zemine karşı en az 3:1 (WCAG 1.4.11).
`tests/design-tokens.test.ts` kontrastı oklch'ten hesaplayıp assert ediyor ve
`globals.css`'te tanımlı her özel sınıfın `src/` altında kullanıldığını
doğruluyor (ölü CSS testi). Etiket tipografisi iki kademeli: bölüm etiketi
`.eyebrow` 0.8125rem/0.12em, satır içi etiketler (`.meta-label`, `.tag-pill`)
0.75rem/0.1em.

Link tarifleri `globals.css`'te, yerine göre: cümle içinde `.link-text`, tek
başına duran eylem `.link-action` (+ `.tap-target`), link olan değer (sürüm,
hash, tarih) `.link-value`, gezinme `.link-nav`, etiket biçimli link `.tag-pill`
ile birlikte `.tag-link`. "Seçili" görünümü tek: `.link-nav[aria-current]`,
metin rengi ve 2px alt çizgi. Köşe yarıçapı: hap ve düğme `full`, panel `2xl`,
form alanı `xl`, simge düğmesi `md`. Yazı boyutu Tailwind ölçeğinden seçilir,
bileşende `text-[...]` yazılmaz.

Tailwind kaynak taraması `source("../")` ile `src/`'ye kısıtlı; aksi halde
dokümanlarda ve testlerde geçen emekli sınıf adları derlenen CSS'e girer.

### Marka paketi

Kaynak: Figma "DCY Kişisel Marka", sayfa "01 · Logo". Vektörler oradan birebir
alınır, kodda yeniden çizilmez.

- **Kurallar:** yatay alanda ana logo, kare alanda monogram; çevresinde en az
  imleç genişliği kadar boşluk; logoda yeşil yalnız imleçte; imleç yalnız site
  başlığında yanıp söner. Renkler: mürekkep #16181B, kağıt #F2F3F5, zemin
  #0A0C0F, yeşil #007041 (açık) ve #4FCC8D (koyu). Sitede harfler temanın metin
  rengini alır.
- **Ana logo** (`src/components/brand/brand-mark.tsx`): dar, kalın DCY ve
  sağında harflerle aynı boyda dolu dikdörtgen imleç (296:100). Harfler path,
  font yüklenmeden okunuyor. Tek bileşen iki temayı karşılıyor: harfler
  `currentColor`, imleç `fill-primary`.
- **Lockup** (`brand-lockup.tsx`): logo + ince dikey ayırıcı + isim + yeşil
  mono tagline; Figma oranlarının 24px logoya ölçeklenmiş hali. 512px altında
  yalnızca logo, isim `sr-only` kopyada.
  Header'da yeşil blok imleç gibi yanıp sönüyor (1.06s step-end,
  `prefers-reduced-motion` açıkken sabit); footer'da sabit.
- **Header kontrolleri düz:** dil değiştirici kapsül değil, TR önce, aktif dil
  ortak "seçili" görünümünde (nötr alt çizgi). Mobil menüde ayrı başlık satırı
  yok, kapatma düğmesi menü düğmesinin yerinde; sekiz profil simgesi 4x2.
- **Statik ikonlar:** `src/app/favicon.ico` (16/32/48), `icon.png` (192),
  `apple-icon.png` (180): koyu zeminde monogram (üstte DC, altta Y ve kare).
  Apple ikonu opak ve köşesiz (iOS saydam ikonu beyaza bindiriyor, köşeyi
  kendisi yuvarlıyor).
- **Marka kiti sayfası** (`/marka`, `/en/brand`, yalnız altbilgiden bağlı):
  bölümler Figma "01 · Logo" sırasında, her sürüm kendi sabit zemininde
  (tema tokenı değil). Dosyalar `public/brand/dcy-<tür>-<sürüm>.{svg,png}`:
  SVG Figma dışa aktarımının zeminsiz hali, PNG ondan üretilen şeffaf kopya
  (yatay 2048px, monogram ve ikon 1024px genişlik). İsimli kullanımda yazı
  eğridir. Logo Figma'da değişirse ikisi birlikte yenilenir.
- **OG kartı** (`src/lib/seo/og-layout.tsx`): sol üstte yeşil Geist Mono
  prompt satırı, ortada sayfa başlığı, sol altta isim ve unvan, isim
  satırının sağında ana logo, arkada düşük kontrastlı filigran. Bütün OG rotaları aynı düzeni çağırıyor.

### Sayfa parçaları

- **Detay başlığı** (`content/article-header.tsx`): yazı, not ve proje tek
  sırayı paylaşıyor: sayfa yolu, üst bilgi satırı, başlık, özet, etiketler ve
  eylemler. Türün kendi alanları üst bilgi satırına ve özetin altına giriyor.
- **Okuma sütunu ve içindekiler** (`content/article-body.tsx`): gövde ve
  altındaki kutular aynı 66ch sütununda. `lg` ve üstünde, en az üç h2 varsa
  sağda yapışkan içindekiler; altında gizli. Liste derlemede velite `s.toc()`
  ile çıkıyor, istemci JS'i yok; id'lerin `rehype-slug` ile aynı kaldığını
  `tests/content-schema.test.ts` doğruluyor.
- **Paylaş bloğu** (`share-card.tsx`): yazı ve proje sayfalarının sonunda,
  `ContactCta`'dan önce. Sayfanın kendi OG kartını, X/LinkedIn/WhatsApp/
  e-posta bağlantılarını ve "bağlantıyı kopyala" düğmesini gösteriyor; sonuç
  `role="status"` bölgesinde duyuruluyor, pano yoksa kurtarma yolu düğmenin
  yanındaki mono URL.
- **Sertifikalar** (`certificate-list.tsx`): `featured` kayıt (CAPT) belge
  görseliyle geniş kartta, değerlendirilen rozetler veren başlığı altında kart
  ızgarasında (`sm` iki, `lg` dört sütun, rozet 96px), katılım rozetleri en
  altta ayrı ve kartsız. Karttaki tek bağlantı "Doğrula". Görsel tıklanınca platformun `<dialog>`'u ile büyüyor
  (`showModal()`); dışarı tıklayınca kapanma ve `body` kaydırma kilidi elle
  yazılı, kilit `close` olayına bağlı değil (Chrome Escape sonrası olayı
  göndermeyebiliyor). Eğitim, başlangıcı en yeni olandan eskiye zaman çizgisi;
  okul amblemi iki temada da beyaz zeminli kutuda.
- **Hizmetler** (`/hizmetler`): `PageHeader` + `ServicesSubnav`, SSS
  bölümü yerel `<details>` ile, dört grupta. Üç hizmet kartı subgrid ile hizalı,
  her hizmet gerçek işlere bağlanır, süreç ayrı panelde; güvenlik satılmadığı için kesik
  çizgili not, JSON-LD teklif listesinde de yok.
- **Ölçüm:** izin bandı yok; Umami çerezsiz. Tracker'ı
  `src/components/umami-script.tsx` basıyor, özel olay adları
  `src/lib/analytics-events.ts`'te (`cv-download`, `contact-submit`,
  `whatsapp-click`, `outbound-click`, `theme-toggle`, `locale-switch`).

## Riskler ve tripwire'lar

- **Google Fonts importu kabul edilmez.** `grep -rn "next/font/google" src`
  sıfır sonuç vermeli.
- **latin-ext unutulursa** TR sayfalarında ğ/İ/ı/ş fallback fonta düşer.
- **Instrument Serif tek ağırlıklı (400).** Yalnızca büyük display
  kullanımında; h3/h4 seviyesine indirilmez.
- **Yeşil artıkları.** PR'da `emerald`, `rgba(4,120,87` ve doğrudan hex renk
  taraması yapılır.
- **CSS scroll-driven animations** Firefox'ta bayrak arkasında; böyle
  özellikler `@supports` ile progressive enhancement olarak kurulur.
- **Kapak kuralı:** gerçek ekran görüntüsü olmayan projede görsel placeholder
  (gradyan, stok, mockup) kullanılmaz; yalnızca metin kapağı.

## İlgili dokümanlar

- [04-i18n.md](./04-i18n.md) - latin-ext, dil değiştirici
- [07-seo-ve-metadata.md](./07-seo-ve-metadata.md) - OG kartının metadata tarafı
- [08-icerik-stratejisi.md](./08-icerik-stratejisi.md) - kapak kuralı, sertifika içeriği

## Kaynaklar

- https://nextjs.org/docs/app/api-reference/components/font
- https://github.com/vercel/next.js/issues/91653
- https://www.levelaccess.com/blog/wcag-2-2-aa-summary-and-checklist-for-website-owners/
- https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scroll-driven_animations
