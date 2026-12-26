import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import en from "../../messages/en.json";
import tr from "../../messages/tr.json";
import {
  contentSeoIssues,
  DESCRIPTION_MAX,
  DESCRIPTION_MIN,
  type SeoEntry,
} from "@/lib/content-seo";

const base: SeoEntry = {
  collection: "notes",
  locale: "tr",
  slug: "a",
  translationKey: "a",
  title: "Kısa başlık",
  summary: "ö".repeat(100),
  draft: false,
  body: "Yanıt.\n\n## Bir\n\n[iç](/projeler)\n\n## İki\n",
  sources: [{}],
};
const pair = (over: Partial<SeoEntry> = {}) => [
  { ...base, ...over },
  { ...base, locale: "en", summary: "e".repeat(100) },
];

describe("content seo checks", () => {
  it("passes a complete pair without a word", () => {
    expect(contentSeoIssues(pair())).toEqual({ errors: [], warnings: [] });
  });

  it.each([
    ["short summary", { summary: "x".repeat(DESCRIPTION_MIN - 1) }, "summary"],
    ["long summary", { summary: "x".repeat(DESCRIPTION_MAX + 1) }, "summary"],
    ["a single section", { body: "[iç](/a)\n\n## Bir\n" }, "sections"],
    [
      "headings only inside frontmatter",
      { body: "---\n## a\n## b\n---\n[iç](/a)\n" },
      "sections",
    ],
    [
      "headings only inside code",
      { body: "[iç](/a)\n\n```md\n## Bir\n## İki\n```\n" },
      "sections",
    ],
  ])("fails on %s", (_name, over, text) => {
    const { errors } = contentSeoIssues(pair(over));
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain(text);
  });

  it("fails on a summary repeated in one language", () => {
    const { errors } = contentSeoIssues([
      ...pair(),
      { ...base, slug: "b", translationKey: "b" },
    ]);
    expect(errors).toEqual(["notes/tr/b: same summary as notes/tr/a"]);
  });

  it("only warns on advice", () => {
    const { errors, warnings } = contentSeoIssues([
      {
        ...base,
        title: "x".repeat(61),
        body: "## Bir\n\n## İki\n",
        sources: [],
        cover: {},
      },
    ]);
    expect(errors).toEqual([]);
    expect(warnings).toHaveLength(5);
  });

  it("leaves drafts alone", () => {
    expect(contentSeoIssues([{ ...base, summary: "", draft: true }])).toEqual({
      errors: [],
      warnings: [],
    });
  });
});

describe("static page descriptions", () => {
  const pages = [
    "about",
    "projects",
    "blog",
    "notes",
    "contact",
    "services",
    "privacy",
    "changelog",
    "setup",
    "brandKit",
  ] as const;

  it.each([
    ["tr", tr],
    ["en", en],
  ])("fit a search result in %s", (_locale, messages) => {
    const all = [
      { page: "home", text: messages.metadata.defaultDescription },
      ...pages.map((page) => ({ page, text: messages[page].description })),
    ];
    const outside = all.filter(
      ({ text }) =>
        text.length < DESCRIPTION_MIN || text.length > DESCRIPTION_MAX
    );
    expect(outside).toEqual([]);
  });
});

describe("internal links in content", () => {
  it("leaves the locale prefix to the site, or English links 404 as /en/en", () => {
    const offenders = readdirSync("content", { recursive: true })
      .map(String)
      .filter((file) => file.endsWith(".mdx"))
      .filter((file) =>
        readFileSync(join("content", file), "utf8").includes("](/en/")
      );

    expect(offenders).toEqual([]);
  });
});
