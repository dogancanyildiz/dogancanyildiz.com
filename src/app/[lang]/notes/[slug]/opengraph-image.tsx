import { notFound } from "next/navigation";
import { ImageResponse } from "next/og";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { getNote, getNoteSlugs } from "@/lib/content";
import {
  OG_IMAGE_CONTENT_TYPE,
  OG_IMAGE_ID,
  OG_IMAGE_SIZE,
} from "@/lib/seo/og-image";
import { loadOgFonts, OgCard } from "@/lib/seo/og-layout";

export const size = OG_IMAGE_SIZE;
export const contentType = OG_IMAGE_CONTENT_TYPE;

type ImageParams = Promise<{ lang: string; slug: string }>;

export function generateStaticParams() {
  return routing.locales.flatMap((lang) =>
    getNoteSlugs(lang).map((slug) => ({ lang, slug }))
  );
}

/** Same empty-params fallback as the blog card, see that file. */
async function resolveParams(paramsPromise: ImageParams) {
  const { lang, slug } = await paramsPromise;
  const locale = hasLocale(routing.locales, lang)
    ? lang
    : routing.defaultLocale;
  return { locale, slug };
}

export async function generateImageMetadata({
  params,
}: {
  params: ImageParams;
}) {
  const { locale, slug } = await resolveParams(params);
  const t = await getTranslations({ locale, namespace: "metadata" });
  const note = getNote(locale, slug);
  const alt = note ? t("ogAltPage", { title: note.title }) : t("ogAlt");
  return [{ id: OG_IMAGE_ID, size, contentType, alt }];
}

/**
 * The card a shared note gets. Same layout and the same notFound() gate as
 * src/app/[lang]/blog/[slug]/opengraph-image.tsx: an unknown slug must not be
 * drawn onto a card served from this domain.
 */
export default async function NoteOGImage({ params }: { params: ImageParams }) {
  const { locale, slug } = await resolveParams(params);
  const note = getNote(locale, slug);
  if (!note) notFound();
  const fonts = await loadOgFonts();

  return new ImageResponse(
    <OgCard
      locale={locale}
      prompt={`$ cat notes/${slug}.md`}
      title={note.title}
    />,
    { ...size, fonts }
  );
}
