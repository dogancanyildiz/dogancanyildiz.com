# DevOps, Docker, Coolify ve Deploy Hattı

Durum: Uygulandı, canlıda · Güncelleme: 2026-12-21 · Kapsam: dogancanyildiz.com

## Kararlar

### 1. Build yolu: Coolify GitHub App + git tabanlı Dockerfile

Coolify `production` dalını GitHub App webhook'uyla çekiyor (dalı `main`'in CI'ı
geçince `publish` job'ı ilerletir, elle commit atılmaz) ve Dockerfile build pack ile
sunucu üstünde build alıyor; ayrı build sunucusu yok. Preview Deployments
kapalı (tek geliştirici, her PR CI'dan geçiyor). Elenen yollar: GHCR image +
pull (gelecekteki yükseltme kapısı), Nixpacks (aktif geliştirilmiyor),
docker-compose build pack (zero-downtime rolling update'i kapatıyor). Seçilen
yol rolling update'in dört koşulunu da karşılıyor: health check geçiyor,
varsayılan konteyner adları, host port mapping yok, compose yok.

### 2. Dockerfile: deps -> builder -> runner

`node:24-alpine`, digest'e pinli. `deps` bağımlılıkları kuruyor, `builder`
içerik derlemesi + `next build` çalıştırıyor, `runner` yalnızca
`.next/standalone`, `.next/static` ve `public`'i `node` kullanıcısına kopyalayıp
`node server.js` çalıştırıyor.

- **`NEXT_PUBLIC_SITE_URL` ARG'ının varsayılanı yok.** Unutulursa build
  `/robots.txt` prerender'ında `resolveSiteUrl` ile düşer; yanlış URL'in
  imaja sessizce gömülmesini önlüyor. `NEXT_PUBLIC_BUILD_SHA` boşsa
  commit çalışma anındaki `SOURCE_COMMIT`'ten okunuyor (Coolify onu
  varsayılan olarak build'e geçirmez), `NEXT_PUBLIC_BUILD_DATE` boşsa build
  anına düşüyor; `NEXT_PUBLIC_STATUS_URL` ve Umami ARG'ları boş kalabilir.
- **`HEALTHCHECK` node'un yerleşik `fetch`'i ile;** `node:24-alpine`'da curl
  yok (`coollabsio/coolify#7500`).
- **`npm ci --ignore-scripts` + beş paketin `npm rebuild`'i** (`sharp`,
  `esbuild`, `@swc/core`, `unrs-resolver`, `@parcel/watcher`); aynı desen
  `ci.yml` ve `links.yml`'de, install-script yüzeyini daraltıyor.

`.dockerignore` `.local/`'ı dışlıyor (`.gitignore` build context'i
etkilemez). `docs`/`*.md` deseni kök seviyeyle sınırlı, recursive desen
`content/**`'u da düşürürdü; `!CHANGELOG.md` istisnası `/degisiklikler` için
şart.

### 3. GitHub Actions: kapı, deploy değil

CI image push etmiyor ve deploy tetiklemiyor. İş akışları:

| Dosya | Ne yapar |
| --- | --- |
| `ci.yml` | `Quality checks` ve `Docker image` job'ları, `dev` ve `main`'de PR ve push |
| `codeql.yml` | `CodeQL analysis`, PR'larda ve haftalık |
| `release.yml` | `main`'de CI yeşil bitince tag + GitHub Release + sync PR |
| `indexnow.yml` | `main`'de CI yeşil bitince bekleyip IndexNow'a canlı sitemap'i bildirir |
| `links.yml` | Haftalık canlı link denetimi (`verify:links`), merge kapısı değil |

- **`Quality checks`:** `npm ci`, dependency review (PR'larda, high şiddette
  durdurur), `build:content`, lint, typecheck, coverage'lı vitest,
  `verify:docs`, build, `verify:routes`, prettier,
  `npm audit --omit=dev --audit-level=high`.
- **`Docker image`:** hadolint, Buildx build (push yok), imaj çalıştırılıp
  `Healthcheck` tanımı ve `healthy` durumu doğrulanıyor, `/api/health`
  dışarıdan yoklanıyor.

