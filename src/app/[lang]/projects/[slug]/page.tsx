import { Fragment, ViewTransition } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ContactCta } from "@/components/sections/contact-cta";
import { ArticleBody } from "@/components/content/article-body";
import { ArticleHeader } from "@/components/content/article-header";
import { MDXContent } from "@/components/content/mdx-content";
import { mdxComponents } from "@/components/content/mdx-components";
import { JsonLd } from "@/components/seo/json-ld";
import { PageSection } from "@/components/layout/page-section";
import { ShareCard } from "@/components/sections/share-card";
import { Button } from "@/components/ui/button";
import { GithubIcon } from "@/components/ui/brand-icon";
import { NewTabHint } from "@/components/ui/new-tab-hint";
import { SkillTag } from "@/components/ui/skill-tag";
import { routing } from "@/i18n/routing";
import { getProject, getProjectSlugs, projectSlugsByKey } from "@/lib/content";
import { buildProjectCreativeWork } from "@/lib/seo/jsonld";
import { siteConfig } from "@/lib/site-config";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import { resolveLocaleAndSlug } from "@/lib/route-params";

interface ProjectPageProps {
  params: Promise<{ lang: string; slug: string }>;
}

export function generateStaticParams() {
  return routing.locales.flatMap((lang) =>
    getProjectSlugs(lang).map((slug) => ({ lang, slug }))
  );
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { locale, slug } = await resolveLocaleAndSlug(params);

  const project = getProject(locale, slug);
  if (!project) notFound();

  const tMeta = await getTranslations({ locale, namespace: "metadata" });

  return buildPageMetadata(
    locale,
    {
      kind: "content",
      content: "project",
      slugs: projectSlugsByKey(project.translationKey),
    },
    {
      title: project.seoTitle ?? project.title,
      description: project.summary,
      type: "article",
      ...(project.updated ? { modifiedTime: project.updated } : {}),
      authors: [siteConfig.person.name],
      tags: project.stack,
      // Same reason as the blog card: the alt has to name the title the
      // image actually shows.
      imageAlt: tMeta("ogAltPage", { title: project.title }),
    }
  );
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { locale, slug } = await resolveLocaleAndSlug(params);
  setRequestLocale(locale);

  const project = getProject(locale, slug);
  if (!project) notFound();

  const [t, tA11y] = await Promise.all([
    getTranslations({ locale, namespace: "projects" }),
    getTranslations({ locale, namespace: "a11y" }),
  ]);
  const newTabHint = tA11y("opensInNewTab");

  const structuredData = buildProjectCreativeWork(locale, project);

  return (
    <PageSection as="article">
      <JsonLd data={structuredData} />
      <ArticleHeader
        locale={locale}
        section={{ name: t("title"), href: "/projects" }}
        meta={[
          <Fragment key="role">
            <span className="sr-only">{t("role")}: </span>
            {project.role}
          </Fragment>,
          <Fragment key="year">
            <span className="sr-only">{t("year")}: </span>
            {project.year}
          </Fragment>,
        ]}
        title={project.title}
        summary={project.summary}
      >
        <p className="outcome-accent max-w-3xl">
          <span className="meta-label">{t("outcome")}</span> {project.outcome}
        </p>
        <ul aria-label={t("stack")} className="flex flex-wrap gap-2">
          {project.stack.map((item) => (
            <li key={item} className="flex">
              <SkillTag label={item} />
            </li>
          ))}
        </ul>
        {project.links.live || project.links.appStore || project.links.repo ? (
          <div className="flex flex-wrap gap-3">
            {project.links.live ? (
              <Button asChild size="sm">
                <a
                  href={project.links.live}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink className="size-4" />
                  {t("viewLive")}
                  <NewTabHint text={newTabHint} />
                </a>
              </Button>
            ) : null}
            {project.links.appStore ? (
              <Button asChild variant="outline" size="sm">
                <a
                  href={project.links.appStore}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink className="size-4" />
                  {t("viewAppStore")}
                  <NewTabHint text={newTabHint} />
                </a>
              </Button>
            ) : null}
            {project.links.repo ? (
              <Button asChild variant="outline" size="sm">
                <a
                  href={project.links.repo}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <GithubIcon className="size-4" />
                  {t("viewSource")}
                  <NewTabHint text={newTabHint} />
                </a>
              </Button>
            ) : null}
          </div>
        ) : null}
      </ArticleHeader>

      {project.cover ? (
        <ViewTransition
          name={`project-cover-${slug}`}
          share="project-cover"
          default="none"
        >
          <Image
            src={project.cover.src}
            // An empty alt marks the cover as decorative, which is what it is
            // when the frontmatter says nothing about it: repeating the title
            // that the h1 above already carries only makes a screen reader say
            // the same words twice.
            alt={project.coverAlt ?? ""}
            width={project.cover.width}
            height={project.cover.height}
            placeholder="blur"
            blurDataURL={project.cover.blurDataURL}
            sizes="(min-width: 1024px) 72rem, 100vw"
            quality={90}
            className="w-full rounded-lg object-cover"
            priority
          />
        </ViewTransition>
      ) : null}

      <ArticleBody toc={project.toc}>
        <div className="prose-content">
          <MDXContent code={project.code} components={mdxComponents} />
        </div>

        <ShareCard
          locale={locale}
          kind="project"
          slug={slug}
          title={project.title}
        />
      </ArticleBody>

      <ContactCta scope="project" />
    </PageSection>
  );
}
