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
  siSqlite,
  siSwift,
  siTailwindcss,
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
};

export function skillIconFor(label: string): TechIconData | null {
  return SKILL_ICONS[label] ?? null;
}
