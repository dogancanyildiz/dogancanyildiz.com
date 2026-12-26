import type { ReactNode } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { Download } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { SkillCategoryList } from "@/components/sections/skill-group-grid";
import { AboutSubnav } from "@/components/sections/about-subnav";
import { CertificateList } from "@/components/sections/certificate-list";
import { TestimonialsBand } from "@/components/sections/testimonials-band";
import { NewTabHint } from "@/components/ui/new-tab-hint";
import { ProfilePortrait } from "@/components/ui/profile-portrait";
import {
  ContentEntryBody,
  ContentEntryIndex,
} from "@/components/ui/content-entry";
import { PageHeader } from "@/components/ui/page-header";
import { ProfileLinks } from "@/components/sections/profile-links";
import { PageSection } from "@/components/layout/page-section";
import { ContactCta } from "@/components/sections/contact-cta";
import { PersonJsonLd } from "@/components/seo/person-jsonld";
import { Breadcrumb } from "@/components/seo/breadcrumb";
import {
  community,
  education,
  experience,
  skills,
  speaking,
} from "@/content/profile";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { UMAMI_EVENT, outboundEvent, umamiEvent } from "@/lib/analytics-events";
import { getProjects } from "@/lib/content";
import { availableCvLocales } from "@/lib/cv";
import { profileImagePath } from "@/lib/profile-image";
import { CV_PATHS } from "@/lib/site";
import { siteConfig } from "@/lib/site-config";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import { resolveLocale } from "@/lib/route-params";

interface AboutPageProps {
  params: Promise<{ lang: string }>;
}

export function generateStaticParams() {
  return routing.locales.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: AboutPageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: "about" });

  return buildPageMetadata(
    locale,
    { kind: "static", path: "/about" },
    {
      title: t("title"),
      description: t("description"),
    }
  );
}