Tüm action'lar commit SHA'sına pinli. Job adları branch protection'a bağlı,
yeniden adlandırılmaz.

### 4. Env katmanları

Coolify'da Build ve Runtime ayrımı karıştırılırsa ya sır imaja sızar ya da
public değer boş kalır.

| Değişken | Katman | Neden |
| --- | --- | --- |
| `NEXT_PUBLIC_*` (SITE_URL, BUILD_SHA, BUILD_DATE, STATUS_URL) | Build | Client bundle'a build'de gömülüyor |
| `UMAMI_SCRIPT_URL`, `UMAMI_WEBSITE_ID` | Build | Layout prerender ediliyor |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASSWORD` | Runtime | Sır; Build işaretlenirse imaja ve loglara sızar |
| `CONTACT_EMAIL`, `FROM_EMAIL` | Runtime | Yalnızca sunucu tarafında |
| `TRUST_CF_CONNECTING_IP` | Runtime | Kodda varsayılan `false`, canlıda `true` (2026-09-05) |
| `CSP_REPORT_ONLY` | Build ve Runtime, geçici | Tek bir ölçüm deploy'u için |

Tam açıklamalar `.env.example` ve
[gelistirici-rehberi.md](./gelistirici-rehberi.md)'de.

### 5. Domain ve edge

- **Tek alan adı `dogancanyildiz.com`, kanonik host `www`.**
  `NEXT_PUBLIC_SITE_URL`, sitemap, robots, JSON-LD kimlikleri ve security.txt
  www'ye sabit. İkinci alan adı kapsam dışı.
- **Apex -> www:** Cloudflare `apex to www` Redirect Rule'u 301 ile edge'de
  bitiriyor; Coolify'ın "Redirect to www" ayarı (Traefik, 307) aynı yönde
  yedek katman. Ters kombinasyon ("Redirect to non-www" + edge'de apex to
  www) sonsuz döngü üretir.
- **Host tabanlı yönlendirme uygulama kodunda çözülmez;** edge/proxy işi.

### 6. Cloudflare proxied mod

DNS Cloudflare'da, proxied, SSL modu Full (strict).

- **Gerçek ziyaretçi IP'si `CF-Connecting-IP`'de,** ama başlık taklit
  edilebilir; güveni aşağıdaki origin kilidi sağlar. Canlıda
  `TRUST_CF_CONNECTING_IP=true`.
- **Origin yalnızca Cloudflare'dan erişilebilir:** Hetzner Cloud Firewall'da
  80/443 yalnızca Cloudflare aralıklarına açık (2026-09-05). `DOCKER-USER`
  alternatif olarak checklist'te; ufw tek başına yetmez, Docker'ın DNAT'ı
  FORWARD zincirinden geçiyor.
- **Traefik router adları uydurulmaz.** Coolify adları uygulama UUID'sinden
  üretiyor (`https-0-<uuid>`); kuralsız bir isme yazılan `middlewares`
  etiketi sessizce yok sayılır (`coollabsio/coolify#9886`).
- **TLS:** origin sertifikası Traefik'in Let's Encrypt HTTP-01 akışıyla;
  edge'de Minimum TLS 1.2 ve CAA kaydı var.
- **Cache ve rate limiting:** `_next/static/*` ve statik görseller edge'de
  cache'leniyor; `/api/contact` için 10 saniyede 3 istek kuralı, uygulama içi
  limit iç katman.

Panel adımları: [deploy/cloudflare-kurulum.md](./deploy/cloudflare-kurulum.md),
[deploy/coolify-kurulum.md](./deploy/coolify-kurulum.md),
[deploy/traefik-ve-origin.md](./deploy/traefik-ve-origin.md).

### 7. Health check

Coolify UI'da Healthcheck açıksa Coolify kendi komutunu yazar ve Dockerfile'daki
`HEALTHCHECK`'i **ezer**. Alpine'da `localhost` önce `::1`'e çözülüyor, Next
standalone yalnızca `0.0.0.0` dinliyor; bu yüzden UI'da Host **`127.0.0.1`**
olmalı, yoksa rollout "unhealthy" ile iptal olur.

