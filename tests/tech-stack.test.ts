import { describe, expect, it } from "vitest";
import { getProjects } from "@/lib/content";
import { techAbbr, techLayerFor } from "@/lib/tech-icons";
import { buildTechStack } from "@/lib/tech-stack";

const LOCALES = ["tr", "en"] as const;

describe("tech layers", () => {
  it.each(LOCALES)(
    "places every %s project technology in a layer",
    (locale) => {
      const unplaced = getProjects(locale).flatMap((project) =>
        project.stack
          .filter((name) => techLayerFor(name) === "other")
          .map((name) => `${project.slug}: ${name}`)
      );
      expect(
        unplaced,
        "add these to TECH_LAYER_OF in src/lib/tech-icons.ts"
      ).toEqual([]);
    }
  );

  it("drops an unknown technology into other", () => {
    expect(techLayerFor("Nobody Mapped This")).toBe("other");
  });
});

describe("techAbbr", () => {
  it.each([
    ["App Intents", "AI"],
    ["whisper.cpp", "WC"],
    ["WidgetKit", "WK"],
    ["QuickJS", "QJS"],
    ["next-intl", "NI"],
    ["Go", "GO"],
  ])("%s becomes %s", (label, abbr) => {
    expect(techAbbr(label)).toBe(abbr);
  });
});

describe("buildTechStack", () => {
  const data = buildTechStack([
    { slug: "a", title: "A", year: 2025, stack: ["React", "Docker", "React"] },
    { slug: "b", title: "B", year: 2025, stack: ["React", "PHP"] },
    { slug: "c", title: "C", year: 2026, stack: ["Docker", "Mystery"] },
  ]);
  const entry = (name: string) =>
    data.layers.flatMap((layer) => layer.techs).find((t) => t.name === name);

  it("counts each project once per technology", () => {
    expect(data.techCount).toBe(4);
    expect(entry("React")?.count).toBe(2);
    expect(entry("React")?.projects).toEqual(["a", "b"]);
    expect(entry("Docker")?.projects).toEqual(["a", "c"]);
    expect(entry("PHP")?.count).toBe(1);
  });

  it("links technologies that share a project", () => {
    expect(entry("React")?.related).toEqual(["Docker", "PHP"]);
    expect(entry("Docker")?.related).toEqual(["Mystery", "React"]);
    expect(entry("PHP")?.related).toEqual(["React"]);
  });

  it("keeps layer order and skips empty layers", () => {
    expect(data.layers.map((layer) => layer.id)).toEqual([
      "frontend",
      "backend",
      "devops",
      "other",
    ]);
  });

  it("matches the real catalog: every distinct technology counted", () => {
    for (const locale of LOCALES) {
      const projects = getProjects(locale);
      const real = buildTechStack(projects);
      const distinct = new Set(projects.flatMap((project) => project.stack));
      expect(real.techCount).toBe(distinct.size);
      const total = real.layers
        .flatMap((layer) => layer.techs)
        .reduce((sum, tech) => sum + tech.count, 0);
      expect(total).toBe(
        projects.reduce((sum, project) => sum + new Set(project.stack).size, 0)
      );
    }
  });
});
