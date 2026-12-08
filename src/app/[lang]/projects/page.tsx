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
import { getProjects, toProjectCardData } from "@/lib/content";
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
      title: t("title"),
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

  // Same order and titles the cards below render, each linking to its project.
  const collection = buildCollectionPage(locale, {
    name: t("title"),
    description: t("description"),
    url: absoluteUrl(locale, "/projects"),
    items: projects.map((project) => ({
      name: project.title,
      url: contentUrl(locale, "project", project.slug),
    })),
  });

  return (
    <PageSection>
      <JsonLd data={collection} />
      <Breadcrumb locale={locale} items={[{ name: t("title") }]} />
      <PageHeader as="h1" title={t("title")} description={t("description")} />
      {projects.length > 0 ? (
        <ProjectsViews
          list={<ProjectList projects={projects} />}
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
              // Spelled out, not built from TECH_LAYERS: the catalog test
              // looks for each key literally in the source.
              layers: {
                frontend: t("techStack.layers.frontend"),
                backend: t("techStack.layers.backend"),
                data: t("techStack.layers.data"),
                devops: t("techStack.layers.devops"),
                tools: t("techStack.layers.tools"),
                other: t("techStack.layers.other"),
              },
              usedAlongside: t("techStack.usedAlongside"),
              noneSelected: t("techStack.noneSelected"),
              allProjects: t("techStack.allProjects"),
              clear: t("techStack.clear"),
              perTech: Object.fromEntries(
                stack.layers
                  .flatMap((layer) => layer.techs)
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
