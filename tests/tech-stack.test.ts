import { describe, expect, it } from "vitest";
import { getProjects } from "@/lib/content";
import { TECH_GROUPS, techAbbr, techGroupFor } from "@/lib/tech-icons";
import { buildTechStack } from "@/lib/tech-stack";

const LOCALES = ["tr", "en"] as const;

describe("tech groups", () => {
  it.each(LOCALES)(
    "places every %s project technology in a group",
    (locale) => {
      const unplaced = getProjects(locale).flatMap((project) =>
        project.stack
          .filter((name) => techGroupFor(name) === "other")
          .map((name) => `${project.slug}: ${name}`)
      );
      expect(
        unplaced,
        "add these to TECH_GROUP_OF in src/lib/tech-icons.ts"
      ).toEqual([]);
    }
  );

  it("drops an unknown technology into other", () => {
    expect(techGroupFor("Nobody Mapped This")).toBe("other");
  });

  it.each([
    ["Swift", "mobile", "frontend"],
    ["App Intents", "mobile", "frontend"],
    ["QuickJS", "runtime", "backend"],
    ["iCloud", "data", "backend"],
    ["whisper.cpp", "ai", "backend"],
    ["Coolify", "infra", "devops"],
    ["GitHub Actions", "ci", "devops"],
    ["Shell", "tools", "devops"],
    ["Markdown", "docs", "devops"],
  ])("puts %s in %s under %s", (name, group, column) => {
    expect(techGroupFor(name)).toBe(group);
    expect(TECH_GROUPS[techGroupFor(name)]).toBe(column);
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
  const all = (stack: typeof data) =>
    stack.columns.flatMap((column) =>
      column.groups.flatMap((group) => group.techs)
    );
  const entry = (name: string) => all(data).find((t) => t.name === name);

  it("counts each project once per technology", () => {
    expect(data.techCount).toBe(4);
    expect(entry("React")?.count).toBe(2);
    expect(entry("React")?.projects).toEqual(["a", "b"]);
    expect(entry("Docker")?.projects).toEqual(["a", "c"]);
    expect(entry("PHP")?.count).toBe(1);
  });

  it("links technologies that share a project", () => {
    expect(entry("React")?.related).toEqual([
      { name: "Docker", shared: 1 },
      { name: "PHP", shared: 1 },
    ]);
    expect(entry("Docker")?.related).toEqual([
      { name: "Mystery", shared: 1 },
      { name: "React", shared: 1 },
    ]);
    expect(entry("PHP")?.related).toEqual([{ name: "React", shared: 1 }]);
  });

  it("counts the projects two technologies share", () => {
    const shared = buildTechStack([
      { slug: "a", title: "A", year: 2025, stack: ["React", "Docker"] },
      { slug: "b", title: "B", year: 2025, stack: ["React", "Docker", "PHP"] },
    ]);
    const react = all(shared).find((t) => t.name === "React");
    expect(react?.related).toEqual([
      { name: "Docker", shared: 2 },
      { name: "PHP", shared: 1 },
    ]);
  });

  it("keeps column and group order and skips empty ones", () => {
    expect(
      data.columns.map((column) => [
        column.id,
        column.count,
        column.groups.map((group) => group.id),
      ])
    ).toEqual([
      ["frontend", 1, ["framework"]],
      ["backend", 2, ["runtime", "other"]],
      ["devops", 1, ["infra"]],
    ]);
    const empty = buildTechStack([
      { slug: "a", title: "A", year: 2025, stack: ["PHP"] },
    ]);
    expect(empty.columns.map((column) => column.id)).toEqual(["backend"]);
  });

  it("matches the real catalog: every distinct technology counted", () => {
    for (const locale of LOCALES) {
      const projects = getProjects(locale);
      const real = buildTechStack(projects);
      const distinct = new Set(projects.flatMap((project) => project.stack));
      expect(real.techCount).toBe(distinct.size);
      expect(real.columns.reduce((sum, column) => sum + column.count, 0)).toBe(
        distinct.size
      );
      const total = all(real).reduce((sum, tech) => sum + tech.count, 0);
      expect(total).toBe(
        projects.reduce((sum, project) => sum + new Set(project.stack).size, 0)
      );
    }
  });
});
