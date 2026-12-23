# Backend, İçerik Pipeline ve Servisler

Durum: Uygulandı · Güncelleme: 2026-12-21 · Kapsam: dogancanyildiz.com

Ortak kısıt tek Coolify container'ı: in-memory rate limit, build zamanında MDX
derlemesi ve sunucu tarafında önbellekli okunan bir durum paneli bundan
çıkıyor. Veritabanı veya CMS yok.

## 1. İçerik pipeline'ı: Velite

İçerik git tabanlı MDX'ten build zamanında Velite ile derleniyor (exact pin
`0.4.0`). Klasör düzeni `content/{projects,blog,notes}/{en,tr}/<slug>.mdx`;
`locale` dosya yolundan türetiliyor. Şema ve zorunlu alanlar
`velite.config.ts`'te, ekleme adımları
[gelistirici-rehberi.md](./gelistirici-rehberi.md)'de.

MDX dışındaki içerik kaynakları:

- `src/content/profile.ts`: biyografi, deneyim, eğitim, sertifikalar,
  konuşmalar. `src/content/testimonials.ts`: referanslar.
- `messages/*.json`: arayüz metinleri; Hizmetler ve Kurulum sayfalarının
  metinleri de burada (`services`, `setup`).
- `CHANGELOG.md`: `/degisiklikler` sayfası onu build sırasında okuyor
  (`src/lib/changelog.ts`, yalnızca Features ve Fixes). Bu yüzden
  `.dockerignore`'daki `!CHANGELOG.md` istisnası şart.

**Neden Velite.** Turbopack'te `@next/mdx`'e fonksiyon tipinde remark/rehype
eklentisi geçirilemiyor (shiki, `rehype-slug` gibi). Velite MDX'i kendi Node
pipeline'ında derliyor, Zod şemasından TS tipi üretiyor; Contentlayer'ın
aktif geliştirilen yerine geçeni. Keystatic, Payload ve Directus tek yazarlı
site için orantısız.

### Şema kuralları

- **`translationKey` (zorunlu):** içeriğin dilden bağımsız kimliği. Dil
  değiştirici, sitemap, hreflang, feed guid ve JSON-LD çeviri eşlemesi bunun
  üzerinden kuruluyor; her çeviri kendi dilindeki slug'ı taşıyabiliyor.
- **`legacySlugs` (proje ve yazıda, opsiyonel):** bu dilde daha önce
  yayınlanmış slug'lar; `src/i18n/legacy-paths.ts`'teki 308 tablosunu
  `tests/i18n/legacy-paths.test.ts` üzerinden besliyor.
- **`prepare` doğrulaması build'i düşürüyor:** `(locale, slug)` ve
  `(locale, translationKey)` benzersiz olmalı, `legacySlugs` yaşayan bir
  slug'la çakışmamalı. `npm run build:content` bu yüzden bir kapı.
- `links.live` / `links.repo`, sertifika `verifyUrl` ve not `sources` yalnızca
  `https://` kabul ediyor.
- **Yazı etiketleri** `src/lib/post-tags.ts`'teki `POST_TAGS` listesinden;
  etiket sayfası `/yazilar/etiket/<tag>`.
- **Notlar:** `title`, `slug`, `translationKey`, `summary`, `category`
  (`src/lib/note-categories.ts`), `date`, isteğe bağlı `updated`, en az bir
  `takeaways` maddesi ("Aklında kalsın"), isteğe bağlı `terms` ve `sources`,
  `draft`. `legacySlugs` yok. Detay sayfası `TechArticle` JSON-LD'si
  yayınlıyor; notlar RSS'e girmiyor.
- **Fallback yok:** çevirisi olmayan `translationKey` diğer dilin rotalarına,
  sitemap'ine ve hreflang'ına girmiyor.

Kelime sayımı Unicode (`\p{L}\p{N}`, 265 wpm); Velite'ın varsayılanı
`/[a-zA-Z]+/` TR okuma süresini ve `wordCount`'u şişiriyordu.

## 2. Contact formu: Mailcow SMTP + katmanlı savunma

**Gönderim.** Sahibinin Mailcow sunucusundan SMTP ile (`src/lib/mailer.ts`,
nodemailer, 587 STARTTLS zorunlu). DKIM/SPF Mailcow'da. 504 sonrası tekrar
deneme çift posta üretebilir; alıcı sahibin kendisi olduğu için kabul edildi.
Kurulum: [deploy/mailcow-smtp.md](./deploy/mailcow-smtp.md).

**Savunma katmanları.** Hiçbiri diğerinin yerine geçmiyor:

1. **Sunucu tarafı honeypot.** `extra_field` `undefined`/`null` dışında her
   değerde tuzak sayılıyor. İstek 200 dönüyor, posta gitmiyor, satır
   loglanıyor.
