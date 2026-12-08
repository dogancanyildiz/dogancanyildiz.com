import {
  skillIconFor,
  TECH_COLUMNS,
  TECH_GROUPS,
  techAbbr,
  techGroupFor,
  type TechColumn,
  type TechGroup,
} from "@/lib/tech-icons";

export interface TechStackProject {
  slug: string;
  title: string;
  year: number;
  stack: string[];
}

export interface TechStackEntry {
  name: string;
  group: TechGroup;
  /** Number of projects that list this technology. */
  count: number;
  /** Slugs of those projects, in the order the projects came in. */
  projects: string[];
  /** Technologies sharing at least one project, most shared first. */
  related: { name: string; shared: number }[];
  /** Simple Icons path, or null when the mark falls back to `abbr`. */
  iconPath: string | null;
  abbr: string;
}

export interface TechStackGroup {
  id: TechGroup;
  techs: TechStackEntry[];
}

export interface TechStackColumn {
  id: TechColumn;
  /** Technologies across all of the column's groups. */
  count: number;
  /** Only groups that hold at least one technology, in TECH_GROUPS order. */
  groups: TechStackGroup[];
}

export interface TechStackData {
  projects: TechStackProject[];
  /** Only columns that hold at least one technology, in TECH_COLUMNS order. */
  columns: TechStackColumn[];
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
    group: techGroupFor(name),
    count: slugs.length,
    projects: slugs,
    related: [...(together.get(name) ?? [])]
      .map(([other, count]) => ({ name: other, count }))
      .sort(byCountThenName)
      .map((pair) => ({ name: pair.name, shared: pair.count })),
    iconPath: skillIconFor(name)?.path ?? null,
    abbr: techAbbr(name),
  }));

  const groupIds = Object.keys(TECH_GROUPS) as TechGroup[];
  const columns = TECH_COLUMNS.map((id) => {
    const groups = groupIds
      .filter((group) => TECH_GROUPS[group] === id)
      .map((group) => ({
        id: group,
        techs: entries
          .filter((entry) => entry.group === group)
          .sort(byCountThenName),
      }))
      .filter((group) => group.techs.length > 0);
    return {
      id,
      count: groups.reduce((sum, group) => sum + group.techs.length, 0),
      groups,
    };
  }).filter((column) => column.count > 0);

  return {
    projects: projects.map(({ slug, title, year, stack }) => ({
      slug,
      title,
      year,
      stack,
    })),
    columns,
    techCount: entries.length,
  };
}
