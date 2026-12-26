import type { Metadata } from "next";
import Image from "next/image";
import { Download } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageSection } from "@/components/layout/page-section";
import { Breadcrumb } from "@/components/seo/breadcrumb";
import { NewTabHint } from "@/components/ui/new-tab-hint";
import { PageHeader } from "@/components/ui/page-header";
import { routing } from "@/i18n/routing";
import { outboundEvent } from "@/lib/analytics-events";
import { resolveLocale } from "@/lib/route-params";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import { cn } from "@/lib/utils";

/**
 * The files under public/brand are the Figma vectors ("DCY Kişisel Marka",
 * page "01 · Logo") and PNG renders of them; the page follows that page's
 * order. Grounds and swatches are fixed brand values, not theme tokens: each
 * version is shown on the ground it was drawn for, whatever theme is on.
 */
const GROUND = {
  light: "#FFFFFF",
  dark: "#0A0C0F",
  black: "#FFFFFF",
  white: "#0A0C0F",
  /** Keeps the dark icons visible under the dark theme. */
  icon: "#F2F3F5",
} as const;

const MARKS = [
  {
    key: "logo",
    title: "logo.title",
    description: "logo.description",
    width: 296,
    height: 100,
    versions: ["light", "dark", "black", "white"],
    grid: "sm:grid-cols-2",
    stage: "aspect-3/1",
    image: "w-2/5",
  },
  {
    key: "lockup",
    title: "lockup.title",
    description: "lockup.description",
    width: 454,
    height: 62,
    versions: ["light", "dark"],
    grid: "sm:grid-cols-2",
    stage: "aspect-3/1",
    image: "w-4/5 lg:w-3/5",
  },
  {
    key: "monogram",
    title: "monogram.title",
    description: "monogram.description",
    width: 152,
    height: 170,
    versions: ["light", "dark", "black", "white"],
    grid: "grid-cols-2 lg:grid-cols-4",
    stage: "aspect-6/5",
    image: "w-2/5",
  },
] as const;

const ICONS = [
  { key: "icon", label: "icon.icon", sizes: [128, 64, 32, 16] },
  { key: "profile", label: "icon.profile", sizes: [128] },
] as const;

const COLORS = [
  { key: "colors.ink", hex: "#16181B" },
  { key: "colors.paper", hex: "#F2F3F5" },
  { key: "colors.ground", hex: "#0A0C0F" },
  { key: "colors.greenLight", hex: "#007041" },
  { key: "colors.greenDark", hex: "#4FCC8D" },
] as const;

const FONTS = [
  { key: "fonts.sans", name: "Geist", className: "font-sans" },
  { key: "fonts.mono", name: "Geist Mono", className: "font-mono" },
] as const;

const RULES = [
  "rules.place",
  "rules.space",
  "rules.green",
  "rules.blink",
  "rules.alter",
] as const;

const OFL_URL = "https://openfontlicense.org";

export function generateStaticParams() {
  return routing.locales.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: "brandKit" });

  return buildPageMetadata(
    locale,
    { kind: "static", path: "/brand" },
    {
      title: t("title"),
      description: t("description"),
    }
  );
}

interface BrandTileProps {
  /** File name under public/brand, without the extension. */
  file: string;
  label: string;
  /** Names the artwork for the image alt and the download links. */
  name: string;
  background: string;
  stageClassName: string;
  children: React.ReactNode;
}

function BrandTile({
  file,
  label,
  name,
  background,
  stageClassName,
  children,
}: BrandTileProps) {
  return (
    <li className="surface-panel overflow-hidden">
      <div
        className={cn(
          "flex items-center justify-center border-b border-border",
          stageClassName
        )}
        style={{ backgroundColor: background }}
      >
        {children}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-4 px-4 py-2">
        <p className="text-sm">{label}</p>
        <div className="flex gap-x-4">
          {(["svg", "png"] as const).map((format) => (
            <a
              key={format}
              href={`/brand/${file}.${format}`}
              download
              className="link-action tap-target"
            >
              <Download className="size-4 shrink-0" aria-hidden="true" />
              {format.toUpperCase()}
              <span className="sr-only">: {name}</span>
            </a>
          ))}
        </div>
      </div>
    </li>
  );
}

