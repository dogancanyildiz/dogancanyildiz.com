import type { Metadata } from "next";
import {
  getFormatter,
  getTranslations,
  setRequestLocale,
} from "next-intl/server";
import { routing } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import { resolveLocale } from "@/lib/route-params";
import { CONTACT_EMAIL_PUBLIC } from "@/lib/site";
import { PageHeader } from "@/components/ui/page-header";
import { PageSection } from "@/components/layout/page-section";

interface PrivacyPageProps {
  params: Promise<{ lang: string }>;
}

/** Bumped by hand whenever the text of the notice changes. */
const UPDATED_AT = "2026-12-26";

const COLUMNS = [
  "columns.name",
  "columns.data",
  "columns.purpose",
  "columns.basis",
  "columns.retention",
] as const;

/** One key per entry of COLUMNS, in the same order. */
const ROWS = [
  [
    "rows.quote.name",
    "rows.quote.data",
    "rows.quote.purpose",
    "rows.quote.basis",
    "rows.quote.retention",
  ],
  [
    "rows.message.name",
    "rows.message.data",
    "rows.message.purpose",
    "rows.message.basis",
    "rows.message.retention",
  ],
  [
    "rows.formLog.name",
    "rows.formLog.data",
    "rows.formLog.purpose",
    "rows.formLog.basis",
    "rows.formLog.retention",
  ],
  [
    "rows.cspLog.name",
    "rows.cspLog.data",
    "rows.cspLog.purpose",
    "rows.cspLog.basis",
    "rows.cspLog.retention",
  ],
  [
    "rows.visits.name",
    "rows.visits.data",
    "rows.visits.purpose",
    "rows.visits.basis",
    "rows.visits.retention",
  ],
  [
    "rows.network.name",
    "rows.network.data",
    "rows.network.purpose",
    "rows.network.basis",
    "rows.network.retention",
  ],
] as const;

const ROW_GRID = "grid gap-3 lg:grid-cols-[0.8fr_1.4fr_1fr_1fr_1.2fr] lg:gap-6";

const SECTIONS = [
  ["methodTitle", "methodBody"],
  ["sharingTitle", "sharingBody"],
  ["abroadTitle", "abroadBody"],
  ["cookiesTitle", "cookiesBody"],
  ["analyticsTitle", "analyticsBody"],
  ["whatsappTitle", "whatsappBody"],
  ["rightsTitle", "rightsBody"],
  ["applyTitle", "applyBody"],
] as const;

export function generateStaticParams() {
  return routing.locales.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: PrivacyPageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: "privacy" });

  return buildPageMetadata(
    locale,
    { kind: "static", path: "/privacy" },
    {
      title: t("title"),
      description: t("description"),
    }
  );
}

function mailLink(chunks: React.ReactNode) {
  return (
    <a href={`mailto:${CONTACT_EMAIL_PUBLIC}`} className="link-text">
      {chunks}
    </a>
  );
}

export default async function PrivacyPage({ params }: PrivacyPageProps) {
  const locale = await resolveLocale(params);
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: "privacy" });
  const format = await getFormatter({ locale });
  const rich = { mail: mailLink, email: CONTACT_EMAIL_PUBLIC };

  return (
    <PageSection>
      <PageHeader as="h1" title={t("title")} description={t("lead")} />
      <div className="space-y-8">
        <section className="max-w-2xl space-y-2">
          <h2 className="section-heading">{t("whoTitle")}</h2>
          <p className="section-copy">{t.rich("whoBody", rich)}</p>
        </section>

        <section className="space-y-4">
          <h2 id="privacy-data" className="section-heading">
            {t("dataTitle")}
          </h2>
          {/* Each row is a grid: stacked below lg, five columns above, so
              nothing scrolls sideways on a phone. Changing display drops the
              native table semantics in some browsers, the explicit roles keep
              them. */}
          <table
            role="table"
            aria-labelledby="privacy-data"
            className="block text-left text-sm leading-relaxed"
          >
            <thead role="rowgroup" className="sr-only lg:not-sr-only lg:block">
              <tr role="row" className={ROW_GRID}>
                {COLUMNS.map((column) => (
                  <th
                    key={column}
                    role="columnheader"
                    scope="col"
                    className="meta-label lg:pb-3"
                  >
                    {t(column)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody role="rowgroup" className="block">
              {ROWS.map(([name, ...cells]) => (
                <tr
                  key={name}
                  role="row"
                  className={`${ROW_GRID} border-t border-border py-5`}
                >
                  <th
                    role="rowheader"
                    scope="row"
                    className="font-medium text-foreground"
                  >
                    {t(name)}
                  </th>
                  {cells.map((cell, index) => (
                    <td
                      key={cell}
                      role="cell"
                      className="text-muted-foreground"
                    >
                      <span
                        aria-hidden="true"
                        className="meta-label block lg:hidden"
                      >
                        {t(COLUMNS[index + 1] ?? COLUMNS[0])}
                      </span>
                      {t(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {SECTIONS.map(([headingKey, bodyKey]) => (
          <section key={headingKey} className="max-w-2xl space-y-2">
            <h2 className="section-heading">{t(headingKey)}</h2>
            <p className="section-copy">{t.rich(bodyKey, rich)}</p>
          </section>
        ))}

        <p className="text-sm text-muted-foreground">
          {t("updated", {
            date: format.dateTime(new Date(UPDATED_AT), {
              dateStyle: "long",
              timeZone: "UTC",
            }),
          })}
        </p>
      </div>
    </PageSection>
  );
}
