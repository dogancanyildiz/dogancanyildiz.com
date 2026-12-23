import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { PageHeader } from "@/components/ui/page-header";
import { TechMark } from "@/components/ui/tech-mark";
import type { TechStackColumn, TechStackEntry } from "@/lib/tech-stack";

/** Technologies shown per column; the projects page has the rest. */
const TECH_LIMIT = 4;

interface SkillsStripProps {
  columns: TechStackColumn[];
  /** Slugs of the featured projects; their technologies win a tie. */
  featured: string[];
}

/**
 * Short, static form of the Tech stack view on the projects page: the same
 * columns and counts, most used first. Server rendered on purpose, so neither
 * the view's script nor the simple-icons table reaches the browser from here.
 */
export async function SkillsStrip({ columns, featured }: SkillsStripProps) {
  const [t, tProjects] = await Promise.all([
    getTranslations("home"),
    getTranslations("projects"),
  ]);

  const isFeatured = (tech: TechStackEntry) =>
    Number(tech.projects.some((slug) => featured.includes(slug)));

  return (
    <div className="space-y-8">
      <PageHeader
        as="h2"
        eyebrow={t("skillsEyebrow")}
        title={t("skillsTitle")}
        description={t("skillsSubtitle")}
        action={
          <Link
            href={{
              pathname: "/projects",
              query: { [tProjects("view.param")]: "stack" },
            }}
            className="link-action tap-target text-sm"
          >
            {t("skillsStackLink")}
          </Link>
        }
      />
      <div className="grid gap-6 md:grid-cols-3">
        {columns.map((column) => (
          <div
            key={column.id}
            className="relative rounded-[14px] border border-dashed border-border-strong/70 px-4 pt-6 pb-4"
          >
            <h3 className="absolute -top-3 left-3.5 bg-background px-2 text-[0.9375rem] font-semibold">
              {tProjects(`techStack.columns.${column.id}`)}
            </h3>
            <ul className="space-y-2">
              {column.groups
                .flatMap((group) => group.techs)
                .sort(
                  (a, b) => b.count - a.count || isFeatured(b) - isFeatured(a)
                )
                .slice(0, TECH_LIMIT)
                .map((tech) => (
                  <li key={tech.name} className="flex items-center gap-2.5">
                    <TechMark iconPath={tech.iconPath} abbr={tech.abbr} />
                    <span className="min-w-0 text-sm font-medium">
                      {tech.name}
                    </span>
                    <span
                      aria-hidden="true"
                      className="ml-auto font-mono text-[0.8125rem] text-muted-foreground tabular-nums"
                    >
                      {tech.count}
                    </span>
                    <span className="sr-only">
                      , {tProjects("techStack.usedIn", { count: tech.count })}
                    </span>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>
      {/* One quiet line tying the toolset to the work I take on, so the skills
          section has a way through to the services page without a button. */}
      <p className="text-sm text-muted-foreground">
        <Link href="/services" className="link-action tap-target">
          {t("skillsServicesLink")}
        </Link>
      </p>
    </div>
  );
}
