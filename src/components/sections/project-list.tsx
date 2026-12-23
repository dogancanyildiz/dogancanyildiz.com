import { ArrowUpRight, ExternalLink } from "lucide-react";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { ViewTransition } from "react";
import { GithubIcon } from "@/components/ui/brand-icon";
import { Link } from "@/i18n/navigation";
import {
  ContentEntryBody,
  ContentEntryIndex,
} from "@/components/ui/content-entry";
import { NewTabHint } from "@/components/ui/new-tab-hint";
import { ProjectMotifCover } from "@/components/ui/project-motif-cover";
import type { ProjectCardData } from "@/lib/content";
import { cn } from "@/lib/utils";

/**
 * Cover slot: full width above the card below lg (first in the grid, spanning
 * both columns), the 19rem right column from lg up. Shared by the image and the
 * motif cover so a project without a screenshot keeps the same footprint.
 */
const COVER_SLOT_CLASS =
  "order-first col-span-full mb-4 aspect-[16/10] md:aspect-[2/1] lg:order-none lg:col-span-1 lg:col-start-3 lg:row-start-1 lg:mb-0 lg:aspect-[16/10] lg:self-start";

/** Featured project: full width at every size, in the ratio of the cover files. */
const FEATURED_COVER_SLOT_CLASS =
  "order-first col-span-full mb-4 aspect-[40/21] sm:mb-6";

/** Rendered cover widths; a year band takes 11.5rem beside the cards from lg. */
const COVER_SIZES = "(min-width: 1024px) 304px, calc(100vw - 2rem)";
const FEATURED_COVER_SIZES = "(min-width: 1152px) 1104px, calc(100vw - 2rem)";
const FEATURED_BAND_COVER_SIZES =
  "(min-width: 1152px) 920px, (min-width: 1024px) calc(100vw - 14.5rem), calc(100vw - 2rem)";

/**
 * The pill typography alone is about 19px tall. min-h-6 lifts these badge links
 * to the 24x24 CSS px floor WCAG 2.2 SC 2.5.8 asks for without stretching them
 * to the 44px .tap-target used for standalone controls.
 */
const BADGE_LINK_CLASS =
  "tag-pill inline-flex min-h-6 items-center gap-1.5 border-border-strong normal-case tracking-normal text-foreground transition-colors hover:border-primary/40 hover:text-primary";

interface ProjectListProps {
  projects: ProjectCardData[];
  /** h2 when the list sits directly under the page h1, h3 under a section h2. */
  headingLevel?: "h2" | "h3";
  /** Row number of the first card, so year bands keep one running count. */
  startIndex?: number;
  /** Draw the first project large, with a full width cover. */
  featureFirst?: boolean;
  /** The list sits under a year heading, so the cards do not repeat the year. */
  inYearBand?: boolean;
  /** Load the first cover eagerly: set where it is the page's LCP element. */
  eagerFirstCover?: boolean;
}

/**
 * Server rendered on purpose, nothing here needs the browser. Card links opt
 * out of prefetching, a listing page can hold a dozen of them and each one
 * would pull a full RSC payload on scroll.
 */
export async function ProjectList({
  projects,
  headingLevel = "h2",
  startIndex = 0,
  featureFirst = false,
  inYearBand = false,
  eagerFirstCover = false,
}: ProjectListProps) {
  const Heading = headingLevel;
  const [t, tA11y] = await Promise.all([
    getTranslations("projects"),
    getTranslations("a11y"),
  ]);
  const newTabHint = tA11y("opensInNewTab");

  return (
    <ul className="content-stack">
      {projects.map((project, index) => {
        const featured = featureFirst && index === 0;
        const eager = eagerFirstCover && index === 0;
        const coverSlot = featured
          ? FEATURED_COVER_SLOT_CLASS
          : COVER_SLOT_CLASS;

        return (
          <li
            key={project.slug}
            className={cn(
              "content-entry entry-tick group",
              !featured && "lg:grid-cols-[3.5rem_minmax(0,1fr)_19rem]"
            )}
          >
            <ContentEntryIndex index={startIndex + index} />

            <ContentEntryBody
              className={cn(
                featured &&
                  "lg:grid lg:grid-cols-2 lg:items-start lg:gap-x-10 lg:space-y-0"
              )}
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  {inYearBand ? null : (
                    <span className="tag-pill">{project.year}</span>
                  )}
                  <span className="tag-pill">{project.role}</span>
                </div>

                <div className="flex items-start gap-3">
                  <Heading
                    className={cn(
                      "min-w-0 flex-1 font-semibold leading-snug tracking-tight",
                      featured ? "text-2xl sm:text-3xl" : "text-lg sm:text-xl"
                    )}
                  >
                    <Link
                      href={{
                        pathname: "/projects/[slug]",
                        params: { slug: project.slug },
                      }}
                      prefetch={false}
                      className="after:absolute after:inset-0 text-foreground no-underline transition-colors group-hover:text-primary"
                    >
                      {project.title}
                    </Link>
                  </Heading>
                  <ArrowUpRight
                    className="entry-arrow mt-1"
                    aria-hidden="true"
                  />
                </div>

                <p className={cn("outcome-accent", featured && "sm:text-base")}>
                  <span className="meta-label">{t("outcome")}</span>{" "}
                  {project.outcome}
                </p>
              </div>

              <div className="space-y-3">
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {project.summary}
                </p>

                <p className="text-sm leading-relaxed text-muted-foreground">
                  <span className="meta-label">{t("stack")}</span>{" "}
                  {project.stack.join(", ")}
                </p>

                {project.liveUrl || project.repoUrl ? (
                  <div className="relative z-10 flex flex-wrap gap-2">
                    {project.liveUrl ? (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={BADGE_LINK_CLASS}
                      >
                        <ExternalLink className="size-3" aria-hidden="true" />
                        {t("viewLive")}
                        {/* Every card carries the same two labels, so without
                        the project name a screen reader's link list reads
                        "Live site, Live site, Live site". */}
                        <span className="sr-only">, {project.title}</span>
                        <NewTabHint text={newTabHint} />
                      </a>
                    ) : null}
                    {project.repoUrl ? (
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={BADGE_LINK_CLASS}
                      >
                        <GithubIcon className="size-3" aria-hidden="true" />
                        {t("viewSource")}
                        <span className="sr-only">, {project.title}</span>
                        <NewTabHint text={newTabHint} />
                      </a>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </ContentEntryBody>

            {project.cover ? (
              // Pairs with the same name on the detail page: the cover moves
              // into place there. Without support the page just changes.
              <ViewTransition
                name={`project-cover-${project.slug}`}
                share="project-cover"
                default="none"
              >
                <div
                  className={cn(
                    "relative overflow-hidden rounded-lg border border-border/70",
                    coverSlot
                  )}
                >
                  <Image
                    src={project.cover.src}
                    alt=""
                    fill
                    sizes={
                      !featured
                        ? COVER_SIZES
                        : inYearBand
                          ? FEATURED_BAND_COVER_SIZES
                          : FEATURED_COVER_SIZES
                    }
                    quality={90}
                    className="object-cover object-top"
                    loading={eager ? "eager" : "lazy"}
                    fetchPriority={eager ? "high" : undefined}
                    placeholder={project.cover.blurDataURL ? "blur" : undefined}
                    blurDataURL={project.cover.blurDataURL}
                  />
                </div>
              </ViewTransition>
            ) : (
              <ProjectMotifCover
                projectKey={project.key}
                title={project.title}
                className={coverSlot}
              />
            )}
          </li>
        );
      })}
    </ul>
  );
}
