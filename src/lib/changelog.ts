/**
 * Parser for CHANGELOG.md, the file scripts/release-version.mjs writes.
 *
 * Shape it reads: a `## [x.y.z] - YYYY-MM-DD` heading per release, `###
 * Features|Fixes|Other` groups below it, and one line per commit:
 * ``- `sha` **scope**: text (#PR)``. Only Features and Fixes are kept; Other is
 * version syncs and dependency bumps, noise on a public page. `[Unreleased]`
 * has no date and nothing shipped under it yet, so it is skipped too.
 *
 * The first releases were written by hand (`- **scope** ([#2]): text`, wrapped
 * over indented lines), so the scope may carry a reference style PR link and
 * an entry may continue on the following indented lines.
 */

export interface ChangelogEntry {
  scope: string | null;
  text: string;
  pr: number | null;
  /** release-version.mjs printed `**BREAKING**` before the scope. */
  breaking: boolean;
}

export interface ChangelogRelease {
  version: string;
  date: string;
  features: ChangelogEntry[];
  fixes: ChangelogEntry[];
  /** Lines under Other: counted, not kept, so the page can tell a maintenance release from an empty one. */
  otherCount: number;
}

const RELEASE_HEADING = /^## \[(\d+\.\d+\.\d+)\] - (\d{4}-\d{2}-\d{2})\s*$/;
const GROUP_HEADING = /^### (\w+)/;
const SHA_PREFIX = /^`[0-9a-f]{7,40}`\s+/;
const BREAKING_PREFIX = /^\*\*BREAKING\*\*\s+/;
const SCOPE_PREFIX = /^\*\*(.+?)\*\*(?: \(\[#(\d+)\]\))?:\s*/;
const TRAILING_PR = /\s*\(#(\d+)\)$/;

export function parseEntry(raw: string): ChangelogEntry {
  let rest = raw.trim().replace(SHA_PREFIX, "");
  const breaking = BREAKING_PREFIX.test(rest);
  rest = rest.replace(BREAKING_PREFIX, "");
  let scope: string | null = null;
  let pr: number | null = null;

  const scopeMatch = SCOPE_PREFIX.exec(rest);
  if (scopeMatch) {
    scope = scopeMatch[1] ?? null;
    if (scopeMatch[2]) pr = Number(scopeMatch[2]);
    rest = rest.slice(scopeMatch[0].length);
  }

  const prMatch = TRAILING_PR.exec(rest);
  if (prMatch) {
    pr = Number(prMatch[1]);
    rest = rest.slice(0, prMatch.index);
  }

  return { scope, text: rest.trim(), pr, breaking };
}

/** Releases in file order, which is newest first. */
export function parseChangelog(source: string): ChangelogRelease[] {
  const releases: ChangelogRelease[] = [];
  let release: ChangelogRelease | null = null;
  let group: ChangelogEntry[] | "other" | null = null;
  let pending: string | null = null;

  const flush = () => {
    if (pending !== null && group === "other" && release) release.otherCount++;
    else if (pending !== null && Array.isArray(group)) {
      group.push(parseEntry(pending));
    }
    pending = null;
  };

  for (const line of source.split(/\r?\n/)) {
    if (line.startsWith("## ")) {
      flush();
      const heading = RELEASE_HEADING.exec(line);
      release = heading
        ? {
            version: heading[1] ?? "",
            date: heading[2] ?? "",
            features: [],
            fixes: [],
            otherCount: 0,
          }
        : null;
      if (release) releases.push(release);
      group = null;
      continue;
    }

    const groupHeading = GROUP_HEADING.exec(line);
    if (groupHeading) {
      flush();
      const name = groupHeading[1];
      group = !release
        ? null
        : name === "Features"
          ? release.features
          : name === "Fixes"
            ? release.fixes
            : "other";
      continue;
    }

    if (line.startsWith("- ")) {
      flush();
      if (group) pending = line.slice(2);
      continue;
    }

    if (pending !== null && /^\s+\S/.test(line)) {
      pending += ` ${line.trim()}`;
      continue;
    }

    flush();
  }
  flush();

  return releases;
}
