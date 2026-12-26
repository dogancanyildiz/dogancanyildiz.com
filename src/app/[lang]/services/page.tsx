import type { Metadata } from "next";
import type { ReactNode } from "react";
import {
  AppWindow,
  ArrowDown,
  ArrowUpRight,
  Building2,
  Check,
  ChevronDown,
  Rocket,
  type LucideIcon,
} from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/lib/content";
import { PageHeader } from "@/components/ui/page-header";
import { NewTabHint } from "@/components/ui/new-tab-hint";
import { SkillTag } from "@/components/ui/skill-tag";
import { PageSection } from "@/components/layout/page-section";
import { ServicesSubnav } from "@/components/sections/services-subnav";
import { ContactCta } from "@/components/sections/contact-cta";
import { Breadcrumb } from "@/components/seo/breadcrumb";
import { JsonLd } from "@/components/seo/json-ld";
import { outboundEvent } from "@/lib/analytics-events";
import { buildFaqPage, buildServices } from "@/lib/seo/jsonld";
import { absoluteUrl } from "@/lib/seo/alternates";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import { resolveLocale } from "@/lib/route-params";
import { routing } from "@/i18n/routing";

interface ServicesPageProps {
  params: Promise<{ lang: string }>;
}

export function generateStaticParams() {
  return routing.locales.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: ServicesPageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: "services" });

  // absoluteTitle because the title already carries the site name after the
  // pipe; the layout's "%s | name" template would otherwise double it.
  return buildPageMetadata(
    locale,
    { kind: "static", path: "/services" },
    {
      title: t("title"),
      description: t("description"),
      absoluteTitle: true,
    }
  );
}

/**
 * Content detail and blog slugs differ per locale (the Turkish renames of the
 * ticket and CCNA entries), so the inline evidence links resolve their slug
 * from the active locale rather than hard coding one shape.
 */
function projectSlugs(locale: Locale) {
  return {
    koklu: "koklu-hukuk",
    ikonia: "ikonia",
    kenet: "kenet",
    wikonya: "wikonya",
    stackCargo: "stack-cargo",
    ticket:
      locale === "tr" ? "bilet-satin-alma-sistemi" : "ticket-purchasing-system",
  };
}

function postSlugs(locale: Locale) {
  return {
    coolify:
      locale === "tr"
        ? "coolify-ile-kendi-sunucumda"
        : "self-hosting-with-coolify",
    ccna:
      locale === "tr"
        ? "ccna-dan-web-guvenligine"
        : "from-ccna-to-web-security",
  };
}

// Rich-text chunk renderers for the inline case and post links. Lower-cased
// and returning through a Link so the t.rich tag callbacks stay call
// expressions rather than inline component definitions.
function renderProjectLink(slug: string, chunks: ReactNode) {
  return (
    <Link
      href={{ pathname: "/projects/[slug]", params: { slug } }}
      className="link-text"
    >
      {chunks}
    </Link>
  );
}

function renderPostLink(slug: string, chunks: ReactNode) {
  return (
    <Link
      href={{ pathname: "/blog/[slug]", params: { slug } }}
      className="link-text"
    >
      {chunks}
    </Link>
  );
}

interface Service {
  id: string;
  icon: LucideIcon;
  name: string;
  title: string;
  pill: string;
  summary: string;
  gets: string[];
  audience: string;
  proofs: Proof[];
  body: string[];
  limit: string;
  tags: string[];
}

/** One real job behind an offer. No href while the job has no page here. */
interface Proof {
  name: string;
  note: string;
  href?: ContentHref;
}

type ContentHref =
  | { pathname: "/projects/[slug]"; params: { slug: string } }
  | { pathname: "/blog/[slug]"; params: { slug: string } };

function projectHref(slug: string): ContentHref {
  return { pathname: "/projects/[slug]", params: { slug } };
}

function postHref(slug: string): ContentHref {
  return { pathname: "/blog/[slug]", params: { slug } };
}

interface Faq {
  q: string;
  a: string;
  /** Printed under the answer, outside the text the JSON-LD repeats. */
  more?: ReactNode;
}

