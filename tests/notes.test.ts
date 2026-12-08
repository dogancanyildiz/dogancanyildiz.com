import { beforeEach, describe, expect, it, vi } from "vitest";
import { ogImageHref } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import {
  buildTranslationMap,
  getNote,
  getNotes,
  getNotesByCategory,
  nextNote,
} from "@/lib/content";
import { NOTE_CATEGORIES } from "@/lib/note-categories";
import { buildTechArticle, personRef } from "@/lib/seo/jsonld";

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://dogancanyildiz.com");
});

describe("nextNote", () => {
  const list = [
    { slug: "a1", category: "a" },
    { slug: "a2", category: "a" },
    { slug: "b1", category: "b" },
    { slug: "c1", category: "c" },
  ];

  it("picks the next note in the same category first", () => {
    expect(nextNote(list, "a1")?.slug).toBe("a2");
  });

  it("falls back to the next note in list order when the category ends", () => {
    expect(nextNote(list, "a2")?.slug).toBe("b1");
    expect(nextNote(list, "b1")?.slug).toBe("c1");
  });

  it("wraps around from the last note", () => {
    expect(nextNote(list, "c1")?.slug).toBe("a1");
  });

  it("returns null for a single note or an unknown slug", () => {
    expect(nextNote([{ slug: "x", category: "a" }], "x")).toBeNull();
    expect(nextNote(list, "missing")).toBeNull();
  });
});

describe("notes content", () => {
  it("orders notes by category the way the notes page groups them", () => {
    for (const locale of routing.locales) {
      const order = getNotes(locale).map((note) =>
        NOTE_CATEGORIES.indexOf(note.category)
      );
      expect(order, locale).toEqual([...order].sort((a, b) => a - b));
      expect(
        getNotesByCategory(locale).flatMap((group) => group.notes),
        locale
      ).toEqual(getNotes(locale));
    }
  });

  it("maps a note to its translation for the language switcher", () => {
    expect(
      buildTranslationMap("tr").note["next-image-remotepatterns-kapali"]
    ).toEqual({
      tr: "/notlar/next-image-remotepatterns-kapali",
      en: "/en/notes/next-image-without-remote-patterns",
    });
  });
});

describe("buildTechArticle", () => {
  it("publishes the note as a TechArticle citing its sources", () => {
    const note = getNote("en", "coolify-healthcheck-127-0-0-1");
    if (!note) throw new Error("fixture note missing");

    const data = buildTechArticle("en", note);

    expect(data["@type"]).toBe("TechArticle");
    expect(data.headline).toBe(note.title);
    expect(data.author).toEqual(personRef());
    expect(data.publisher).toEqual(data.author);
    expect(data.image).toBe(
      `https://dogancanyildiz.com${ogImageHref("en", "note", note.slug)}`
    );
    expect(data.citation).toEqual(
      note.sources.map((source) => ({
        "@type": "CreativeWork",
        name: source.title,
        url: source.url,
      }))
    );
  });
});
