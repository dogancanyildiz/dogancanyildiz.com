import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { parseChangelog, parseEntry } from "@/lib/changelog";

// Excerpts copied from the real CHANGELOG.md: one generated release, one
// with an entry without scope or PR, and the hand written 0.1.0 shape. The
// 0.0.9 release is the "no commits" body release-version.mjs writes.
const SAMPLE = `# Changelog

## [Unreleased]

- \`aaaaaaa\` **wip**: henüz yayınlanmadı (#999)

## [0.16.0] - 2026-12-08

### Features

- \`921ca9c\` **services**: hizmetler sayfası yenilenir, simgeler tek renk, proje kapakları büyür (#172)

### Fixes

- \`e28b99e\` **ci**: IndexNow boş site değişkeninde çökmez (#171)

### Other

- \`89146e5\` **release**: sync version v0.15.0 (#170)

**Tam değişiklik listesi**: [v0.15.0...v0.16.0](https://github.com/dogancanyildiz/dogancanyildiz.com/compare/v0.15.0...v0.16.0)

## [0.15.0] - 2026-12-08

### Features

- \`88c5615\` ofd.works esinli proje kartı, Tech stack görünümü ve Notlar bölümü (#167)

### Other

- \`8ea9357\` **projects**: Herdr Agent HQ projesi ikinci sırada eklenir

## [0.1.0] - 2026-08-27

Yeniden kurulan portfolyonun tabanı.

### Features

- **güvenlik ve hijyen** ([#2]): \`next.config.ts\`'te güvenlik başlıkları ve
  Content Security Policy, \`output: "standalone"\`.
- **dağıtım hattı** ([#3]): root olmayan koşucuyla çok aşamalı \`Dockerfile\`.

### Other

- Depo belgelendirmesi: \`docs/\` altında mimari karar kayıtları.

## [0.0.9] - 2026-08-01

Önceki sürümden bu yana commit yok.

[#2]: https://github.com/dogancanyildiz/dogancanyildiz.com/pull/2
[Unreleased]: https://github.com/dogancanyildiz/dogancanyildiz.com/compare/v0.16.0...HEAD
`;

describe("parseEntry", () => {
  it("splits sha, scope, text and PR number", () => {
    expect(
      parseEntry(
        "`e28b99e` **ci**: IndexNow boş site değişkeninde çökmez (#171)"
      )
    ).toEqual({
      scope: "ci",
      text: "IndexNow boş site değişkeninde çökmez",
      pr: 171,
      breaking: false,
    });
  });

  it("keeps an entry without scope or PR", () => {
    expect(parseEntry("`8ea9357` Herdr projesi eklenir")).toEqual({
      scope: null,
      text: "Herdr projesi eklenir",
      pr: null,
      breaking: false,
    });
  });

  it("takes the last PR number when the text names an earlier one", () => {
    expect(
      parseEntry(
        "`06c0b35` **deps**: restore npm audit fix after lockfile rebase regression (#32) (#47)"
      )
    ).toEqual({
      scope: "deps",
      text: "restore npm audit fix after lockfile rebase regression (#32)",
      pr: 47,
      breaking: false,
    });
  });

  it("keeps the BREAKING marker that release-version.mjs can emit as a flag", () => {
    expect(
      parseEntry("`abcdef1` **BREAKING** **api**: yol değişir (#5)")
    ).toEqual({ scope: "api", text: "yol değişir", pr: 5, breaking: true });
    expect(parseEntry("`abcdef1` **BREAKING** yol değişir")).toEqual({
      scope: null,
      text: "yol değişir",
      pr: null,
      breaking: true,
    });
  });
});

describe("parseChangelog", () => {
  const releases = parseChangelog(SAMPLE);

  it("lists dated releases newest first and skips Unreleased", () => {
    expect(releases.map((release) => release.version)).toEqual([
      "0.16.0",
      "0.15.0",
      "0.1.0",
      "0.0.9",
    ]);
    expect(releases[0]?.date).toBe("2026-12-08");
    expect(JSON.stringify(releases)).not.toContain("henüz yayınlanmadı");
  });

  it("keeps Features and Fixes and drops Other", () => {
    expect(releases[0]?.features).toEqual([
      {
        scope: "services",
        text: "hizmetler sayfası yenilenir, simgeler tek renk, proje kapakları büyür",
        pr: 172,
        breaking: false,
      },
    ]);
    expect(releases[0]?.fixes).toEqual([
      {
        scope: "ci",
        text: "IndexNow boş site değişkeninde çökmez",
        pr: 171,
        breaking: false,
      },
    ]);
    expect(JSON.stringify(releases)).not.toContain("sync version");
    expect(JSON.stringify(releases)).not.toContain("Herdr");
    expect(JSON.stringify(releases)).not.toContain("Depo belgelendirmesi");
  });

  it("counts the Other lines, so an empty release can be told apart", () => {
    expect(releases.map((release) => release.otherCount)).toEqual([1, 1, 1, 0]);
    expect(releases[3]?.features).toEqual([]);
    expect(releases[3]?.fixes).toEqual([]);
  });

  it("reads the hand written 0.1.0 entries, continuation lines included", () => {
    const first = releases[2];
    expect(first?.features).toEqual([
      {
        scope: "güvenlik ve hijyen",
        text: '`next.config.ts`\'te güvenlik başlıkları ve Content Security Policy, `output: "standalone"`.',
        pr: 2,
        breaking: false,
      },
      {
        scope: "dağıtım hattı",
        text: "root olmayan koşucuyla çok aşamalı `Dockerfile`.",
        pr: 3,
        breaking: false,
      },
    ]);
    expect(first?.fixes).toEqual([]);
  });

  it("parses every released version of the real CHANGELOG.md", () => {
    const source = readFileSync(join(process.cwd(), "CHANGELOG.md"), "utf8");
    const real = parseChangelog(source);
    // Every version heading, Unreleased aside: a heading the parser does not
    // recognise would otherwise drop a release from the page silently.
    const headings = source.match(/^## \[\d/gm) ?? [];
    expect(real).toHaveLength(headings.length);
    expect(real.at(-1)?.version).toBe("0.1.0");
    for (const release of real) {
      expect(release.version).toMatch(/^\d+\.\d+\.\d+$/);
      for (const entry of [...release.features, ...release.fixes]) {
        expect(entry.text.length, release.version).toBeGreaterThan(0);
        expect(entry.text, release.version).not.toMatch(/^`[0-9a-f]{7}`/);
      }
    }
  });
});
