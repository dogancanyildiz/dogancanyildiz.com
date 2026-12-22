import { ArrowUpRight, ExternalLink } from "lucide-react";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { GithubIcon } from "@/components/ui/brand-icon";
import { Link } from "@/i18n/navigation";
import {
  ContentEntryBody,
  ContentEntryIndex,
} from "@/components/ui/content-entry";
import { NewTabHint } from "@/components/ui/new-tab-hint";
import { TechMark } from "@/components/ui/tech-mark";
import type { ProjectCardData } from "@/lib/content";
import { skillIconFor, techAbbr } from "@/lib/tech-icons";

/** Mark boxes shown before the rest collapses into a "+N" box. */
const MARK_LIMIT = 5;

/**
 * Cover slot: full width above the card below lg (first in the grid, spanning
 * both columns), the 19rem right column from lg up. Shared by the image and the
 * text cover so a project without a screenshot keeps the same footprint.
 */
const COVER_SLOT_CLASS =
  "order-first col-span-full mb-4 aspect-[16/10] md:aspect-[2/1] lg:order-none lg:col-span-1 lg:col-start-3 lg:row-start-1 lg:mb-0 lg:aspect-[16/10] lg:self-start";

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
  /** Load the first cover eagerly: set where it is the page's LCP element. */
  eagerFirstCover?: boolean;
}

/**
 * Server rendered on purpose: the card body pulls a simple-icons path per stack
 * entry, and none of it belongs in the browser bundle. Card
 * links opt out of prefetching, a listing page can hold a dozen of them and
 * each one would pull a full RSC payload on scroll.
 */
export async function ProjectList({
  projects,
  headingLevel = "h2",
  startIndex = 0,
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
      {projects.map((project, index) => (
        <li
          key={project.slug}
          className="content-entry entry-tick group lg:grid-cols-[3.5rem_minmax(0,1fr)_19rem]"
        >
          <ContentEntryIndex index={startIndex + index} />

          <ContentEntryBody>
            <div className="flex flex-wrap items-center gap-2">
              <span className="tag-pill">{project.year}</span>
              <span className="tag-pill max-w-full truncate">
                {project.role}
              </span>
            </div>

            <div className="flex items-start gap-3">
              <Heading className="min-w-0 flex-1 text-lg font-semibold leading-snug tracking-tight sm:text-xl">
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
              <ArrowUpRight className="entry-arrow mt-1" aria-hidden="true" />
            </div>

            <p className="outcome-accent">
              <span className="meta-label">{t("outcome")}</span>{" "}
              {project.outcome}
            </p>

            <p className="text-sm leading-relaxed text-muted-foreground">
              {project.summary}
            </p>

            <p className="text-sm leading-relaxed text-muted-foreground">
              <span className="meta-label">{t("stack")}</span>{" "}
              {project.stack.join(", ")}
            </p>

            {/* Reversed so the marks come first in the source yet sit at the
                bottom right, under the stretched title link like the rest. */}
            <div className="flex flex-row-reverse flex-wrap items-end justify-between gap-3 pt-1">
              {/* Decorative: the stack line above already names every item. */}
              <div
                className="flex flex-wrap justify-end gap-1.5"
                aria-hidden="true"
              >
                {project.stack.slice(0, MARK_LIMIT).map((item) => (
                  <TechMark
                    key={item}
                    iconPath={skillIconFor(item)?.path ?? null}
                    abbr={techAbbr(item)}
                  />
                ))}
                {project.stack.length > MARK_LIMIT ? (
                  <span className="tech-mark">
                    <span className="tech-mark-abbr">
                      +{project.stack.length - MARK_LIMIT}
                    </span>
                  </span>
                ) : null}
              </div>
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
            <div
              className={`relative overflow-hidden rounded-lg border border-border/70 ${COVER_SLOT_CLASS}`}
            >
              <Image
                src={project.cover.src}
                alt=""
                fill
                sizes="(min-width: 1024px) 304px, (min-width: 640px) 688px, 100vw"
                quality={75}
                className="object-cover object-top"
                loading={eagerFirstCover && index === 0 ? "eager" : "lazy"}
                fetchPriority={
                  eagerFirstCover && index === 0 ? "high" : undefined
                }
                placeholder={project.cover.blurDataURL ? "blur" : undefined}
                blurDataURL={project.cover.blurDataURL}
              />
            </div>
          ) : (
            <div
              className={`project-text-cover flex ${COVER_SLOT_CLASS}`}
              aria-hidden="true"
            >
              <span className="project-text-cover-title">{project.title}</span>
              <span className="project-text-cover-stack">
                {project.stack.slice(0, 4).map(techAbbr).join(" ")}
              </span>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
