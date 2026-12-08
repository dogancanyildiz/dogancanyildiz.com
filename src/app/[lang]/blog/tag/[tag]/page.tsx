import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ContactCta } from "@/components/sections/contact-cta";
import { PostList } from "@/components/sections/post-list";
import { PageSection } from "@/components/layout/page-section";
import { PageHeader } from "@/components/ui/page-header";
import { JsonLd } from "@/components/seo/json-ld";
import { Breadcrumb } from "@/components/seo/breadcrumb";
import { routing } from "@/i18n/routing";
import {
  getPostTagLocales,
  getPostTags,
  getPostsByTag,
  toPostCardData,
  type Locale,
} from "@/lib/content";
import { POST_TAG_NAMESPACE, postTagKey } from "@/lib/post-tags";
import { contentUrl, tagUrl } from "@/lib/seo/alternates";
import { buildCollectionPage } from "@/lib/seo/jsonld";
import { buildPageMetadata } from "@/lib/seo/page-metadata";

interface TagPageProps {
  params: Promise<{ lang: string; tag: string }>;
}

/** Only tags with a published post in that locale get a page. */
export function generateStaticParams() {
  return routing.locales.flatMap((lang) =>
    getPostTags(lang).map((tag) => ({ lang, tag }))
  );
}

/** Locale and tag, or a 404 for an unrouted locale or a tag with no posts. */
async function resolveTag(
  params: TagPageProps["params"]
): Promise<{ locale: Locale; tag: string; label: string }> {
  const { lang, tag } = await params;
  if (!hasLocale(routing.locales, lang)) notFound();
  if (!getPostTags(lang).includes(tag)) notFound();
  const t = await getTranslations({
    locale: lang,
    namespace: POST_TAG_NAMESPACE,
  });
  return { locale: lang, tag, label: t(postTagKey(tag)) };
}

export async function generateMetadata({
  params,
}: TagPageProps): Promise<Metadata> {
  const { locale, tag, label } = await resolveTag(params);
  const t = await getTranslations({ locale, namespace: "blog" });

  return buildPageMetadata(
    locale,
    { kind: "tag", tag, locales: getPostTagLocales(tag) },
    {
      title: t("tagTitle", { tag: label }),
      description: t("tagDescription", { tag: label }),
    }
  );
}

export default async function TagPage({ params }: TagPageProps) {
  const { locale, tag, label } = await resolveTag(params);
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: "blog" });
  const posts = getPostsByTag(locale, tag).map(toPostCardData);
  const title = t("tagTitle", { tag: label });
  const description = t("tagDescription", { tag: label });

  const collection = buildCollectionPage(locale, {
    name: title,
    description,
    url: tagUrl(locale, tag),
    items: posts.map((post) => ({
      name: post.title,
      url: contentUrl(locale, "post", post.slug),
    })),
  });

  return (
    <PageSection>
      <JsonLd data={collection} />
      <Breadcrumb
        locale={locale}
        items={[{ name: t("title"), href: "/blog" }, { name: title }]}
      />
      <PageHeader as="h1" title={title} description={description} />
      <PostList posts={posts} />
      <ContactCta />
    </PageSection>
  );
}
