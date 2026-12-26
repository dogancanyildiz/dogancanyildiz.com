import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ContentEntryBody } from "@/components/ui/content-entry";
import { PageHeader } from "@/components/ui/page-header";
import { experience } from "@/content/profile";
import type { Locale } from "@/lib/content";

interface ExperienceSummaryProps {
  locale: Locale;
}

export async function ExperienceSummary({ locale }: ExperienceSummaryProps) {
  const t = await getTranslations({ locale, namespace: "home" });
  const current = experience[locale].filter((entry) => entry.current);
  if (current.length === 0) return null;

  return (
    <section aria-labelledby="home-experience-heading" className="space-y-8">
      <PageHeader
        as="h2"
        titleId="home-experience-heading"
        title={t("experienceTitle")}
        description={t("experienceDescription")}
        action={
          <Link
            href={{ pathname: "/about", hash: "about-experience" }}
            className="link-action tap-target text-sm"
          >
            {t("experienceLink")}
          </Link>
        }
      />
      <ul className="content-stack">
        {/* Concurrent roles, not a sequence, so no number and no column. */}
        {current.map((entry) => (
          <li
            key={`${entry.company}-${entry.period}`}
            className="content-entry grid-cols-1 hover:bg-transparent sm:grid-cols-1"
          >
            <ContentEntryBody className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="tag-pill">{entry.period}</span>
                <span className="tag-pill">{entry.location}</span>
              </div>
              <h3 className="text-lg font-semibold leading-snug tracking-tight sm:text-xl">
                {entry.role}
              </h3>
              <p className="meta-label">{entry.company}</p>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {entry.bullets[0]}
              </p>
            </ContentEntryBody>
          </li>
        ))}
      </ul>
    </section>
  );
}
