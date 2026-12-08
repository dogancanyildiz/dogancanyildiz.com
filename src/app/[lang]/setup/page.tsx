import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ContactCta } from "@/components/sections/contact-cta";
import { PageSection } from "@/components/layout/page-section";
import { PageHeader } from "@/components/ui/page-header";
import { TechMark } from "@/components/ui/tech-mark";
import { Breadcrumb } from "@/components/seo/breadcrumb";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import { resolveLocale } from "@/lib/route-params";
import { skillIconFor, techAbbr } from "@/lib/tech-icons";

/**
 * Only what the repository shows (package.json, the workflows, the
 * Dockerfile) or what the owner listed; no hardware. `key` is the message
 * key under setup.items, `name` the product name printed as is.
 */
const GROUPS = [
  {
    key: "site",
    items: [
      { key: "nextjs", name: "Next.js 16", icon: "Next.js" },
      { key: "react", name: "React 19", icon: "React" },
      { key: "nextIntl", name: "next-intl", icon: "next-intl" },
      { key: "tailwind", name: "Tailwind CSS 4", icon: "Tailwind CSS" },
      { key: "shadcn", name: "shadcn/ui", icon: "shadcn/ui" },
      { key: "velite", name: "Velite", icon: "Velite" },
      { key: "vitest", name: "Vitest", icon: "Vitest" },
    ],
  },
  {
    key: "delivery",
    items: [
      { key: "coolify", name: "Coolify", icon: "Coolify" },
      { key: "docker", name: "Docker", icon: "Docker" },
      { key: "cloudflare", name: "Cloudflare", icon: "Cloudflare" },
      {
        key: "githubActions",
        name: "GitHub Actions",
        icon: "GitHub Actions",
      },
      { key: "umami", name: "Umami", icon: "Umami" },
    ],
  },
  {
    key: "dev",
    items: [
      { key: "macos", name: "macOS", icon: "macOS" },
      { key: "zsh", name: "zsh", icon: "zsh" },
      { key: "claudeCode", name: "Claude Code", icon: "Claude Code" },
      { key: "herdr", name: "Herdr", icon: "Herdr" },
      { key: "antigravity", name: "Antigravity", icon: "Antigravity" },
      { key: "copilot", name: "GitHub Copilot", icon: "GitHub Copilot" },
    ],
  },
] as const;

/** The Herdr row links to the project page of the mod built on it. */
const HERDR_PROJECT_SLUG = "herdr-agent-hq";

export function generateStaticParams() {
  return routing.locales.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: "setup" });

  return buildPageMetadata(
    locale,
    { kind: "static", path: "/setup" },
    {
      title: t("title"),
      description: t("description"),
    }
  );
}

export default async function SetupPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const locale = await resolveLocale(params);
  setRequestLocale(locale);

  const [t, tGroup, tItem] = await Promise.all([
    getTranslations({ locale, namespace: "setup" }),
    getTranslations({ locale, namespace: "setup.groups" }),
    getTranslations({ locale, namespace: "setup.items" }),
  ]);

  return (
    <PageSection>
      <Breadcrumb locale={locale} items={[{ name: t("title") }]} />
      <PageHeader as="h1" title={t("title")} description={t("description")} />
      <div className="border-t border-border">
        {GROUPS.map((group) => (
          <section
            key={group.key}
            id={group.key}
            aria-labelledby={`${group.key}-heading`}
            className="note-group"
          >
            <div className="note-group-aside">
              <h2
                id={`${group.key}-heading`}
                className="text-lg font-semibold tracking-tight"
              >
                <a href={`#${group.key}`} className="no-underline">
                  {tGroup(group.key)}
                </a>
              </h2>
            </div>
            <ul className="note-list">
              {group.items.map((item) => (
                <li key={item.key} className="flex items-start gap-4 py-4">
                  <TechMark
                    iconPath={skillIconFor(item.icon)?.path ?? null}
                    abbr={techAbbr(item.icon)}
                    className="mt-0.5"
                  />
                  <div className="min-w-0 space-y-1">
                    <p className="font-semibold leading-snug tracking-tight">
                      {item.name}
                    </p>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {tItem(item.key)}
                      {item.key === "herdr" ? (
                        <>
                          {" "}
                          <Link
                            href={{
                              pathname: "/projects/[slug]",
                              params: { slug: HERDR_PROJECT_SLUG },
                            }}
                            prefetch={false}
                            className="text-foreground underline decoration-primary/60 underline-offset-4 transition-colors hover:text-primary"
                          >
                            {t("herdrProject")}
                          </Link>
                        </>
                      ) : null}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <ContactCta />
    </PageSection>
  );
}