export default async function AboutPage({ params }: AboutPageProps) {
  const locale = await resolveLocale(params);
  setRequestLocale(locale);

  const [t, tA11y] = await Promise.all([
    getTranslations({ locale, namespace: "about" }),
    getTranslations({ locale, namespace: "a11y" }),
  ]);
  const newTabHint = tA11y("opensInNewTab");
  const talks = speaking[locale];
  const roles = experience[locale];
  const communityRoles = community[locale];
  const schools = education[locale];
  const cvLocales = availableCvLocales(locale);
  const profileImageSrc = profileImagePath();
  const projectLink = (translationKey: string, label?: ReactNode) => {
    const project = getProjects(locale).find(
      (item) => item.translationKey === translationKey
    );
    if (!project) return label;
    return (
      <Link
        key={translationKey}
        href={{ pathname: "/projects/[slug]", params: { slug: project.slug } }}
        className={label ? "link-text" : "tag-pill tag-link"}
      >
        {label ?? project.title}
      </Link>
    );
  };

  return (
    <PageSection>
      {/* /hakkimda is the landing page for a "kimdir" query, so the Person node
          belongs here as well as on the home page. Same @id, so the two renders
          describe one entity; description is the visible lead below, never a
          hidden string. */}
      <PersonJsonLd
        locale={locale}
        description={t.markup("lead", { dravcore: (chunks) => chunks })}
        profilePage
      />
      <Breadcrumb locale={locale} items={[{ name: t("title") }]} />
      {/* Title and lead on the left, the portrait on the right from sm up; on
          a phone the portrait comes first so the page opens on the person,
          then the name. The photo lives only here, not on the home page
          (owner's call, 2026-09-08): the first screen belongs to the offer. */}
      <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between sm:gap-10">
        {/* Title, lead, the profile list and the CV buttons fill the column
            beside the portrait; before 2026-09-08 the CV sat further down
            and the space under the lead stood empty. */}
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <PageHeader
            as="h1"
            title={t("title")}
            description={t.rich("lead", {
              dravcore: (chunks) => (
                <a
                  href={siteConfig.person.founderOf.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-text"
                  {...outboundEvent(siteConfig.person.founderOf.url)}
                >
                  {chunks}
                  <NewTabHint text={newTabHint} />
                </a>
              ),
            })}
          />
          <ProfileLinks
            label={t("profilesLabel")}
            groupLabels={{
              professional: t("profileGroupProfessional"),
              content: t("profileGroupContent"),
              social: t("profileGroupSocial"),
            }}
            newTabHint={newTabHint}
          />
          {cvLocales.length > 0 ? (
            // One button per edition, the page's own language first as the
            // primary action and the other as an outline beside it. hrefLang and
            // type tell a crawler what sits behind each link, so the two PDFs
            // land in the index as a Turkish and an English document rather than
            // as duplicates of one another.
            <div className="flex flex-wrap gap-3">
              {cvLocales.map((cvLocale, index) => (
                <Button
                  key={cvLocale}
                  asChild
                  variant={index === 0 ? "default" : "outline"}
                >
                  <a
                    href={CV_PATHS[cvLocale]}
                    hrefLang={cvLocale}
                    type="application/pdf"
                    download
                    {...umamiEvent(UMAMI_EVENT.cvDownload, {
                      locale,
                      cv: cvLocale,
                    })}
                  >
                    <Download className="size-4" />
                    {t(cvLocale === "tr" ? "downloadCvTr" : "downloadCvEn")}
                  </a>
                </Button>
              ))}
            </div>
          ) : null}
        </div>
        {profileImageSrc ? (
          <ProfilePortrait
            src={profileImageSrc}
            // Describes the person in the photo, not the page. "About" told a
            // screen reader nothing the heading beside it had not said.
            alt={t("profileImageAlt")}
            className="order-first sm:order-none"
          />
        ) : null}
      </div>

      <div className="max-w-3xl space-y-4">
        <p className="section-copy">
          {t.rich("products", {
            stackcargo: (chunks) => projectLink("stack-cargo", chunks),
            ikonia: (chunks) => projectLink("ikonia", chunks),
            kenet: (chunks) => projectLink("kenet", chunks),
          })}
        </p>
        <p className="section-copy">{t("body1")}</p>
        <p className="section-copy">
          {t.rich("body2", {
            bilet: (chunks) => (
              <Link
                href={{
                  pathname: "/projects/[slug]",
                  params: {
                    slug:
                      locale === "tr"
                        ? "bilet-satin-alma-sistemi"
                        : "ticket-purchasing-system",
                  },
                }}
                className="link-text"
              >
                {chunks}
              </Link>
            ),
          })}
        </p>
        <p className="section-copy">
          {t.rich("body3", {
            hizmetler: (chunks) => (
              <Link href="/services" className="link-text">
                {chunks}
              </Link>
            ),
          })}
        </p>
      </div>

      <div className="flex flex-wrap gap-x-8 gap-y-4 border-t border-border pt-5">
        <div>
          <p className="meta-label">{t("nowLabel")}</p>
          <p className="mt-1 text-sm leading-relaxed text-foreground">
            {t("now")}
          </p>
        </div>
        <div>
          <p className="meta-label">{t("locationLabel")}</p>
          <p className="mt-1 text-sm leading-relaxed text-foreground">
            {t("location")}
          </p>
        </div>
      </div>

      {/* After the biography: the strip lists the sections below it. */}
      <AboutSubnav locale={locale} />

      {/* No top rule: the subnav's own bottom rule is right above. */}
      <section id="about-skills" className="space-y-5 scroll-mt-32">
        <h2 className="section-heading">{t("skillsTitle")}</h2>
        {/* SkillCategoryList sorts by group order itself; sorting here too
            just did the same work twice. */}
        <SkillCategoryList groups={skills[locale]} />
      </section>

      <section
        id="about-experience"
        className="space-y-5 border-t border-border pt-8 scroll-mt-32"
      >
        <h2 className="section-heading">{t("experienceTitle")}</h2>
        {roles.length > 0 ? (
          <ul className="content-stack">
            {roles.map((entry, index) => (
              <li
                key={`${entry.company}-${entry.period}`}
                className="content-entry hover:bg-transparent"
              >
                <ContentEntryIndex index={index} />
                {/* ContentEntryBody already applies space-y-3. */}
                <ContentEntryBody>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="tag-pill">{entry.period}</span>
                    <span className="tag-pill">{entry.location}</span>
                  </div>
                  <h3 className="text-base font-semibold leading-snug tracking-tight sm:text-lg">
                    {entry.role}
                  </h3>
                  <p className="meta-label">{entry.company}</p>
                  <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-foreground/90">
                    {entry.bullets.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                  {entry.projects ? (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <span className="meta-label">
                        {t("experienceProjects")}
                      </span>
                      {entry.projects.map((key) => projectLink(key))}
                    </div>
                  ) : null}
                  <ul className="flex flex-wrap gap-2 pt-1">
                    {entry.stack.map((item) => (
                      <li key={item}>
                        <span className="tag-pill normal-case tracking-normal">
                          {item}
                        </span>
                      </li>
                    ))}
                  </ul>
                </ContentEntryBody>
              </li>
            ))}
          </ul>
        ) : (
          <p className="section-copy">{t("emptyList")}</p>
        )}
      </section>

      <section
        id="about-community"
        className="space-y-5 border-t border-border pt-8 scroll-mt-32"
      >
        <h2 className="section-heading">{t("communityTitle")}</h2>
        {communityRoles.length > 0 ? (
          <ul className="content-stack">
            {communityRoles.map((entry, index) => (
              <li
                key={`${entry.organization}-${entry.period}`}
                className="content-entry hover:bg-transparent"
              >
                <ContentEntryIndex index={index} />
                <ContentEntryBody className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="tag-pill">{entry.period}</span>
                  </div>
                  <h3 className="text-base font-semibold leading-snug tracking-tight sm:text-lg">
                    {entry.organization}
                  </h3>
                  <p className="meta-label">{entry.role}</p>
                  <p className="text-sm leading-relaxed text-foreground/90">
                    {entry.description}
                  </p>
                </ContentEntryBody>
              </li>
            ))}
          </ul>
        ) : (
          <p className="section-copy">{t("emptyList")}</p>
        )}
      </section>

      {talks.length > 0 ? (
        <section
          id="about-speaking"
          className="space-y-5 border-t border-border pt-8 scroll-mt-32"
        >
          <h2 className="section-heading">{t("speakingTitle")}</h2>
          <ul className="divide-y divide-border">
            {talks.map((talk) => (
              <li
                key={`${talk.event}-${talk.date}`}
                className="py-4 text-sm text-foreground/90 first:pt-0"
              >
                {talk.event} · {talk.topic} · {talk.date}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section
        id="about-certificates"
        className="space-y-5 border-t border-border pt-8 scroll-mt-32"
      >
        <h2 className="section-heading">{t("certificatesTitle")}</h2>
        <CertificateList locale={locale} />
      </section>

      <section
        id="about-education"
        className="space-y-5 border-t border-border pt-8 scroll-mt-32"
      >
        <h2 className="section-heading">{t("educationTitle")}</h2>
        {schools.length > 0 ? (
          <ol className="ml-1 space-y-4 border-l border-border pl-5 sm:pl-8">
            {schools.map((entry) => (
              <li
                key={`${entry.school}-${entry.program}`}
                className="surface-panel relative flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:gap-6 sm:p-5"
              >
                <span
                  aria-hidden="true"
                  className="absolute top-1/2 -left-5 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background bg-muted-foreground sm:-left-8"
                />
                {/* White in both themes: the marks are drawn for paper, and
                    the Anadolu wordmark is dark red on the dark ground. */}
                <div className="flex h-16 w-28 shrink-0 items-center justify-center rounded-lg border border-border/60 bg-white p-2">
                  {entry.logo ? (
                    <Image
                      src={entry.logo.src}
                      // Decorative: the school is written out in the line
                      // beside it, and an alt here would say it twice.
                      alt=""
                      width={entry.logo.width}
                      height={entry.logo.height}
                      sizes="96px"
                      className="h-12 w-auto max-w-full object-contain"
                    />
                  ) : null}
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <h3 className="text-base font-semibold leading-snug tracking-tight">
                    {entry.program}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {entry.school}
                  </p>
                </div>
                <span className="tag-pill shrink-0 self-start sm:self-center">
                  {entry.period}
                </span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="section-copy">{t("emptyList")}</p>
        )}
      </section>

      <section
        id="about-languages"
        className="space-y-3 border-t border-border pt-8 scroll-mt-32"
      >
        <h2 className="section-heading">{t("languagesTitle")}</h2>
        <p className="section-copy">{t("languages")}</p>
      </section>

      <div id="about-testimonials" className="scroll-mt-32">
        <TestimonialsBand locale={locale} title={t("testimonialsTitle")} />
      </div>

      <ContactCta />
    </PageSection>
  );
}
