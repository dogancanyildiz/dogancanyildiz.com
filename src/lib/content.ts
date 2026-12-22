import { notes, posts, projects } from "#site/content";
import { contentHref } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import type { AppLocale } from "@/i18n/routing";
import { NOTE_CATEGORIES } from "@/lib/note-categories";
import type { NoteCategory } from "@/lib/note-categories";
import { tagsOf } from "@/lib/post-tags";

export type Locale = AppLocale;
export type Project = (typeof projects)[number];
export type Post = (typeof posts)[number];
export type Note = (typeof notes)[number];
export type ContentKind = "post" | "project" | "note";

export interface CoverImage {
  src: string;
  width: number;
  height: number;
  blurDataURL: string;
}

export interface ProjectCardData {
  /** translationKey: the same in every locale, unlike the slug. */
  key: string;
  slug: string;
  title: string;
  summary: string;
  role: string;
  stack: string[];
  year: number;
  outcome: string;
  liveUrl: string | null;
  repoUrl: string | null;
  cover: CoverImage | null;
}

export interface PostCardData {
  slug: string;
  title: string;
  summary: string;
  date: string;
  tags: string[];
  readingTime: number;
}

/**
 * Drafts are authored and reviewed with `next dev` and never reach a
 * production build, a sitemap entry or the rss feed. Read per call rather
 * than captured at module scope so a test can flip NODE_ENV and observe the
 * production behaviour.
 */
function includeDrafts(): boolean {
  return process.env.NODE_ENV === "development";
}

function byProjectOrder(a: Project, b: Project): number {
  if (a.order !== b.order) return a.order - b.order;
  if (a.year !== b.year) return b.year - a.year;
  return a.title.localeCompare(b.title, "en");
}

function byPostDateDesc(a: Post, b: Post): number {
  return b.date.localeCompare(a.date);
}

function toCover(cover: Project["cover"] | Post["cover"]): CoverImage | null {
  if (!cover) return null;
  return {
    src: cover.src,
    width: cover.width,
    height: cover.height,
    blurDataURL: cover.blurDataURL,
  };
}

export function getProjects(locale: Locale): Project[] {
  return projects
    .filter(
      (project) =>
        project.locale === locale && (includeDrafts() || !project.draft)
    )
    .sort(byProjectOrder);
}

/**
 * Projects page bands: newest year first, and inside a year the order the
 * list already has (the frontmatter `order`), so grouping never reshuffles a
 * year's projects.
 */
export function groupProjectsByYear<T extends { year: number }>(
  items: T[]
): Array<{ year: number; projects: T[] }> {
  const byYear = new Map<number, T[]>();
  for (const item of items) {
    const list = byYear.get(item.year);
    if (list) list.push(item);
    else byYear.set(item.year, [item]);
  }
  return [...byYear.entries()]
    .sort(([a], [b]) => b - a)
    .map(([year, projects]) => ({ year, projects }));
}

export function getFeaturedProjects(locale: Locale): Project[] {
  return getProjects(locale).filter((project) => project.featured);
}

/** How many projects the home page shows when nothing is flagged featured. */
export const HOME_PROJECT_FALLBACK_COUNT = 3;

/**
 * Projects for the home page: the ones marked `featured` in frontmatter, or
 * the first few by list order when nothing is marked.
 *
 * Without the filter the home page just repeats the projects page, which is
 * what it used to do. Without the fallback a content edit that clears the last
 * `featured: true` would silently empty the section instead. It lives here
 * rather than inside the page component so the rule can be tested against a
 * synthetic collection.
 */
export function getHomeProjects(
  locale: Locale,
  limit: number = HOME_PROJECT_FALLBACK_COUNT
): Project[] {
  const featured = getFeaturedProjects(locale);
  return featured.length > 0 ? featured : getProjects(locale).slice(0, limit);
}

export function getProject(locale: Locale, slug: string): Project | undefined {
  return getProjects(locale).find((project) => project.slug === slug);
}

export function getProjectSlugs(locale: Locale): string[] {
  return getProjects(locale).map((project) => project.slug);
}

