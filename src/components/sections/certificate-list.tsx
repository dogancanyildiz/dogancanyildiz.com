import { getFormatter, getTranslations } from "next-intl/server";
import {
  CredentialPreview,
  type CredentialPreviewSize,
} from "@/components/sections/credential-preview";
import { NewTabHint } from "@/components/ui/new-tab-hint";
import { certificateGroupsFor, certificates } from "@/content/profile";
import type { CertificateEntry } from "@/content/profile";
import { outboundEvent } from "@/lib/analytics-events";
import type { Locale } from "@/lib/content";

/**
 * An issue date is a calendar day printed on a record, not an instant. Without
 * a fixed zone a visitor west of UTC reads 2026-02-02 as January, so the day
 * is pinned to UTC and only the month and year are shown: the exact day of a
 * course completion is noise next to the year it happened.
 */
const ISSUED_FORMAT = {
  year: "numeric",
  month: "long",
  timeZone: "UTC",
} as const;

/** No-break space in front, so a wrapped line never starts with the dot. */
const KEYWORD_SEPARATOR = "\u00a0· ";

/**
 * Three weights, because the credentials are not equal: the examined
 * certificate gets a wide card with the document itself, the assessed courses
 * a card grid under their issuer, and attendance badges a plain row under a
 * heading that says they are attendance.
 *
 * One link per credential, and it is "Verify" rather than the name or the
 * artwork. The visible word repeats, so each link's accessible name comes from
 * a visually hidden span naming its credential; it still opens with the
 * visible word, which is what SC 2.5.3 asks. The artwork is the other
 * control: it opens the same image large enough to read
 * (credential-preview.tsx).
 *
 * The keyword line is the issuer's own skill tags. Issuer names keep their
 * casing: the uppercase transform of .meta-label would turn "Cisco" into
 * "CİSCO" on the Turkish page.
 */
export async function CertificateList({ locale }: { locale: Locale }) {
  const [t, tA11y, format] = await Promise.all([
    getTranslations({ locale, namespace: "about" }),
    getTranslations({ locale, namespace: "a11y" }),
    getFormatter({ locale }),
  ]);
  const newTabHint = tA11y("opensInNewTab");
  const all = certificates[locale];

  if (all.length === 0) {
    return <p className="section-copy">{t("emptyList")}</p>;
  }

  const featured = all.filter((entry) => entry.featured);
  const attended = all.filter((entry) => entry.participation);
  const groups = certificateGroupsFor(locale)
    .map((group) => ({
      ...group,
      entries: group.entries.filter(
        (entry) => !entry.featured && !entry.participation
      ),
    }))
    .filter((group) => group.entries.length > 0);

  const preview = (entry: CertificateEntry, size: CredentialPreviewSize) =>
    entry.badge ? (
      <CredentialPreview
        name={entry.name}
        src={entry.badge.src}
        width={entry.badge.width}
        height={entry.badge.height}
        size={size}
        alt={
          entry.badge.kind === "certificate"
            ? t("certificateImageAlt", { name: entry.name })
            : t("certificateBadgeAlt", { name: entry.name })
        }
        enlargeLabel={t("certificateEnlarge", { name: entry.name })}
        closeLabel={t("certificatePreviewClose")}
        verifyUrl={entry.verifyUrl}
        verifyText={t("certificateVerify")}
        verifyLabel={t("certificateVerifyLabel", { name: entry.name })}
        newTabHint={newTabHint}
      />
    ) : null;

  const issuedOn = (entry: CertificateEntry) =>
    entry.issued ? (
      <time dateTime={entry.issued}>
        {format.dateTime(new Date(`${entry.issued}T00:00:00Z`), ISSUED_FORMAT)}
      </time>
    ) : null;

  const verifyLink = (entry: CertificateEntry) =>
    entry.verifyUrl ? (
      <a
        href={entry.verifyUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="link-action tap-target self-start"
        {...outboundEvent(entry.verifyUrl)}
      >
        {/* The repeated word is what a sighted reader sees; the accessible
            name is the sr-only span, which names the credential. */}
        <span aria-hidden="true">{t("certificateVerify")}</span>
        <span className="sr-only">
          {t("certificateVerifyLabel", { name: entry.name })}
        </span>
        <NewTabHint text={newTabHint} />
      </a>
    ) : null;

  const summary = (entry: CertificateEntry) => (
    <>
      <p className="text-sm font-medium leading-snug">{entry.name}</p>
      <p className="text-xs leading-relaxed text-muted-foreground">
        {entry.keywords[locale].join(KEYWORD_SEPARATOR)}
      </p>
      {entry.issued ? <p className="meta-label">{issuedOn(entry)}</p> : null}
    </>
  );

  return (
    <div className="space-y-10">
      {featured.map((entry) => (
        <article
          key={entry.name}
          className="surface-panel grid gap-6 p-4 sm:p-6 lg:grid-cols-[minmax(0,28rem)_minmax(0,1fr)] lg:items-center lg:gap-10"
        >
          {preview(entry, "document")}
          <div className="flex min-w-0 flex-col gap-5">
            <div className="space-y-1">
              <p className="meta-label normal-case tracking-normal">
                {entry.issuer}
              </p>
              <h3 className="text-xl font-semibold leading-snug tracking-tight">
                {entry.name}
              </h3>
            </div>
            <dl className="grid gap-4 text-sm leading-relaxed sm:grid-cols-2">
              <div className="sm:col-span-2">
                <dt className="meta-label">{t("certificateTopics")}</dt>
                <dd className="mt-1">
                  {entry.keywords[locale].join(KEYWORD_SEPARATOR)}
                </dd>
              </div>
              {entry.issued ? (
                <div>
                  <dt className="meta-label">{t("certificateIssued")}</dt>
                  <dd className="mt-1">{issuedOn(entry)}</dd>
                </div>
              ) : null}
              {entry.credentialId ? (
                <div>
                  <dt className="meta-label">{t("certificateCredentialId")}</dt>
                  <dd className="mt-1 font-mono">{entry.credentialId}</dd>
                </div>
              ) : null}
            </dl>
            {verifyLink(entry)}
          </div>
        </article>
      ))}

      {groups.map((group) => (
        <div key={group.id} className="space-y-4">
          <h3 className="text-base font-semibold tracking-tight">
            {group.issuer}
          </h3>
          <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
            {group.entries.map((entry) => (
              <li
                key={entry.name}
                className="surface-panel flex gap-4 p-4 sm:flex-col sm:p-5"
              >
                {preview(entry, "badge")}
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  {summary(entry)}
                  <div className="mt-auto">{verifyLink(entry)}</div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ))}

      {attended.length > 0 ? (
        <div className="space-y-4">
          <h3 className="text-base font-semibold tracking-tight">
            {t("certificateAttendance")}
          </h3>
          <ul>
            {attended.map((entry) => (
              <li
                key={entry.name}
                className="flex gap-4 border-t border-border py-4"
              >
                {preview(entry, "compact")}
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  {summary(entry)}
                  {verifyLink(entry)}
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