export default async function BrandPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const locale = await resolveLocale(params);
  setRequestLocale(locale);

  const [t, tVersion, tBrand, tA11y] = await Promise.all([
    getTranslations({ locale, namespace: "brandKit" }),
    getTranslations({ locale, namespace: "brandKit.versions" }),
    getTranslations({ locale, namespace: "brand" }),
    getTranslations({ locale, namespace: "a11y" }),
  ]);

  return (
    <PageSection innerClassName="space-y-12 sm:space-y-16">
      <div className="space-y-8">
        <Breadcrumb locale={locale} items={[{ name: t("title") }]} />
        <PageHeader as="h1" title={t("title")} description={t("description")} />
      </div>

      {MARKS.map((mark) => (
        <section
          key={mark.key}
          aria-labelledby={`${mark.key}-heading`}
          className="space-y-6"
        >
          <PageHeader
            titleId={`${mark.key}-heading`}
            title={t(mark.title)}
            description={t(mark.description)}
          />
          <ul className={cn("grid gap-4", mark.grid)}>
            {mark.versions.map((version) => {
              const file = `dcy-${mark.key}-${version}`;
              const label = tVersion(version);
              const name = `${t(mark.title)}, ${label}`;
              return (
                <BrandTile
                  key={version}
                  file={file}
                  label={label}
                  name={name}
                  background={GROUND[version]}
                  stageClassName={mark.stage}
                >
                  <Image
                    src={`/brand/${file}.svg`}
                    alt={name}
                    width={mark.width}
                    height={mark.height}
                    className={cn("h-auto", mark.image)}
                  />
                </BrandTile>
              );
            })}
          </ul>
        </section>
      ))}

      <section aria-labelledby="icon-heading" className="space-y-6">
        <PageHeader
          titleId="icon-heading"
          title={t("icon.title")}
          description={t("icon.description")}
        />
        <ul className="grid gap-4 sm:grid-cols-2">
          {ICONS.map((icon) => (
            <BrandTile
              key={icon.key}
              file={`dcy-${icon.key}`}
              label={t(icon.label)}
              name={t(icon.label)}
              background={GROUND.icon}
              stageClassName="items-end gap-4 py-10"
            >
              {icon.sizes.map((size, index) => (
                <Image
                  key={size}
                  src={`/brand/dcy-${icon.key}.svg`}
                  // The smaller ones repeat the same mark.
                  alt={index === 0 ? t(icon.label) : ""}
                  width={size}
                  height={size}
                />
              ))}
            </BrandTile>
          ))}
        </ul>
      </section>

      <section aria-labelledby="colors-heading" className="space-y-6">
        <PageHeader
          titleId="colors-heading"
          title={t("colors.title")}
          description={t("colors.description")}
        />
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {COLORS.map(({ key, hex }) => (
            <li key={key} className="space-y-3">
              <div
                aria-hidden="true"
                className="h-20 rounded-2xl border border-border-strong"
                style={{ backgroundColor: hex }}
              />
              <div>
                <p className="text-sm">{t(key)}</p>
                <code className="select-all font-mono text-sm text-muted-foreground">
                  {hex}
                </code>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="fonts-heading" className="space-y-6">
        <PageHeader
          titleId="fonts-heading"
          title={t("fonts.title")}
          description={t.rich("fonts.description", {
            ofl: (chunks) => (
              <a
                href={OFL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="link-text"
                {...outboundEvent(OFL_URL)}
              >
                {chunks}
                <NewTabHint text={tA11y("opensInNewTab")} />
              </a>
            ),
          })}
        />
        <ul className="grid gap-4 sm:grid-cols-2">
          {FONTS.map((font) => (
            <li key={font.key} className="surface-panel space-y-4 p-5 sm:p-6">
              <p className={cn("text-2xl", font.className)}>{tBrand("name")}</p>
              <div className="space-y-1">
                <p className="text-sm font-semibold">{font.name}</p>
                <p className="text-sm text-muted-foreground">{t(font.key)}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="rules-heading" className="space-y-6">
        <PageHeader titleId="rules-heading" title={t("rules.title")} />
        <ul className="divide-y divide-border border-y border-border">
          {RULES.map((rule) => (
            <li key={rule} className="py-4 leading-relaxed">
              {t(rule)}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="usage-heading">
        <PageHeader
          titleId="usage-heading"
          title={t("usage.title")}
          description={t("usage.body")}
        />
      </section>
    </PageSection>
  );
}
