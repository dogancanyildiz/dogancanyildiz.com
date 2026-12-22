import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getFormatter,
  getTranslations,
  setRequestLocale,
} from "next-intl/server";
import { ContactCta } from "@/components/sections/contact-cta";
import { ArticleBody } from "@/components/content/article-body";
import { ArticleHeader } from "@/components/content/article-header";
import { MDXContent } from "@/components/content/mdx-content";
import { mdxComponents } from "@/components/content/mdx-components";
import { JsonLd } from "@/components/seo/json-ld";
import { PageSection } from "@/components/layout/page-section";
import { ShareCard } from "@/components/sections/share-card";
import { NewTabHint } from "@/components/ui/new-tab-hint";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import {
  getNote,
  getNoteSlugs,
  getNotes,
  nextNote,
  noteSlugsByKey,
} from "@/lib/content";
import { outboundEvent } from "@/lib/analytics-events";
import {
  NOTE_CATEGORY_MESSAGES,
  NOTE_CATEGORY_NAMESPACE,
} from "@/lib/note-categories";
import { buildTechArticle } from "@/lib/seo/jsonld";
import { siteConfig } from "@/lib/site-config";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import { resolveLocaleAndSlug } from "@/lib/route-params";

interface NotePageProps {
  params: Promise<{ lang: string; slug: string }>;
}

export function generateStaticParams() {
  return routing.locales.flatMap((lang) =>
    getNoteSlugs(lang).map((slug) => ({ lang, slug }))
  );
}

export async function generateMetadata({
  params,
}: NotePageProps): Promise<Metadata> {
  const { locale, slug } = await resolveLocaleAndSlug(params);

  const note = getNote(locale, slug);
  if (!note) notFound();

  const tMeta = await getTranslations({ locale, namespace: "metadata" });

  return buildPageMetadata(
    locale,
    {
      kind: "content",
      content: "note",
      slugs: noteSlugsByKey(note.translationKey),
    },
    {
      title: note.title,
      description: note.summary,
      type: "article",
      publishedTime: note.date,
      modifiedTime: note.updated ?? note.date,
      authors: [siteConfig.person.name],
      imageAlt: tMeta("ogAltPage", { title: note.title }),
    }
  );
}

export default async function NotePage({ params }: NotePageProps) {
  const { locale, slug } = await resolveLocaleAndSlug(params);
  setRequestLocale(locale);

  const note = getNote(locale, slug);
  if (!note) notFound();

  const [t, tCategory, tA11y, format] = await Promise.all([
    getTranslations({ locale, namespace: "notes" }),
    getTranslations({ locale, namespace: NOTE_CATEGORY_NAMESPACE }),
    getTranslations({ locale, namespace: "a11y" }),
    getFormatter({ locale }),
  ]);
  const next = nextNote(getNotes(locale), slug);
  const categoryLabel = tCategory(NOTE_CATEGORY_MESSAGES[note.category].label);

  return (
    <PageSection as="article">
      <JsonLd data={buildTechArticle(locale, note)} />
      <ArticleHeader
        locale={locale}
        section={{ name: t("title"), href: "/notes" }}
        meta={[
          <Link
            key="category"
            href={{ pathname: "/notes", hash: note.category }}
            className="inline-flex min-h-6 items-center text-muted-foreground hover:text-foreground"
          >
            {categoryLabel}
          </Link>,
          <time key="date" dateTime={note.date}>
            {format.dateTime(new Date(note.date), {
              dateStyle: "long",
              timeZone: "UTC",
            })}
          </time>,
        ]}
        title={note.title}
        summary={note.summary}
      />

      <ArticleBody toc={note.toc}>
        <div className="prose-content">
          <MDXContent code={note.code} components={mdxComponents} />
        </div>

        <section aria-labelledby="takeaways-heading" className="note-takeaways">
          <h2 id="takeaways-heading" className="meta-label text-foreground">
            {t("takeaways")}
          </h2>
          <ul className="list-disc space-y-2 pl-5 text-base leading-relaxed">
            {note.takeaways.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        {note.terms.length > 0 ? (
          <details className="note-details">
            <summary className="cursor-pointer text-base font-medium">
              {t("terms", { count: note.terms.length })}
            </summary>
            <dl className="mt-4 space-y-3 text-base">
              {note.terms.map(({ term, definition }) => (
                <div key={term}>
                  <dt className="font-medium">{term}</dt>
                  <dd className="text-sm leading-relaxed text-muted-foreground">
                    {definition}
                  </dd>
                </div>
              ))}
            </dl>
          </details>
        ) : null}

        {note.sources.length > 0 ? (
          <section aria-labelledby="sources-heading" className="space-y-3">
            <h2 id="sources-heading" className="meta-label">
              {t("sources")}
            </h2>
            <ul className="space-y-2 text-sm">
              {note.sources.map((source) => (
                <li key={source.url}>
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-foreground underline underline-offset-4 hover:text-primary"
                    {...outboundEvent(source.url)}
                  >
                    {source.title}
                    <NewTabHint text={tA11y("opensInNewTab")} />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {next ? (
          <nav
            aria-labelledby="next-note-heading"
            className="border-t border-border pt-6"
          >
            <p id="next-note-heading" className="meta-label">
              {t("nextNote")}
            </p>
            <Link
              href={{ pathname: "/notes/[slug]", params: { slug: next.slug } }}
              className="mt-2 inline-block text-lg font-semibold tracking-tight text-foreground underline underline-offset-4 hover:text-primary"
            >
              {next.title}
            </Link>
          </nav>
        ) : null}

        <ShareCard locale={locale} kind="note" slug={slug} title={note.title} />
      </ArticleBody>

      <ContactCta />
    </PageSection>
  );
}
