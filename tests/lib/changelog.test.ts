import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { parseChangelog, parseEntry } from "@/lib/changelog";

// Excerpts copied from the real CHANGELOG.md: one generated release, one
// with an entry without scope or PR, and the hand written 0.1.0 shape.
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
    });
  });

  it("keeps an entry without scope or PR", () => {
    expect(parseEntry("`8ea9357` Herdr projesi eklenir")).toEqual({
      scope: null,
      text: "Herdr projesi eklenir",
      pr: null,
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
    });
  });

  it("drops the BREAKING marker that release-version.mjs can emit", () => {
    expect(
      parseEntry("`abcdef1` **BREAKING** **api**: yol değişir (#5)")
    ).toEqual({ scope: "api", text: "yol değişir", pr: 5 });
  });
});

describe("parseChangelog", () => {
  const releases = parseChangelog(SAMPLE);

  it("lists dated releases newest first and skips Unreleased", () => {
    expect(releases.map((release) => release.version)).toEqual([
      "0.16.0",
      "0.15.0",
      "0.1.0",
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
      },
    ]);
    expect(releases[0]?.fixes).toEqual([
      { scope: "ci", text: "IndexNow boş site değişkeninde çökmez", pr: 171 },
    ]);
    expect(JSON.stringify(releases)).not.toContain("sync version");
    expect(JSON.stringify(releases)).not.toContain("Herdr");
    expect(JSON.stringify(releases)).not.toContain("Depo belgelendirmesi");
  });

  it("reads the hand written 0.1.0 entries, continuation lines included", () => {
    const first = releases[2];
    expect(first?.features).toEqual([
      {
        scope: "güvenlik ve hijyen",
        text: '`next.config.ts`\'te güvenlik başlıkları ve Content Security Policy, `output: "standalone"`.',
        pr: 2,
      },
      {
        scope: "dağıtım hattı",
        text: "root olmayan koşucuyla çok aşamalı `Dockerfile`.",
        pr: 3,
      },
    ]);
    expect(first?.fixes).toEqual([]);
  });

  it("parses the real CHANGELOG.md into well formed releases", () => {
    const real = parseChangelog(
      readFileSync(join(process.cwd(), "CHANGELOG.md"), "utf8")
    );
    expect(real.length).toBeGreaterThan(10);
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
