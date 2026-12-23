import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ContactCta } from "@/components/sections/contact-cta";
import { ProjectList } from "@/components/sections/project-list";
import { ProjectsViews } from "@/components/sections/projects-views";
import { PageSection } from "@/components/layout/page-section";
import { PageHeader } from "@/components/ui/page-header";
import { JsonLd } from "@/components/seo/json-ld";
import { Breadcrumb } from "@/components/seo/breadcrumb";
import { routing } from "@/i18n/routing";
import {
  getProjects,
  groupProjectsByYear,
  toProjectCardData,
} from "@/lib/content";
import { buildTechStack } from "@/lib/tech-stack";
import { absoluteUrl, contentUrl } from "@/lib/seo/alternates";
import { buildCollectionPage } from "@/lib/seo/jsonld";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import { resolveLocale } from "@/lib/route-params";

export function generateStaticParams() {
  return routing.locales.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: "projects" });

  return buildPageMetadata(
    locale,
    { kind: "static", path: "/projects" },
    {
      title: t("metaTitle"),
      description: t("description"),
    }
  );
}

export default async function ProjectsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const locale = await resolveLocale(params);
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: "projects" });
  const projects = getProjects(locale).map(toProjectCardData);
  const stack = buildTechStack(projects);
  const years = groupProjectsByYear(projects);

  // Same order and titles the cards below render (year by year, list order
  // inside a year), each linking to its project.
  const collection = buildCollectionPage(locale, {
    name: t("title"),
    description: t("description"),
    url: absoluteUrl(locale, "/projects"),
    items: years.flatMap((group) =>
      group.projects.map((project) => ({
        name: project.title,
        url: contentUrl(locale, "project", project.slug),
      }))
    ),
  });

  // Year bands in the notes page layout: the year sticks beside its cards
  // from lg up, below lg it is a plain heading above them, so a tablet keeps
  // the full width for the cards. The row numbers keep running across bands.
  // The featured project opens the newest band rather than sitting above it:
  // the year, its count and the numbering stay true.
  const list = (
    <div className="border-t border-border">
      {years.map((group, groupIndex) => {
        const startIndex = years
          .slice(0, groupIndex)
          .reduce((count, earlier) => count + earlier.projects.length, 0);
        const id = `y${group.year}`;
        return (
          <section
            key={group.year}
            id={id}
            aria-labelledby={`${id}-heading`}
            className="narrow-group md:grid-cols-1 md:gap-4 lg:grid-cols-[9rem_minmax(0,1fr)] lg:gap-10"
          >
            <div className="note-group-aside md:max-lg:static">
              <h2
                id={`${id}-heading`}
                className="font-mono text-lg font-semibold tracking-tight"
              >
                <a href={`#${id}`} className="no-underline">
                  {group.year}
                </a>
              </h2>
              <p className="meta-label">
                {t("yearCount", { count: group.projects.length })}
              </p>
            </div>
            <ProjectList
              projects={group.projects}
              headingLevel="h3"
              startIndex={startIndex}
              inYearBand
              featureFirst={startIndex === 0}
              eagerFirstCover={startIndex === 0}
            />
          </section>
        );
      })}
    </div>
  );

  return (
    <PageSection>
      <JsonLd data={collection} />
      <Breadcrumb locale={locale} items={[{ name: t("title") }]} />
      <PageHeader as="h1" title={t("title")} description={t("description")} />
      {projects.length > 0 ? (
        <ProjectsViews
          list={list}
          stack={stack}
          labels={{
            group: t("view.label"),
            param: t("view.param"),
            list: t("view.list"),
            stack: t("view.stack"),
            techStack: {
              summary: t("techStack.summary", {
                projects: projects.length,
                techs: stack.techCount,
              }),
              // Spelled out, not built from TECH_COLUMNS and TECH_GROUPS: the
              // catalog test looks for each key literally in the source.
              columns: {
                frontend: t("techStack.columns.frontend"),
                backend: t("techStack.columns.backend"),
                devops: t("techStack.columns.devops"),
              },
              columnTags: {
                frontend: t("techStack.columnTags.frontend"),
                backend: t("techStack.columnTags.backend"),
                devops: t("techStack.columnTags.devops"),
              },
              edges: {
                frontend: t("techStack.edges.http"),
                backend: t("techStack.edges.deploy"),
              },
              groups: {
                framework: t("techStack.groups.framework"),
                language: t("techStack.groups.language"),
                mobile: t("techStack.groups.mobile"),
                ui: t("techStack.groups.ui"),
                graphics: t("techStack.groups.graphics"),
                runtime: t("techStack.groups.runtime"),
                data: t("techStack.groups.data"),
                ai: t("techStack.groups.ai"),
                other: t("techStack.groups.other"),
                infra: t("techStack.groups.infra"),
                ci: t("techStack.groups.ci"),
                tools: t("techStack.groups.tools"),
                docs: t("techStack.groups.docs"),
              },
              usedAlongside: t("techStack.usedAlongside"),
              noneSelected: t("techStack.noneSelected"),
              clear: t("techStack.clear"),
              perTech: Object.fromEntries(
                stack.columns
                  .flatMap((column) => column.groups)
                  .flatMap((group) => group.techs)
                  .map(({ name, count }) => [
                    name,
                    {
                      usedIn: t("techStack.usedIn", { count }),
                      selected: t("techStack.selected", { tech: name, count }),
                      heading: t("techStack.projectsUsing", { tech: name }),
                    },
                  ])
              ),
            },
          }}
        />
      ) : (
        <p className="section-copy">{t("empty")}</p>
      )}
      <ContactCta scope="project" />
    </PageSection>
  );
}