/** The project with this translationKey in this locale, if any. */
export function getProjectByKey(
  locale: Locale,
  key: string
): Project | undefined {
  return getProjects(locale).find((project) => project.translationKey === key);
}

/**
 * Locales that actually carry a translation of this key.
 *
 * Named ...ByKey rather than reusing getProjectLocales(slug: string) on
 * purpose (R-4 in the localized paths plan): the old name took a slug and
 * most projects have the same slug in both locales, so a stale call site
 * passing a slug would still compile and silently return the wrong set only
 * for the projects whose slug differs per locale. The new name makes the
 * parameter's meaning part of the signature, so every call site had to be
 * looked at once when this changed.
 */
export function getProjectLocalesByKey(key: string): Locale[] {
  const locales: Locale[] = [];
  for (const locale of routing.locales) {
    if (getProjectByKey(locale, key)) locales.push(locale);
  }
  return locales;
}

export function getPosts(locale: Locale): Post[] {
  return posts
    .filter(
      (post) => post.locale === locale && (includeDrafts() || !post.draft)
    )
    .sort(byPostDateDesc);
}

export function getPost(locale: Locale, slug: string): Post | undefined {
  return getPosts(locale).find((post) => post.slug === slug);
}

export function getPostSlugs(locale: Locale): string[] {
  return getPosts(locale).map((post) => post.slug);
}

/** The post with this translationKey in this locale, if any. */
export function getPostByKey(locale: Locale, key: string): Post | undefined {
  return getPosts(locale).find((post) => post.translationKey === key);
}

/** Tags with at least one published post in this locale: the tag pages. */
export function getPostTags(locale: Locale): string[] {
  return tagsOf(getPosts(locale));
}

export function getPostsByTag(locale: Locale, tag: string): Post[] {
  return getPosts(locale).filter((post) => post.tags.includes(tag));
}

/** Locales that have a page for this tag, for its hreflang set. */
export function getPostTagLocales(tag: string): Locale[] {
  return routing.locales.filter((locale) => getPostTags(locale).includes(tag));
}

/** See the comment on getProjectLocalesByKey; same rename, same reason. */
export function getPostLocalesByKey(key: string): Locale[] {
  const locales: Locale[] = [];
  for (const locale of routing.locales) {
    if (getPostByKey(locale, key)) locales.push(locale);
  }
  return locales;
}

/**
 * Notes in list order: grouped by category in NOTE_CATEGORIES order, newest
 * first inside a group. The notes page renders them in this order and the
 * "next note" link walks it, so the two cannot disagree.
 */
function byNoteOrder(a: Note, b: Note): number {
  const category =
    NOTE_CATEGORIES.indexOf(a.category) - NOTE_CATEGORIES.indexOf(b.category);
  if (category !== 0) return category;
  // Same day notes keep a stable order, so "next note" never flips between builds.
  return b.date.localeCompare(a.date) || a.title.localeCompare(b.title, "en");
}

export function getNotes(locale: Locale): Note[] {
  return notes
    .filter(
      (note) => note.locale === locale && (includeDrafts() || !note.draft)
    )
    .sort(byNoteOrder);
}

export function getNote(locale: Locale, slug: string): Note | undefined {
  return getNotes(locale).find((note) => note.slug === slug);
}

export function getNoteSlugs(locale: Locale): string[] {
  return getNotes(locale).map((note) => note.slug);
}

export function getNoteByKey(locale: Locale, key: string): Note | undefined {
  return getNotes(locale).find((note) => note.translationKey === key);
}

/** Categories that hold at least one note, in display order, with their notes. */
export function getNotesByCategory(
  locale: Locale
): Array<{ category: NoteCategory; notes: Note[] }> {
  const all = getNotes(locale);
  return NOTE_CATEGORIES.map((category) => ({
    category,
    notes: all.filter((note) => note.category === category),
  })).filter((group) => group.notes.length > 0);
}

/**
 * The note the "next note" link points at: the following note in the same
 * category, otherwise the note after this one in the overall list order,
 * wrapping to the start. Null when the note is the only one in its locale.
 */
