import type { SimpleIcon } from "simple-icons";
import {
  siBootstrap,
  siClickup,
  siCoolify,
  siCss,
  siDocker,
  siDotnet,
  siExpress,
  siGit,
  siGithubactions,
  siGnubash,
  siGo,
  siHtml5,
  siIcloud,
  siJavascript,
  siLinux,
  siMarkdown,
  siMongodb,
  siMysql,
  siNextdotjs,
  siNodedotjs,
  siPhp,
  siPostgresql,
  siPython,
  siQemu,
  siReact,
  siShadcnui,
  siSqlite,
  siSwift,
  siTailwindcss,
  siThreedotjs,
  siTraefikproxy,
  siTypescript,
} from "simple-icons";

/** Brand icon data kept local for CSP-safe inline SVG rendering. */
export type TechIconData = Pick<SimpleIcon, "title" | "path" | "hex">;

/**
 * Maps profile skill labels (and common stack tokens) to Simple Icons entries.
 * Labels without a logo still render as text-only pills.
 */
const SKILL_ICONS: Record<string, TechIconData> = {
  TypeScript: siTypescript,
  JavaScript: siJavascript,
  "Next.js": siNextdotjs,
  React: siReact,
  HTML: siHtml5,
  CSS: siCss,
  "Tailwind CSS": siTailwindcss,
  Bootstrap: siBootstrap,
  "Node.js / Express.js": siNodedotjs,
  "Node.js": siNodedotjs,
  Express: siExpress,
  "Express.js": siExpress,
  // simple-icons dropped the C# mark, so the .NET logo stands for the pair.
  "C# / ASP.NET MVC": siDotnet,
  ".NET": siDotnet,
  PHP: siPhp,
  MySQL: siMysql,
  PostgreSQL: siPostgresql,
  MongoDB: siMongodb,
  SQLite: siSqlite,
  Git: siGit,
  "GitHub Actions": siGithubactions,
  Docker: siDocker,
  Traefik: siTraefikproxy,
  Coolify: siCoolify,
  "Linux server administration": siLinux,
  "Linux sunucu yönetimi": siLinux,
  "CI/CD hatları": siGithubactions,
  Linux: siLinux,
  QEMU: siQemu,
  Go: siGo,
  ClickUp: siClickup,
  Swift: siSwift,
  // SwiftUI has no mark of its own; the Swift logo stands for the pair.
  SwiftUI: siSwift,
  Markdown: siMarkdown,
  iCloud: siIcloud,
  Python: siPython,
  Shell: siGnubash,
  "Three.js": siThreedotjs,
  "shadcn/ui": siShadcnui,
};

export function skillIconFor(label: string): TechIconData | null {
  return SKILL_ICONS[label] ?? null;
}

/** Layers of the Tech stack view on the projects page, in display order. */
export const TECH_LAYERS = [
  "frontend",
  "backend",
  "data",
  "devops",
  "tools",
  "other",
] as const;

export type TechLayer = (typeof TECH_LAYERS)[number];

/**
 * Layer of every technology a project lists. A stack entry missing here falls
 * to "other"; tests/tech-stack.test.ts fails when a project does that, so a
 * new technology is placed on purpose, not by accident.
 */
const TECH_LAYER_OF: Record<string, Exclude<TechLayer, "other">> = {
  HTML: "frontend",
  CSS: "frontend",
  JavaScript: "frontend",
  TypeScript: "frontend",
  React: "frontend",
  "Next.js": "frontend",
  "Tailwind CSS": "frontend",
  Bootstrap: "frontend",
  "next-intl": "frontend",
  "shadcn/ui": "frontend",
  "Three.js": "frontend",
  Swift: "frontend",
  SwiftUI: "frontend",
  WidgetKit: "frontend",
  "App Intents": "frontend",
  PHP: "backend",
  Python: "backend",
  QuickJS: "backend",
  "whisper.cpp": "backend",
  "Node.js": "backend",
  Express: "backend",
  "Express.js": "backend",
  ".NET": "backend",
  Go: "backend",
  SQLite: "data",
  MySQL: "data",
  PostgreSQL: "data",
  MongoDB: "data",
  iCloud: "data",
  Docker: "devops",
  "GitHub Actions": "devops",
  Linux: "devops",
  Coolify: "devops",
  Traefik: "devops",
  QEMU: "devops",
  Shell: "devops",
  Git: "tools",
  Markdown: "tools",
  ClickUp: "tools",
};

export function techLayerFor(label: string): TechLayer {
  return TECH_LAYER_OF[label] ?? "other";
}

/**
 * Two or three letter mono stand-in for a technology without a logo:
 * initials of a multi word name ("App Intents" AI, "whisper.cpp" WC), the
 * capitals of a single CamelCase word ("WidgetKit" WK, "QuickJS" QJS), else
 * the first two letters.
 */
export function techAbbr(label: string): string {
  const words = label.split(/[\s./_-]+/).filter(Boolean);
  if (words.length > 1) {
    return words
      .slice(0, 3)
      .map((word) => word[0])
      .join("")
      .toUpperCase();
  }
  const capitals = label.replace(/[^A-Z]/g, "");
  if (capitals.length >= 2) return capitals.slice(0, 3);
  return label.slice(0, 2).toUpperCase();
}
