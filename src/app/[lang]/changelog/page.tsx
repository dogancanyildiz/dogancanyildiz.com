import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import {
  getFormatter,
  getTranslations,
  setRequestLocale,
} from "next-intl/server";
import { PageSection } from "@/components/layout/page-section";
import { PageHeader } from "@/components/ui/page-header";
import { NewTabHint } from "@/components/ui/new-tab-hint";
import { Breadcrumb } from "@/components/seo/breadcrumb";
import { routing } from "@/i18n/routing";
import { REPOSITORY_URL } from "@/lib/build-info";
import {
  parseChangelog,
  type ChangelogEntry,
  type ChangelogRelease,
} from "@/lib/changelog";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import { resolveLocale } from "@/lib/route-params";

/** Releases shown open; the rest sit in one collapsed block. */
const OPEN_RELEASES = 10;

export function generateStaticParams() {
  return routing.locales.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: "changelog" });

  return buildPageMetadata(
    locale,
    { kind: "static", path: "/changelog" },
    {
      title: t("title"),
      description: t("description"),
    }
  );
}

/** Commit text with its `code` spans; nothing else of markdown is rendered. */
function InlineText({ text }: { text: string }) {
  return text
    .split("`")
    .map((part, index) =>
      index % 2 === 1 ? <code key={index}>{part}</code> : part
    );
}

export default async function ChangelogPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const locale = await resolveLocale(params);
  setRequestLocale(locale);

  const [t, tA11y, format] = await Promise.all([
    getTranslations({ locale, namespace: "changelog" }),
    getTranslations({ locale, namespace: "a11y" }),
    getFormatter({ locale }),
  ]);
  // Read while the page is prerendered, so the file only has to exist at
  // build time (.dockerignore lets it into the build context).
  // A release with no commit at all ("no commits since the previous
  // release") has nothing to show, so it is left out.
  const releases = parseChangelog(
    readFileSync(join(process.cwd(), "CHANGELOG.md"), "utf8")
  ).filter(
    (release) =>
      release.features.length + release.fixes.length + release.otherCount > 0
  );
  const newTabHint = tA11y("opensInNewTab");

  const renderEntries = (heading: string, entries: ChangelogEntry[]) =>
    entries.length > 0 ? (
      <div className="space-y-2">
        <h3 className="meta-label">{heading}</h3>
        <ul className="changelog-list">
          {entries.map((entry, index) => (
            <li key={index} className="changelog-entry">
              {entry.breaking ? (
                <span className="tag-pill border-border-strong text-foreground">
                  {t("breaking")}
                </span>
              ) : null}
              {entry.scope ? (
                <span className="tag-pill normal-case tracking-normal">
                  {entry.scope}
                </span>
              ) : null}
              <span className="min-w-0 flex-1">
                <InlineText text={entry.text} />
              </span>
              {entry.pr ? (
                <a
                  href={`${REPOSITORY_URL}/pull/${entry.pr}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-value font-mono text-xs text-muted-foreground"
                >
                  <span className="sr-only">{t("pullRequest")} </span>#
                  {entry.pr}
                  <NewTabHint text={newTabHint} />
                </a>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    ) : null;

  const renderRelease = (release: ChangelogRelease) => {
    const id = `v${release.version.replaceAll(".", "-")}`;
    const empty = release.features.length === 0 && release.fixes.length === 0;
    return (
      <section
        key={release.version}
        id={id}
        aria-labelledby={`${id}-heading`}
        className="narrow-group"
      >
        <div className="note-group-aside">
          <h2
            id={`${id}-heading`}
            className="font-mono text-lg font-semibold tracking-tight"
          >
            <a href={`#${id}`} className="inline-block no-underline">
              v{release.version}
            </a>
          </h2>
          <p className="meta-label">
            <time dateTime={release.date}>
              {format.dateTime(new Date(release.date), {
                dateStyle: "long",
                timeZone: "UTC",
              })}
            </time>
          </p>
        </div>
        <div className="space-y-5">
          {renderEntries(t("features"), release.features)}
          {renderEntries(t("fixes"), release.fixes)}
          {empty ? (
            <p className="text-sm text-muted-foreground">{t("maintenance")}</p>
          ) : null}
        </div>
      </section>
    );
  };

  const open = releases.slice(0, OPEN_RELEASES);
  const older = releases.slice(OPEN_RELEASES);

  return (
    <PageSection>
      <Breadcrumb locale={locale} items={[{ name: t("title") }]} />
      <PageHeader as="h1" title={t("title")} description={t("description")} />
      <div className="border-t border-border">
        {open.map(renderRelease)}
        {older.length > 0 ? (
          <details>
            <summary className="tap-target cursor-pointer py-4 text-sm font-medium">
              {t("older", { count: older.length })}
            </summary>
            <div className="border-t border-border">
              {older.map(renderRelease)}
            </div>
          </details>
        ) : null}
      </div>
    </PageSection>
  );
}
