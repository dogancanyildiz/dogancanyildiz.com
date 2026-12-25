<div align="center">

# dogancanyildiz.com

**Uygulamayı ben yazıyorum, çalıştığı Linux sunucuyu da ben işletiyorum.**

Doğan Can YILDIZ'ın kişisel sitesi ve portfolyosu. Vercel yok: kendi sunucumda,
Coolify, Traefik ve Cloudflare arkasında yayında.

[![CI](https://github.com/dogancanyildiz/dogancanyildiz.com/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/dogancanyildiz/dogancanyildiz.com/actions/workflows/ci.yml)
[![CodeQL](https://github.com/dogancanyildiz/dogancanyildiz.com/actions/workflows/codeql.yml/badge.svg?branch=main)](https://github.com/dogancanyildiz/dogancanyildiz.com/actions/workflows/codeql.yml)
[![Son sürüm](https://img.shields.io/github/v/release/dogancanyildiz/dogancanyildiz.com?label=s%C3%BCr%C3%BCm)](https://github.com/dogancanyildiz/dogancanyildiz.com/releases/latest)
[![Lisans: MIT](https://img.shields.io/badge/lisans-MIT-blue.svg)](./LICENSE)

[**www.dogancanyildiz.com**](https://www.dogancanyildiz.com) · [English](https://www.dogancanyildiz.com/en) · [Geliştirici rehberi](./docs/gelistirici-rehberi.md)

![Ana sayfa](./.github/readme/ana-sayfa.png)

</div>

## Yığın

| Katman     | Seçim                                                   |
| ---------- | ------------------------------------------------------- |
| Çatı       | Next.js 16 App Router, React 19, `output: 'standalone'` |
| Arayüz     | Tailwind CSS 4, shadcn/ui, JS animasyon katmanı yok     |
| İçerik     | Velite ile MDX, iki dilde (TR kökte, EN `/en` altında)  |
| E-posta    | Kendi Mailcow sunucum, SMTP ile `/api/contact`          |
| Ölçüm      | Kendi sunucumda Umami, çerezsiz                         |
| Barındırma | Coolify'ın ürettiği Docker imajı, Traefik, Cloudflare   |

## Nasıl yayında

```mermaid
flowchart LR
  V([Ziyaretçi]) --> CF[Cloudflare<br/>proxy, TLS]
  CF --> T[Traefik<br/>TLS, yönlendirme]
  T --> N[Next.js konteyneri<br/>root olmayan kullanıcı]
  N --> M[(Mailcow SMTP)]
  N -.-> U[(Umami)]
  G[GitHub main] -->|CI yeşil| P[production dalı] -->|push| C[Coolify<br/>Docker build]
  C --> N
```

## Dallanma ve sürüm

```mermaid
flowchart LR
  F[feature/*] -->|squash PR| D[dev] -->|merge PR| M[main] --> R[release.yml<br/>etiket + Release]
  R -->|sync version PR| D
```

Sürüm Conventional Commits'ten türetilir: `feat` minor, `fix`/`perf`/`refactor`
patch, `!:` major. Ayrıntı: [geliştirici rehberi](./docs/gelistirici-rehberi.md#dallama-ve-sürümler).

## Projeler sayfası

![Projeler](./.github/readme/projeler.png)

## Yerelde çalıştırma

```bash
nvm use            # Node 24
npm install
cp .env.example .env.local
npm run dev        # http://localhost:3000
```

Üretim build'i `NEXT_PUBLIC_SITE_URL` ister; yoksa `resolveSiteUrl` derlemeyi
durdurur.

## Kalite kapıları

Her PR'dan önce sırayla; CI aynılarını koşar.

```bash
npx velite --clean --strict
npm run typecheck && npm run lint && npm run test
npm run format && npm run verify:docs
```

## Nereye bakmalı

| Konu                                                  | Belge                                                        |
| ----------------------------------------------------- | ------------------------------------------------------------ |
| Betikler, ortam değişkenleri, güvenlik, içerik ekleme | [docs/gelistirici-rehberi.md](./docs/gelistirici-rehberi.md) |
| Bugünkü durum ve kararlar                             | [docs/00-ozet-ve-karar.md](./docs/00-ozet-ve-karar.md)       |
| Açık işler                                            | [docs/11-acik-isler.md](./docs/11-acik-isler.md)             |
| Panel checklist'leri (Coolify, Cloudflare, Traefik)   | [docs/deploy/](./docs/deploy/)                               |
| Güvenlik açığı bildirimi                              | [SECURITY.md](./SECURITY.md)                                 |

## Lisans

Kod MIT ([LICENSE](./LICENSE)). Yazılı içerik, CV, görseller ve kişisel marka
değil; tam ayrım için [LICENSE-CONTENT.md](./LICENSE-CONTENT.md).
