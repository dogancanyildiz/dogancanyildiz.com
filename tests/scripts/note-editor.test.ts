import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { config } from "../../scripts/note-editor.mjs";

// A field the form does not know is a field nobody can edit there, and the
// form is a second description of the notes schema, so the two can drift.
describe("note editor form", () => {
  const schema = readFileSync("velite.config.ts", "utf8")
    .split('name: "Note"')[1]!
    .split(".transform")[0]!;
  const fields = config.collections[0]!.fields.map((field) => field.name);

  it("covers exactly the frontmatter the notes schema accepts", () => {
    const keys = [...schema.matchAll(/^ {6}(\w+): s\b/gm)].map((m) => m[1]!);
    // Computed by velite at build time, never written in the frontmatter.
    const editable = keys.filter(
      (key) => !["path", "code", "toc"].includes(key)
    );
    expect(editable.length).toBeGreaterThan(5);
    expect(fields.filter((name) => name !== "body").sort()).toEqual(
      editable.sort()
    );
  });

  it("keeps the relative image path where the editor accepts it", () => {
    expect(config).not.toHaveProperty("public_folder");
    expect(config.collections[0]!.public_folder).toBe("../../images");
  });

  it("knows every key the published notes use", () => {
    for (const locale of ["tr", "en"]) {
      for (const file of readdirSync(`content/notes/${locale}`)) {
        const source = readFileSync(`content/notes/${locale}/${file}`, "utf8");
        const used = source.split("---")[1]!.match(/^\w+(?=:)/gm) ?? [];
        expect(used.filter((key) => !fields.includes(key))).toEqual([]);
      }
    }
  });
});