### 8. Yedek ve rollback

Coolify'ın tek tıkla rollback'i sunucudaki yerel imajlarla çalışıyor; git
tabanlı Dockerfile yolu bunu sağlıyor. GHCR'a geçilirse sabit git SHA tag
zorunlu. Coolify instance'ının kendi yedeği bu hattan bağımsız.

## Dallanma ve sürüm akışı

```
feature/*  --PR (squash)-->  dev  --PR (merge commit)-->  main  --CI yeşil-->  release.yml
```

`dev` varsayılan ve entegrasyon dalı; `main` yayınlanan durum, yalnızca
`dev`'den PR ile ilerler ve yalnızca sahibinin talimatıyla. `release.yml`
`main` üzerindeki CI'ın başarıyla bitmesini bekler (`workflow_run`), son `v*`
tag'inden bu yana commit'leri Conventional Commits'e göre sınıflandırır, tag ve
GitHub Release üretir, `package.json`, `package-lock.json` ve `CHANGELOG.md`
değişikliğini `release/sync-vX.Y.Z` dalından `dev`'e PR olarak açar.

| Commit tipi | Etki |
| --- | --- |
| `feat` | minor |
| `fix`, `perf`, `refactor` | patch |
| konuda `!:` veya gövdede `BREAKING CHANGE:` | major |
| `chore`, `docs`, `ci`, `test`, `style`, `build`, `content` | sürüm yok |

`1.0.0` sahibinin `workflow_dispatch` ile `version: 1.0.0` girmesiyle kesilir.
Yerelde `npm run release:check` kuru koşu yapar.

**Bilinen kısıtlar.** `GITHUB_TOKEN` ile açılan sync PR'ı CI tetiklemez;
`gh pr close` + `gh pr reopen` tetikler. "Allow GitHub Actions to create and
approve pull requests" kapalıysa sync PR adımı 403 ile düşer.

### Depo ayarları

`main` ve `dev` korumalı: PR zorunlu, `Quality checks`, `Docker image` ve
`CodeQL analysis` güncel dal üzerinde yeşil olmalı, force push ve dal silme
kapalı. Bir PR birleşince diğerleri BEHIND olur: `gh pr update-branch` +
`gh pr merge --auto` ile sırayla birleştirilir. Workflow varsayılan token'ı
salt okunur, izinler iş akışı başına `permissions` bloğunda. Tag koruması
eklenirse `github-actions[bot]` muaf tutulmalı.

## Riskler ve tripwire'lar

- **`output: "standalone"` eksikse** runner aşaması `.next/standalone`'u
  bulamaz.
- **Turbopack + standalone** (vercel/next.js#88844): harici native paket
  eklenirse `next build --webpack` denenir.
- **Coolify UI ayarları Dockerfile'ı eziyor;** Traefik label'ı eklemeden önce
  "Readonly labels" kapatılır, Coolify'ın ürettiği label'lar silinmez.
- **SSL modu Flexible'a düşerse** edge ile origin arası düz HTTP olur.
- **Docker build cache (~48 saat)** sık deploy edilmezse sıfırlanır; beklenen
  yavaşlama.

## İlgili dokümanlar

- [05-backend-icerik-ve-servisler.md](./05-backend-icerik-ve-servisler.md) - rate limit ve `CF-Connecting-IP`
- [09-guvenlik.md](./09-guvenlik.md) - güvenlik başlıkları, origin kilidi, bakım otomasyonu
- [deploy/](./deploy/), [runbooks/infrastructure.md](./runbooks/infrastructure.md)

## Kaynaklar

- https://coolify.io/docs/applications/build-packs/overview
- https://coolify.io/docs/knowledge-base/health-checks
- https://github.com/coollabsio/coolify/issues/7500
- https://coolify.io/docs/knowledge-base/proxy/traefik/custom-middlewares
- https://www.cloudflare.com/ips/
- https://doc.traefik.io/traefik/routing/entrypoints/#forwarded-headers
- https://github.com/vercel/next.js/issues/88844
