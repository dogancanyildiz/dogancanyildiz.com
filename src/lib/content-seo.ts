/**
 * Search (SEO), generative (GEO) and answer engine (AEO) checks on content.
 * Kept free of aliases because velite.config.ts reads it at config time.
 *
 * Errors stop the build: a missing or cut description, a repeated one, no
 * structure to quote from. Warnings are advice and only get printed. None of
 * this scores the writing; it catches what a form field would have caught.
 */
export const DESCRIPTION_MIN = 70;
export const DESCRIPTION_MAX = 160;
export const TITLE_ADVISED_MAX = 60;

export interface SeoEntry {
  collection: "projects" | "posts" | "notes";
  locale: string;
  slug: string;
  translationKey: string;
  title: string;
  summary: string;
  draft: boolean;
  /** MDX source, with or without its frontmatter. */
  body: string;
  sources?: unknown[];
  cover?: unknown;
  coverAlt?: string;
}

export function contentSeoIssues(entries: SeoEntry[]): {
  errors: string[];
  warnings: string[];
} {
  const errors: string[] = [];
  const warnings: string[] = [];
  // A draft never reaches production, so an unfinished one must not block it.
  const live = entries.filter((entry) => !entry.draft);
  const summaries = new Map<string, string>();

  for (const entry of live) {
    const at = `${entry.collection}/${entry.locale}/${entry.slug}`;
    const length = entry.summary.length;
    if (length < DESCRIPTION_MIN || length > DESCRIPTION_MAX) {
      errors.push(
        `${at}: summary is ${length} characters, expected ${DESCRIPTION_MIN}-${DESCRIPTION_MAX} (it is the meta description)`
      );
    }

    const key = `${entry.locale}/${entry.summary.trim().toLowerCase()}`;
    const twin = summaries.get(key);
    if (twin) errors.push(`${at}: same summary as ${twin}`);
    else summaries.set(key, at);

    // Frontmatter and fenced code can hold "## " lines and links that are not the page's own.
    const prose = entry.body
      .replace(/^---\r?\n[\s\S]*?\n---/, "")
      .replace(/^(```|~~~)[\s\S]*?^\1/gm, "");
    if ((prose.match(/^## \S/gm) ?? []).length < 2) {
      errors.push(
        `${at}: needs at least two "## " sections, answer engines quote by section`
      );
    }

    if (entry.title.length > TITLE_ADVISED_MAX) {
      warnings.push(
        `${at}: title is ${entry.title.length} characters, search results may cut it after about ${TITLE_ADVISED_MAX}`
      );
    }
    if (!/\]\(\/(?!\/)/.test(prose)) {
      warnings.push(`${at}: no link to another page of the site`);
    }
    if (entry.collection === "notes" && !entry.sources?.length) {
      warnings.push(`${at}: no sources, a cited claim is easier to trust`);
    }
    if (entry.cover && !entry.coverAlt) {
      warnings.push(`${at}: cover has no coverAlt`);
    }
    if (
      !live.some(
        (other) =>
          other.collection === entry.collection &&
          other.translationKey === entry.translationKey &&
          other.locale !== entry.locale
      )
    ) {
      warnings.push(`${at}: no translation in the other language`);
    }
  }

  return { errors, warnings };
}