2. **IP bazlı in-memory sliding window** (`src/lib/rate-limit.ts`).
   Çözümlenmiş IP için 5 istek / 10 dakika, paylaşılan `unknown` anahtarı
   için 30 / 10 dakika, `maxKeys` ile tahliye. Anahtar `CF-Connecting-IP`
   yalnızca `TRUST_CF_CONNECTING_IP=true` iken (canlıda açık); değilse
   `X-Forwarded-For`'un son hop'u (soldaki hop'lar sahtelenebilir). IP canonical forma getiriliyor.
3. **Uzunluk ve taşıma kontrolleri.** `name<=100`, `email<=200`,
   `message<=5000`; `src/lib/request-body.ts` `Content-Length`'i erken ve
   gövde okunurken gerçek byte'ı sayıyor (413). `Content-Type:
   application/json` zorunlu (415), `Origin` `NEXT_PUBLIC_SITE_URL` ile birebir
   eşleşmeli (403), bilinmeyen alan 400.
4. **Başlık hijyeni.** `name`/`email` CR/LF ve C0 kontrol karakterinde
   reddediliyor; e-posta regex'i adres listesi ayraçlarını (virgül, noktalı
   virgül, açı parantezi) reddediyor, `Reply-To`'ya iki adres giremiyor.

**Sözleşme.** Gövde `name`, `email`, `topic`, `message` ve honeypot alanı;
`topic` kapalı küme (`web`, `devops`, `security`, `other`) ve konu satırını
türetiyor. Yanıtlarda `X-Request-Id`, `X-RateLimit-Limit`,
`X-RateLimit-Remaining`; 429'da `Retry-After`; SMTP çağrısı 10 saniye zaman
aşımı (504). 400 gövdesi hatalı alanı `field` ile adlandırıyor. Loglar satır
başına tek JSON (`src/lib/log.ts`); mesaj gövdesi ve ziyaretçi adresi hiçbir
satıra girmiyor, sağlayıcı hatası kod adıyla (`EAUTH`, `ECONNECTION`, `ETLS`)
loglanıyor.

**Turnstile ertelendi (YAGNI).** Kanıtlanmış spam yokken üçüncü taraf
bağımlılığı eklenmiyor; doğrulama seam'i route'ta açık.

## 3. Systems paneli ve izleme

İzleme Uptime Kuma'da (`uptime.dravcore.com`). `src/lib/status-page.ts`
Kuma'nın herkese açık iki JSON ucunu (`/api/status-page/<slug>` ve
`/api/status-page/heartbeat/<slug>`) sunucu tarafında, 60 saniyelik ISR ve 4
saniyelik zaman aşımıyla okur; `live-status.tsx` durum noktası, 24 saatlik
uptime ve son 40 kontrolü basar. Tarayıcıdan istek gitmediği için CSP
genişlemedi; Kuma'nın `msg` alanı zod sınırında atılır. Kuma erişilemezse
hücre yalnızca linke düşer. `NEXT_PUBLIC_STATUS_URL` boşken sayfa tamamen
statik; doluyken ana sayfa 60 saniyede bir yeniden üretilir ve commit hücresi
Coolify'ın çalışma anında verdiği `SOURCE_COMMIT`'i gösterir
(`src/lib/build-info.ts`).

**Sızıntı kuralı.** Panel ve public status sayfası hiçbir zaman hostname,
port, iç servis adresi, IP veya Coolify UI adresi göstermez.

`/api/health` Coolify'ın sağlık kontrolü için: `{ status, checks: { content,
mail }, timestamp }`; mail env'i eksikse `degraded`, HTTP her durumda 200
(container eksik posta değişkeni yüzünden yeniden başlamasın). Kuma keyword
monitörü gövdedeki `"status":"ok"` metnine bakar.

## 4. Ölçüm: merkezi Umami

Sahibinin merkezi Umami kurulumu (`umami.dravcore.com`); bu site orada bir
website kaydı. Koddaki iz izinli origin (`src/lib/analytics.ts`
`UMAMI_ORIGIN`) ve CSP. `data-domains="www.dogancanyildiz.com"` başka
host'ların bu kayda veri yazmasını engelliyor. Tracker çerezsiz ve IP
saklamıyor, izin beklemeden yükleniyor; özel olaylar
`src/lib/analytics-events.ts`'te.

## Riskler ve tripwire'lar

- **In-memory rate limit kalıcı değil:** her deploy/restart'ta sıfırlanır.
  Ölçek büyürse Redis.
- **Velite 0.x:** sürüm değişikliği lockfile ile birlikte commit edilir.
- **MDX güven sınırı:** MDX gövdeleri sanitize edilmiyor; `content/`'e yazma
  yetkisi build sunucusunda kod çalıştırma yetkisi. Dışarıdan gelen içerik
  PR'ında JSX, `export`, `import` elle okunur.
- **Posta env'leri:** `CONTACT_EMAIL` ve `FROM_EMAIL` prod'da zorunlu;
  `src/instrumentation.ts` eksikliği açılışta JSON hata satırıyla bildiriyor,
  `/api/health` `degraded` dönüyor.
- **Aynı sunucu körlüğü:** Kuma izlediği altyapıda; harici prob açık iş
  ([11-acik-isler.md](./11-acik-isler.md)).

## İlgili dokümanlar

- [04-i18n.md](./04-i18n.md) - `translationKey`, fallback yok politikası
- [06-devops-ve-deploy.md](./06-devops-ve-deploy.md) - env katmanları, Coolify
- [09-guvenlik.md](./09-guvenlik.md) - contact sertleştirmesinin güvenlik gerekçesi
- [deploy/mailcow-smtp.md](./deploy/mailcow-smtp.md), [runbooks/infrastructure.md](./runbooks/infrastructure.md)

## Kaynaklar

- https://velite.js.org/guide/introduction
- https://openalternative.co/compare/gatus/vs/uptime-kuma
