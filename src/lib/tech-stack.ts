import {
  skillIconFor,
  TECH_LAYERS,
  techAbbr,
  techLayerFor,
  type TechLayer,
} from "@/lib/tech-icons";

export interface TechStackProject {
  slug: string;
  title: string;
  year: number;
  stack: string[];
}

export interface TechStackEntry {
  name: string;
  layer: TechLayer;
  /** Number of projects that list this technology. */
  count: number;
  /** Slugs of those projects, in the order the projects came in. */
  projects: string[];
  /** Technologies sharing at least one project, most shared first. */
  related: string[];
  /** Simple Icons path, or null when the mark falls back to `abbr`. */
  iconPath: string | null;
  abbr: string;
}

export interface TechStackLayer {
  id: TechLayer;
  techs: TechStackEntry[];
}

export interface TechStackData {
  projects: TechStackProject[];
  /** Only layers that hold at least one technology, in TECH_LAYERS order. */
  layers: TechStackLayer[];
  techCount: number;
}

const byCountThenName = (
  a: { name: string; count: number },
  b: { name: string; count: number }
) => b.count - a.count || a.name.localeCompare(b.name, "en");

/**
 * Everything the Tech stack view draws, worked out on the server: the client
 * gets plain data and never imports the simple-icons table.
 */
export function buildTechStack(
  projects: readonly TechStackProject[]
): TechStackData {
  const usedIn = new Map<string, string[]>();
  const together = new Map<string, Map<string, number>>();

  for (const project of projects) {
    const stack = [...new Set(project.stack)];
    for (const name of stack) {
      usedIn.set(name, [...(usedIn.get(name) ?? []), project.slug]);
      const pairs = together.get(name) ?? new Map<string, number>();
      for (const other of stack) {
        if (other !== name) pairs.set(other, (pairs.get(other) ?? 0) + 1);
      }
      together.set(name, pairs);
    }
  }

  const entries: TechStackEntry[] = [...usedIn].map(([name, slugs]) => ({
    name,
    layer: techLayerFor(name),
    count: slugs.length,
    projects: slugs,
    related: [...(together.get(name) ?? [])]
      .map(([other, count]) => ({ name: other, count }))
      .sort(byCountThenName)
      .map((pair) => pair.name),
    iconPath: skillIconFor(name)?.path ?? null,
    abbr: techAbbr(name),
  }));

  const layers = TECH_LAYERS.map((id) => ({
    id,
    techs: entries.filter((entry) => entry.layer === id).sort(byCountThenName),
  })).filter((layer) => layer.techs.length > 0);

  return {
    projects: projects.map(({ slug, title, year, stack }) => ({
      slug,
      title,
      year,
      stack,
    })),
    layers,
    techCount: entries.length,
  };
}
