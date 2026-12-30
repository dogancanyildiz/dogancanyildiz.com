import "server-only";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { routing, type AppLocale } from "@/i18n/routing";
import { CV_PATHS } from "@/lib/site";

export { CV_PATHS } from "@/lib/site";

/**
 * Server side only, evaluated at build time during static prerender. A locale
 * is listed only while its PDF is present under public/cv, so a download
 * button never renders as a broken link and a missing edition simply drops
 * out of the About page and the sitemap.
 */
export function hasCv(locale: AppLocale): boolean {
  return existsSync(join(process.cwd(), "public", CV_PATHS[locale]));
}

/**
 * The download link, with a hash of the file as its version. The PDFs keep one
 * name and are cached for a day, so without it a replaced CV would still be
 * served from the old copy. The sitemap keeps the plain CV_PATHS address.
 */
export function cvHref(locale: AppLocale): string {
  const file = readFileSync(join(process.cwd(), "public", CV_PATHS[locale]));
  const version = createHash("sha256").update(file).digest("hex").slice(0, 8);
  return `${CV_PATHS[locale]}?v=${version}`;
}

/**
 * The locales with a CV on disk, current page locale first. The About page
 * renders the first as the primary button and the rest as secondary ones, so
 * a Turkish reader sees the Turkish PDF first and the English one beside it.
 */
export function availableCvLocales(current: AppLocale): AppLocale[] {
  const ordered = [current, ...routing.locales.filter((l) => l !== current)];
  return ordered.filter(hasCv);
}