export function nextNote<T extends { slug: string; category: string }>(
  ordered: T[],
  slug: string
): T | null {
  const index = ordered.findIndex((note) => note.slug === slug);
  const current = ordered[index];
  if (!current || ordered.length < 2) return null;
  const sameCategory = ordered
    .slice(index + 1)
    .find((note) => note.category === current.category);
  return sameCategory ?? ordered[(index + 1) % ordered.length] ?? null;
}

/** Every locale's slug for a translationKey; a locale with no translation is absent. */
export function slugsByKey(
  kind: ContentKind,
  key: string
): Partial<Record<Locale, string>> {
  const result: Partial<Record<Locale, string>> = {};
  for (const locale of routing.locales) {
    const item =
      kind === "post"
        ? getPostByKey(locale, key)
        : kind === "note"
          ? getNoteByKey(locale, key)
          : getProjectByKey(locale, key);
    if (item) result[locale] = item.slug;
  }
  return result;
}

export function noteSlugsByKey(key: string): Partial<Record<Locale, string>> {
  return slugsByKey("note", key);
}

export function postSlugsByKey(key: string): Partial<Record<Locale, string>> {
  return slugsByKey("post", key);
}

export function projectSlugsByKey(
  key: string
): Partial<Record<Locale, string>> {
  return slugsByKey("project", key);
}

/**
 * Where each content page of `locale` lives in every locale that has it.
 *
 * Shape: kind -> this locale's slug -> target locale -> that locale's public
 * path. The current locale is in the map too, because the switcher renders a
 * link for it as well and that link has to stay on the page the visitor is
 * reading rather than drop to the section root.
 *
 * This replaces getUntranslatedPaths, which listed the content paths missing
 * from a locale and let the switcher keep the current path whenever it was
 * not on the list. That worked only while a translation shared its slug
 * across locales. It no longer does: /yazilar/coolify-ile-kendi-sunucumda and
 * /en/blog/self-hosting-with-coolify are one post and share no segment, so a
 * path can neither be looked up nor reused as the other locale's path. A
 * missing translation is now the absence of an entry, so the "is it missing"
 * answer and the "where is it" answer can no longer disagree.
 *
 * The draft filter applies through getPosts / getProjects on both sides.
 */
export type TranslationMap = Record<
  ContentKind,
  Record<string, Record<string, string>>
>;

export function buildTranslationMap(locale: Locale): TranslationMap {
  const map: TranslationMap = { post: {}, project: {}, note: {} };

  for (const kind of ["post", "project", "note"] as const) {
    const entries =
      kind === "post"
        ? getPosts(locale)
        : kind === "note"
          ? getNotes(locale)
          : getProjects(locale);
    for (const entry of entries) {
      const slugs = slugsByKey(kind, entry.translationKey);
      const targets: Record<string, string> = {};
      for (const target of routing.locales) {
        const slug = slugs[target];
        if (slug) targets[target] = contentHref(target, kind, slug);
      }
      map[kind][entry.slug] = targets;
    }
  }

  return map;
}

export function toProjectCardData(project: Project): ProjectCardData {
  return {
    key: project.translationKey,
    slug: project.slug,
    title: project.title,
    summary: project.summary,
    role: project.role,
    stack: project.stack,
    year: project.year,
    outcome: project.outcome,
    liveUrl: project.links.live ?? null,
    repoUrl: project.links.repo ?? null,
    cover: toCover(project.cover),
  };
}

/**
 * Reading time in whole minutes, never below one.
 *
 * velite's metadata carries a fractional estimate. The list card and the post
 * header both show it and each used to round it on its own, which is one edit
 * away from the two disagreeing about the same post.
 */
export function readingMinutes(post: {
  metadata: { readingTime: number };
}): number {
  return Math.max(1, Math.round(post.metadata.readingTime));
}

export function toPostCardData(post: Post): PostCardData {
  return {
    slug: post.slug,
    title: post.title,
    summary: post.summary,
    date: post.date,
    tags: post.tags,
    readingTime: readingMinutes(post),
  };
}
