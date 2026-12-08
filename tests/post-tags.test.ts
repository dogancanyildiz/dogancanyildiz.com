import { readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { posts } from "#site/content";
import {
  getPostTagLocales,
  getPostTags,
  getPostsByTag,
  getPosts,
} from "@/lib/content";
import { POST_TAGS, isPostTag, postTagKey, tagsOf } from "@/lib/post-tags";

function dictionary(locale: "en" | "tr"): string[] {
  const messages = JSON.parse(
    readFileSync(join(process.cwd(), "messages", `${locale}.json`), "utf8")
  ) as { tags: Record<string, string> };
  return Object.keys(messages.tags).sort();
}

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://dogancanyildiz.com");
});

describe("post tag dictionary", () => {
  it("names exactly the POST_TAGS keys in both catalogs", () => {
    expect(dictionary("en")).toEqual([...POST_TAGS].sort());
    expect(dictionary("tr")).toEqual([...POST_TAGS].sort());
  });

  it("covers every tag a post carries, drafts included", () => {
    const missing = tagsOf(posts).filter((tag) => !isPostTag(tag));
    expect(missing, `tags without a display name: ${missing}`).toEqual([]);
  });

  it("throws for a tag the dictionary does not name, so the build fails", () => {
    expect(() => postTagKey("kubernetes")).toThrow(/kubernetes/);
    expect(postTagKey("devops")).toBe("devops");
  });
});

describe("tag pages", () => {
  it("builds a page per tag with a published post in that locale only", async () => {
    const { generateStaticParams } =
      await import("@/app/[lang]/blog/tag/[tag]/page");
    const params = generateStaticParams();

    for (const locale of ["en", "tr"] as const) {
      const expected = tagsOf(getPosts(locale));
      expect(params.filter((p) => p.lang === locale).map((p) => p.tag)).toEqual(
        expected
      );
      for (const tag of expected) {
        expect(getPostsByTag(locale, tag).length).toBeGreaterThan(0);
      }
    }
    // Each locale keeps its own tag words.
    expect(params).toContainEqual({ lang: "tr", tag: "guvenlik" });
    expect(params).not.toContainEqual({ lang: "en", tag: "guvenlik" });
    expect(params).toContainEqual({ lang: "en", tag: "security" });
  });

  it("leaves drafts out of the tag set", () => {
    for (const locale of ["en", "tr"] as const) {
      const published = posts.filter(
        (post) => post.locale === locale && !post.draft
      );
      expect(getPostTags(locale)).toEqual(tagsOf(published));
    }
  });

  it("pairs a tag's locales only where both have a page", () => {
    expect(getPostTagLocales("devops")).toEqual(["en", "tr"]);
    expect(getPostTagLocales("guvenlik")).toEqual(["tr"]);
    expect(getPostTagLocales("security")).toEqual(["en"]);
    expect(getPostTagLocales("unknown")).toEqual([]);
  });

  it("lists the tag pages in the sitemap with a matching hreflang set", async () => {
    const sitemap = (await import("@/app/sitemap")).default;
    const entries = sitemap();

    const devops = entries.find(
      (entry) =>
        entry.url === "https://dogancanyildiz.com/yazilar/etiket/devops"
    );
    expect(devops?.alternates?.languages).toEqual({
      tr: "https://dogancanyildiz.com/yazilar/etiket/devops",
      en: "https://dogancanyildiz.com/en/blog/tag/devops",
      "x-default": "https://dogancanyildiz.com/yazilar/etiket/devops",
    });

    const guvenlik = entries.find(
      (entry) =>
        entry.url === "https://dogancanyildiz.com/yazilar/etiket/guvenlik"
    );
    expect(guvenlik?.alternates?.languages).toEqual({
      tr: "https://dogancanyildiz.com/yazilar/etiket/guvenlik",
      "x-default": "https://dogancanyildiz.com/yazilar/etiket/guvenlik",
    });
  });
});
