import type { SimpleIcon } from "simple-icons";
import {
  siBootstrap,
  siClaude,
  siClickup,
  siCloudflare,
  siCoolify,
  siCss,
  siDocker,
  siDotnet,
  siExpress,
  siGit,
  siGithubactions,
  siGithubcopilot,
  siGnubash,
  siMacos,
  siUmami,
  siVitest,
  siZsh,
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
  siRust,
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
  Rust: siRust,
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
  // Tools of the setup page, not project stack entries.
  Vitest: siVitest,
  Cloudflare: siCloudflare,
  Umami: siUmami,
  macOS: siMacos,
  zsh: siZsh,
  "Claude Code": siClaude,
  "GitHub Copilot": siGithubcopilot,
};

export function skillIconFor(label: string): TechIconData | null {
  return SKILL_ICONS[label] ?? null;
}

/** Columns of the Tech stack view on the projects page, in display order. */
export const TECH_COLUMNS = ["frontend", "backend", "devops"] as const;

export type TechColumn = (typeof TECH_COLUMNS)[number];

/**
 * Groups inside the columns, in display order, each owned by one column.
 * "other" catches a technology nobody placed yet.
 */
export const TECH_GROUPS = {
  framework: "frontend",
  language: "frontend",
  mobile: "frontend",
  ui: "frontend",
  graphics: "frontend",
  runtime: "backend",
  data: "backend",
  ai: "backend",
  other: "backend",
  infra: "devops",
  ci: "devops",
  tools: "devops",
  docs: "devops",
} as const satisfies Record<string, TechColumn>;

export type TechGroup = keyof typeof TECH_GROUPS;

/**
 * Group of every technology a project lists. A stack entry missing here falls
 * to "other"; tests/tech-stack.test.ts fails when a project does that, so a
 * new technology is placed on purpose, not by accident.
 */
const TECH_GROUP_OF: Record<string, Exclude<TechGroup, "other">> = {
  "Next.js": "framework",
  React: "framework",
  HTML: "language",
  CSS: "language",
  JavaScript: "language",
  TypeScript: "language",
  Swift: "mobile",
  SwiftUI: "mobile",
  WidgetKit: "mobile",
  "App Intents": "mobile",
  "Tailwind CSS": "ui",
  Bootstrap: "ui",
  "shadcn/ui": "ui",
  "next-intl": "ui",
  "Three.js": "graphics",
  PHP: "runtime",
  Python: "runtime",
  QuickJS: "runtime",
  "Node.js": "runtime",
  Express: "runtime",
  "Express.js": "runtime",
  ".NET": "runtime",
  Go: "runtime",
  Rust: "runtime",
  SQLite: "data",
  MySQL: "data",
  PostgreSQL: "data",
  MongoDB: "data",
  iCloud: "data",
  "whisper.cpp": "ai",
  Docker: "infra",
  Coolify: "infra",
  Linux: "infra",
  Traefik: "infra",
  QEMU: "infra",
  "GitHub Actions": "ci",
  Shell: "tools",
  Git: "tools",
  ClickUp: "tools",
  Markdown: "docs",
};

export function techGroupFor(label: string): TechGroup {
  return TECH_GROUP_OF[label] ?? "other";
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
