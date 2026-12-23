// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ArticleBody } from "@/components/content/article-body";
import { ProjectList } from "@/components/sections/project-list";
import { SkillsStrip } from "@/components/sections/skills-strip";
import { getProjects, toProjectCardData } from "@/lib/content";
import type { TechStackColumn } from "@/lib/tech-stack";
import { renderWithIntl, resolveServerTree } from "./helpers/render";

vi.mock("next-intl/server", () => ({
  getTranslations: async () => (key: string) => key,
}));
vi.mock("@/i18n/navigation", () => ({
  Link: ({ children }: { children: React.ReactNode }) => (
    <a href="#">{children}</a>
  ),
}));

afterEach(cleanup);

describe("ProjectList", () => {
  const projects = getProjects("tr").map(toProjectCardData);
  const rows = async (featureFirst: boolean) => {
    render(
      await resolveServerTree(
        await ProjectList({ projects, featureFirst, headingLevel: "h2" })
      )
    );
    return screen
      .getAllByRole("listitem")
      .map((row) => row.className.includes("19rem"));
  };

  it("draws only the first project without the side cover column", async () => {
    const [first, ...rest] = await rows(true);
    expect(first).toBe(false);
    expect(rest.every(Boolean)).toBe(true);
    cleanup();
    expect((await rows(false)).every(Boolean)).toBe(true);
  });

  it("draws a motif, not an empty frame, for every project without a cover", async () => {
    await rows(true);
    for (const project of projects.filter((item) => !item.cover)) {
      const row = screen
        .getByRole("heading", { name: project.title })
        .closest("li")!;
      const shapes = row.querySelectorAll(".project-motif-cover svg *");
      expect(shapes.length, project.slug).toBeGreaterThan(2);
    }
  });

  it("names the cover transition the same on the list and the project page", () => {
    const list = readFileSync(
      "src/components/sections/project-list.tsx",
      "utf8"
    );
    const page = readFileSync(
      "src/app/[lang]/projects/[slug]/page.tsx",
      "utf8"
    );
    expect(list).toContain("name={`project-cover-${project.slug}`}");
    expect(page).toContain("name={`project-cover-${slug}`}");
  });
});

describe("ArticleBody", () => {
  const toc = ["bir", "iki", "uc"].map((id) => ({
    title: `Başlık ${id}`,
    url: `#${id}`,
    items: [],
  }));
  const show = (count: number) =>
    renderWithIntl(<ArticleBody toc={toc.slice(0, count)}>metin</ArticleBody>, {
      locale: "tr",
    });

  it("links every section once there are three", () => {
    show(3);
    const nav = screen.getByRole("navigation", { name: "İçindekiler" });
    expect(
      within(nav)
        .getAllByRole("link")
        .map((link) => link.getAttribute("href"))
    ).toEqual(["#bir", "#iki", "#uc"]);
  });

  it("stays out of the way of a short text", () => {
    show(2);
    expect(screen.queryByRole("navigation")).toBeNull();
    expect(screen.getByText("metin")).toBeTruthy();
  });
});

describe("SkillsStrip", () => {
  it("lists the most used first and breaks ties by featured project", async () => {
    const tech = (name: string, count: number, project: string) => ({
      name,
      count,
      projects: [project],
      abbr: name,
      iconPath: null,
    });
    const columns = [
      {
        id: "backend",
        groups: [
          {
            techs: [
              tech("Az", 1, "eski"),
              tech("Öne çıkan", 1, "vitrin"),
              tech("Çok", 4, "eski"),
            ],
          },
        ],
      },
    ] as unknown as TechStackColumn[];
    render(
      await resolveServerTree(
        await SkillsStrip({ columns, featured: ["vitrin"] })
      )
    );
    const names = screen
      .getAllByRole("listitem")
      .map((item) => item.querySelector(".text-sm")!.textContent);
    expect(names).toEqual(["Çok", "Öne çıkan", "Az"]);
  });
});

describe("services structured data", () => {
  it("offers the three sold services and leaves security out", () => {
    const source = readFileSync("src/app/[lang]/services/page.tsx", "utf8");
    const offers = /offers: \[([\s\S]*?)\n {4}\]/.exec(source)?.[1] ?? "";
    expect(offers.match(/s\dTitle/g)).toEqual([
      "s1Title",
      "s2Title",
      "s3Title",
    ]);
  });
});
