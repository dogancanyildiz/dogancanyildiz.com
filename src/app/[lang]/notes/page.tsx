import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ContactCta } from "@/components/sections/contact-cta";
import { PageSection } from "@/components/layout/page-section";
import { PageHeader } from "@/components/ui/page-header";
import { JsonLd } from "@/components/seo/json-ld";
import { Breadcrumb } from "@/components/seo/breadcrumb";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { getNotesByCategory } from "@/lib/content";
import {
  NOTE_CATEGORY_MESSAGES,
  NOTE_CATEGORY_NAMESPACE,
} from "@/lib/note-categories";
import { absoluteUrl, contentUrl } from "@/lib/seo/alternates";
import { buildCollectionPage } from "@/lib/seo/jsonld";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import { resolveLocale } from "@/lib/route-params";

export function generateStaticParams() {
  return routing.locales.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: "notes" });

  return buildPageMetadata(
    locale,
    { kind: "static", path: "/notes" },
    {
      title: t("metaTitle"),
      description: t("description"),
    }
  );
}

export default async function NotesPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const locale = await resolveLocale(params);
  setRequestLocale(locale);

  const [t, tCategory] = await Promise.all([
    getTranslations({ locale, namespace: "notes" }),
    getTranslations({ locale, namespace: NOTE_CATEGORY_NAMESPACE }),
  ]);
  const groups = getNotesByCategory(locale);

  // Same order as the page: category by category, newest first inside one.
  const collection = buildCollectionPage(locale, {
    name: t("title"),
    description: t("description"),
    url: absoluteUrl(locale, "/notes"),
    items: groups.flatMap((group) =>
      group.notes.map((note) => ({
        name: note.title,
        url: contentUrl(locale, "note", note.slug),
      }))
    ),
  });

  return (
    <PageSection>
      <JsonLd data={collection} />
      <Breadcrumb locale={locale} items={[{ name: t("title") }]} />
      <PageHeader as="h1" title={t("title")} description={t("description")} />
      {groups.length > 0 ? (
        <div className="border-t border-border">
          {groups.map(({ category, notes }) => (
            <section
              key={category}
              id={category}
              aria-labelledby={`${category}-heading`}
              className="note-group"
            >
              {/* The category column sticks beside its own list on wide
                  screens; below md it is a plain heading above the list. */}
              <div className="note-group-aside">
                <h2
                  id={`${category}-heading`}
                  className="text-lg font-semibold tracking-tight"
                >
                  <a
                    href={`#${category}`}
                    className="inline-block no-underline"
                  >
                    {tCategory(NOTE_CATEGORY_MESSAGES[category].label)}
                  </a>
                </h2>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {tCategory(NOTE_CATEGORY_MESSAGES[category].description)}
                </p>
                <p className="meta-label">
                  {t("count", { count: notes.length })}
                </p>
              </div>
              <ul className="note-list">
                {notes.map((note) => (
                  <li
                    key={note.slug}
                    className="entry-tick relative [--tick-inset:0rem]"
                  >
                    <Link
                      href={{
                        pathname: "/notes/[slug]",
                        params: { slug: note.slug },
                      }}
                      prefetch={false}
                      className="note-row"
                    >
                      <span className="note-row-title">{note.title}</span>
                      <span className="text-sm leading-relaxed text-muted-foreground">
                        {note.summary}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <p className="section-copy">{t("empty")}</p>
      )}
      <ContactCta />
    </PageSection>
  );
}