export default async function ServicesPage({ params }: ServicesPageProps) {
  const locale = await resolveLocale(params);
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: "services" });
  const project = projectSlugs(locale);
  const post = postSlugs(locale);

  // One record per offer: the overview card at the top and the detail band
  // below read the same entry, so the two can never name different things.
  const services: Service[] = [
    {
      id: "services-corporate",
      icon: Building2,
      name: t("navCorporate"),
      title: t("s1Title"),
      pill: t("s1Pill"),
      summary: t("s1Summary"),
      gets: [t("s1Get1"), t("s1Get2"), t("s1Get3"), t("s1Get4")],
      audience: t("s1For"),
      proofs: [
        {
          name: "Köklü Hukuk ve Danışmanlık",
          note: t("s1ProofKoklu"),
          href: projectHref(project.koklu),
        },
        {
          name: "İkonia",
          note: t("s1ProofIkonia"),
          href: projectHref(project.ikonia),
        },
      ],
      body: [t("s1p2"), t("s1p3")],
      limit: t("s1Limit"),
      tags: ["Next.js", "TypeScript", "Tailwind CSS", "Three.js"],
    },
    {
      id: "services-app",
      icon: AppWindow,
      name: t("navApp"),
      title: t("s2Title"),
      pill: t("s2Pill"),
      summary: t("s2Summary"),
      gets: [t("s2Get1"), t("s2Get2"), t("s2Get3"), t("s2Get4")],
      audience: t("s2For"),
      proofs: [
        {
          name: "Stack Cargo",
          note: t("s2ProofCargo"),
          href: projectHref(project.stackCargo),
        },
        { name: "Dravcore Mail", note: t("s2ProofMail") },
        {
          name: "Kenet",
          note: t("s2ProofKenet"),
          href: projectHref(project.kenet),
        },
        {
          name: "Wikonya",
          note: t("s2ProofWikonya"),
          href: projectHref(project.wikonya),
        },
      ],
      body: [t("s2p1"), t("s2p2"), t("s2p3")],
      limit: t("s2Limit"),
      tags: [
        "Next.js",
        "React",
        "TypeScript",
        "Node.js",
        "Express",
        "PHP",
        "PostgreSQL",
        "MySQL",
        "MongoDB",
        "SQLite",
      ],
    },
    {
      id: "services-deployment",
      icon: Rocket,
      name: t("navDeployment"),
      title: t("s3Title"),
      pill: t("s3Pill"),
      summary: t("s3Summary"),
      gets: [t("s3Get1"), t("s3Get2"), t("s3Get3"), t("s3Get4"), t("s3Get5")],
      audience: t("s3For"),
      proofs: [
        {
          name: "Stack Cargo",
          note: t("s3ProofCargo"),
          href: projectHref(project.stackCargo),
        },
        {
          name: t("s3ProofSiteName"),
          note: t("s3ProofSite"),
          href: postHref(post.coolify),
        },
      ],
      body: [t("s3p1")],
      limit: t("s3Limit"),
      tags: ["Docker", "GitHub Actions", "Coolify", "Traefik"],
    },
  ];

  const steps = [
    { title: t("step1Title"), body: t("step1Body") },
    { title: t("step2Title"), body: t("step2Body") },
    { title: t("step3Title"), body: t("step3Body") },
    { title: t("step4Title"), body: t("step4Body") },
    { title: t("step5Title"), body: t("step5Body") },
    { title: t("step6Title"), body: t("step6Body") },
  ];

  const tNav = await getTranslations({ locale, namespace: "nav" });
  const tA11y = await getTranslations({ locale, namespace: "a11y" });

  const sourceLink = (href: string, label: string) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="link-action tap-target"
      {...outboundEvent(href)}
    >
      {label}
      <ArrowUpRight className="size-4" aria-hidden="true" />
      <NewTabHint text={tA11y("opensInNewTab")} />
    </a>
  );

  const faqGroups: { id: string; title: string; items: Faq[] }[] = [
    {
      id: "faq-price",
      title: t("faqGroupPrice"),
      items: [
        { q: t("faq1Q"), a: t("faq1A") },
        { q: t("faq2Q"), a: t("faq2A") },
        { q: t("faq6Q"), a: t("faq6A") },
      ],
    },
    {
      id: "faq-build",
      title: t("faqGroupBuild"),
      items: [
        { q: t("faq7Q"), a: t("faq7A") },
        { q: t("faq4Q"), a: t("faq4A") },
        {
          q: t("faq8Q"),
          a: t("faq8A"),
          more: sourceLink(
            `https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes?hl=${locale}`,
            t("faq8More")
          ),
        },
        { q: t("faq9Q"), a: t("faq9A") },
        {
          q: t("faq10Q"),
          a: t("faq10A"),
          more: sourceLink(
            `https://developers.google.com/search/docs/fundamentals/ai-optimization-guide?hl=${locale}`,
            t("faq10More")
          ),
        },
      ],
    },
    {
      id: "faq-ownership",
      title: t("faqGroupOwnership"),
      items: [
        {
          q: t("faq5Q"),
          a: t("faq5A"),
          more: (
            <Link
              href={postHref(post.coolify)}
              className="link-action tap-target"
            >
              {t("faq5More")}
            </Link>
          ),
        },
        { q: t("faq11Q"), a: t("faq11A") },
        { q: t("faq12Q"), a: t("faq12A") },
      ],
    },
    {
      id: "faq-working",
      title: t("faqGroupWorking"),
      items: [
        { q: t("faq3Q"), a: t("faq3A") },
        { q: t("faq13Q"), a: t("faq13A") },
      ],
    },
  ];
  const faqs = faqGroups.flatMap((group) => group.items);

  // serviceType and the offer catalog name the three services the page prints
  // below; security is not sold, so it is not an offer. areaServed carries
  // the visible Konya/Türkiye pair.
  const serviceSchema = buildServices(locale, {
    name: t("h1"),
    description: t("lead"),
    url: absoluteUrl(locale, "/services"),
    areaCity: "Konya",
    areaCountry: "Türkiye",
    offers: [
      { name: t("s1Title"), description: t("s1Summary") },
      { name: t("s2Title"), description: t("s2Summary") },
      { name: t("s3Title"), description: t("s3Summary") },
    ],
  });
  const faqSchema = buildFaqPage(
    faqs.map((item) => ({ question: item.q, answer: item.a }))
  );

  return (
    <PageSection>
      <JsonLd data={serviceSchema} />
      <JsonLd data={faqSchema} />
      <Breadcrumb locale={locale} items={[{ name: tNav("services") }]} />
      <PageHeader
        as="h1"
        eyebrow={t("eyebrow")}
        title={t("h1")}
        description={t("intro")}
      />

      {/* The three offers side by side. The cards share their rows through a
          subgrid, so audience and example work line up across the columns and
          can be compared; not the numbered list the projects page uses. */}
      <section aria-labelledby="services-overview-heading">
        <h2 id="services-overview-heading" className="sr-only">
          {t("overviewLabel")}
        </h2>
        <ul className="grid gap-4 lg:grid-cols-3">
          {services.map((service) => {
            const Icon = service.icon;
            return (
              <li
                key={service.id}
                className="surface-panel grid gap-4 p-5 sm:p-6 lg:row-span-4 lg:grid-rows-subgrid"
              >
                <div className="flex items-start gap-4">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-border bg-muted text-foreground">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 space-y-1">
                    <h3 className="text-lg font-semibold leading-snug tracking-tight">
                      {service.name}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {service.summary}
                    </p>
                  </div>
                </div>
                <div className="border-t border-border pt-4">
                  <p className="meta-label">{t("forLabel")}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-foreground">
                    {service.audience}
                  </p>
                </div>
                <div className="border-t border-border pt-4">
                  <p className="meta-label">{t("proofShortLabel")}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-foreground">
                    {service.proofs.map((proof) => proof.name).join(", ")}
                  </p>
                </div>
                <a
                  href={`#${service.id}`}
                  className="link-action tap-target self-end justify-self-start"
                >
                  {t("detailLink")}
                  <span className="sr-only">: {service.name}</span>
                  <ArrowDown className="size-4" aria-hidden="true" />
                </a>
              </li>
            );
          })}
        </ul>
        {/* Not a fourth card: it is not sold, so it reads as a dashed note. */}
        <p className="mt-4 rounded-2xl border border-dashed border-border-strong px-5 py-3 text-sm leading-relaxed text-muted-foreground sm:px-6">
          <a href="#services-security" className="link-action min-h-6">
            {t("navSecurity")}
          </a>
          {" · "}
          {t("s4Summary")}
        </p>
      </section>

      <div className="space-y-5 border-y border-border py-6">
        <p className="section-copy max-w-4xl">{t("lead")}</p>
        <dl className="flex flex-wrap gap-x-8 gap-y-4">
          <div>
            <dt className="meta-label">{t("locationLabel")}</dt>
            <dd className="mt-1 text-sm leading-relaxed text-foreground">
              {t("locationValue")}
            </dd>
          </div>
          <div>
            <dt className="meta-label">{t("workLabel")}</dt>
            <dd className="mt-1 text-sm leading-relaxed text-foreground">
              {t("workValue")}
            </dd>
          </div>
          <div>
            <dt className="meta-label">{t("contactLabel")}</dt>
            <dd className="mt-1 text-sm leading-relaxed text-foreground">
              {t("contactValue")}
            </dd>
          </div>
        </dl>
      </div>

      <ServicesSubnav locale={locale} />

      <section aria-labelledby="services-detail-heading" className="space-y-2">
        <h2 id="services-detail-heading" className="section-heading">
          {t("detailsTitle")}
        </h2>
        {services.map((service) => {
          const Icon = service.icon;
          return (
            <article
              key={service.id}
              id={service.id}
              aria-labelledby={`${service.id}-title`}
              className="grid scroll-mt-32 gap-6 border-b border-border py-10 last:border-b-0 md:grid-cols-[15rem_minmax(0,1fr)] md:gap-10 lg:grid-cols-[18rem_minmax(0,1fr)]"
            >
              <header className="space-y-3 self-start md:sticky md:top-36">
                <span className="flex size-11 items-center justify-center rounded-xl border border-border bg-muted text-foreground">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span className="tag-pill">{service.pill}</span>
                <h3
                  id={`${service.id}-title`}
                  className="text-xl font-semibold leading-snug tracking-tight sm:text-2xl"
                >
                  {service.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {service.summary}
                </p>
              </header>

              <div className="min-w-0 space-y-6">
                <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
                  <div className="surface-panel p-5">
                    <h4 className="meta-label">{t("getLabel")}</h4>
                    <ul className="mt-3 space-y-2.5">
                      {service.gets.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-sm leading-relaxed text-foreground"
                        >
                          <Check
                            className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                            aria-hidden="true"
                          />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="surface-panel p-5">
                    <h4 className="meta-label">{t("limitLabel")}</h4>
                    <p className="mt-3 text-sm leading-relaxed text-foreground">
                      {service.limit}
                    </p>
                  </div>
                </div>

                {service.body.map((paragraph) => (
                  <p key={paragraph} className="section-copy">
                    {paragraph}
                  </p>
                ))}

                <div>
                  <h4 className="meta-label">{t("proofLabel")}</h4>
                  <ul className="mt-3 divide-y divide-border border-y border-border">
                    {service.proofs.map((proof) => (
                      <li
                        key={proof.name}
                        className="grid gap-1 py-4 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-6"
                      >
                        <p className="text-sm font-semibold leading-relaxed text-foreground">
                          {proof.href ? (
                            <Link href={proof.href} className="link-text">
                              {proof.name}
                            </Link>
                          ) : (
                            proof.name
                          )}
                        </p>
                        <p className="text-sm leading-relaxed text-muted-foreground">
                          {proof.note}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <h4 className="meta-label">{t("stackLabel")}</h4>
                  <ul className="flex flex-wrap gap-2">
                    {service.tags.map((tag) => (
                      <li key={tag}>
                        <SkillTag label={tag} />
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      <section
        id="services-security"
        aria-labelledby="services-security-title"
        className="max-w-4xl scroll-mt-32 space-y-4 rounded-2xl border border-dashed border-border-strong p-5 sm:p-6"
      >
        <p className="meta-label">{t("s4Pill")}</p>
        <h2
          id="services-security-title"
          className="text-lg font-semibold leading-snug tracking-tight sm:text-xl"
        >
          {t("s4Title")}
        </h2>
        <p className="section-copy">{t("s4p1")}</p>
        <p className="section-copy">
          {t.rich("s4p2", {
            bilet: (chunks) => renderProjectLink(project.ticket, chunks),
            ratelimit: (chunks) => renderPostLink(post.ccna, chunks),
          })}
        </p>
        <p className="limit-accent">
          <span className="meta-label">{t("limitLabel")}</span> {t("s4Limit")}
        </p>
      </section>

      <section
        id="services-process"
        className="surface-panel scroll-mt-32 space-y-8 p-5 sm:p-8"
      >
        <div className="space-y-2">
          <h2 className="section-heading">{t("processTitle")}</h2>
          <p className="section-copy">{t("processIntro")}</p>
        </div>
        {/* Vertical on small screens, one row of six from lg; the connector
            is a plain rule, no motion. */}
        <ol className="grid gap-6 lg:grid-cols-6 lg:gap-4">
          {steps.map((step, index) => (
            <li
              key={step.title}
              className="relative flex gap-4 lg:flex-col lg:gap-3"
            >
              {index < steps.length - 1 ? (
                <span
                  aria-hidden="true"
                  className="absolute top-10 -bottom-6 left-[1.1875rem] w-px bg-border lg:top-5 lg:right-[-1rem] lg:bottom-auto lg:left-12 lg:h-px lg:w-auto"
                />
              ) : null}
              <span
                aria-hidden="true"
                className="relative flex size-10 shrink-0 items-center justify-center rounded-full border border-border-strong bg-background font-mono text-sm font-medium tabular-nums text-foreground"
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <div className="space-y-1 pt-2 lg:pt-0">
                <h3 className="text-base font-semibold leading-snug tracking-tight">
                  {step.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {step.body}
                </p>
              </div>
            </li>
          ))}
        </ol>
        <div>
          <p className="meta-label">{t("responseTimeLabel")}</p>
          <p className="mt-1 text-sm leading-relaxed text-foreground">
            {t("processOutro")}
          </p>
        </div>
      </section>

      <section id="services-faq" className="scroll-mt-32 space-y-2">
        <div className="space-y-2">
          <p className="eyebrow">{t("faqEyebrow")}</p>
          <h2 className="section-heading">{t("faqTitle")}</h2>
          <p className="section-copy">{t("faqIntro")}</p>
        </div>
        {/* faqs, which feeds buildFaqPage above, is these groups flattened, so
            the FAQPage JSON-LD and the visible answers stay word for word
            identical. */}
        {faqGroups.map((group) => (
          <section
            key={group.id}
            aria-labelledby={group.id}
            className="grid gap-2 py-6 md:grid-cols-[15rem_minmax(0,1fr)] md:gap-10 lg:grid-cols-[18rem_minmax(0,1fr)]"
          >
            <h3
              id={group.id}
              className="text-lg font-semibold leading-snug tracking-tight md:pt-4"
            >
              {group.title}
            </h3>
            <div className="divide-y divide-border border-y border-border">
              {group.items.map((item) => (
                <details key={item.q} className="group">
                  <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 py-4 text-foreground [&::-webkit-details-marker]:hidden">
                    <h4 className="text-base font-medium leading-snug">
                      {item.q}
                    </h4>
                    <ChevronDown
                      className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180 motion-reduce:transition-none"
                      aria-hidden="true"
                    />
                  </summary>
                  <div className="space-y-2 pb-5">
                    <p className="section-copy">{item.a}</p>
                    {item.more ? <p>{item.more}</p> : null}
                  </div>
                </details>
              ))}
            </div>
          </section>
        ))}
      </section>

      <ContactCta scope="services" />
    </PageSection>
  );
}
