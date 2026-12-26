// @vitest-environment jsdom
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { prerender } from "react-dom/static";
import type { ReactNode } from "react";
import { createFormatter, createTranslator } from "next-intl";
import { describe, expect, it, vi } from "vitest";
import AboutPage from "@/app/[lang]/about/page";
import BrandPage from "@/app/[lang]/brand/page";
import PrivacyPage from "@/app/[lang]/privacy/page";
import ServicesPage from "@/app/[lang]/services/page";
import { Footer } from "@/components/layout/footer";
import { Hero } from "@/components/sections/hero";
import { routing } from "@/i18n/routing";
import { getPost, getProject, type Locale } from "@/lib/content";
import { messagesFor } from "../helpers/render";

const request = vi.hoisted((): { locale: "tr" | "en" } => ({ locale: "tr" }));

vi.mock("next-intl/server", () => ({
  setRequestLocale: () => {},
  getLocale: async () => request.locale,
  getFormatter: async () => createFormatter({ locale: request.locale }),
  getTranslations: async (options?: string | { namespace?: string }) =>
    createTranslator({
      locale: request.locale,
      messages: messagesFor(request.locale),
      namespace: (typeof options === "string"
        ? options
        : options?.namespace) as never,
    }),
}));

type Href =
  string | { pathname: string; params?: { slug?: string }; hash?: string };

vi.mock("@/i18n/navigation", async (original) => ({
  ...(await original<object>()),
  // Keeps the route and the slug apart, so a test can look the slug up.
  Link: ({ href, children }: { href: Href; children: ReactNode }) => {
    const to = typeof href === "string" ? { pathname: href } : href;
    return (
      <a
        data-route={to.pathname}
        data-slug={"params" in to ? to.params?.slug : undefined}
        data-hash={"hash" in to ? to.hash : undefined}
      >
        {children}
      </a>
    );
  },
}));

// Client components that need the intl provider and play no part here.
vi.mock("@/components/ui/page-subnav-list", () => ({
  PageSubnavList: () => null,
}));
vi.mock("@/components/sections/about-subnav-list", () => ({
  AboutSubnavList: () => null,
}));

type Page = (props: {
  params: Promise<{ lang: string }>;
}) => Promise<ReactNode>;

async function renderPage(locale: Locale, Component: Page): Promise<Document> {
  request.locale = locale;
  const { prelude } = await prerender(
    await Component({ params: Promise.resolve({ lang: locale }) })
  );
  return new DOMParser().parseFromString(
    await new Response(prelude).text(),
    "text/html"
  );
}

const slugs = (root: ParentNode, route: string) =>
  [...root.querySelectorAll(`a[data-route="${route}"]`)].map(
    (link) => link.getAttribute("data-slug") ?? ""
  );

function expectKnownSlugs(page: Document, locale: Locale) {
  for (const slug of slugs(page, "/projects/[slug]")) {
    expect(getProject(locale, slug), `${locale}: ${slug}`).toBeTruthy();
  }
  for (const slug of slugs(page, "/blog/[slug]")) {
    expect(getPost(locale, slug), `${locale}: ${slug}`).toBeTruthy();
  }
}

describe.each(routing.locales)("rendered pages in %s", (locale) => {
  it("repeats the whole services catalog FAQ, visibly and in the JSON-LD", async () => {
    const page = await renderPage(locale, ServicesPage as Page);
    const visible = [...page.querySelectorAll("#services-faq details")].map(
      (item) => [
        item.querySelector("summary")?.textContent,
        item.querySelector("p")?.textContent,
      ]
    );
    const schema = [
      ...page.querySelectorAll('script[type="application/ld+json"]'),
    ]
      .map((script) => JSON.parse(script.textContent ?? "{}"))
      .find((data) => data["@type"] === "FAQPage");
    const structured = schema.mainEntity.map(
      (item: { name: string; acceptedAnswer: { text: string } }) => [
        item.name,
        item.acceptedAnswer.text,
      ]
    );
    // The catalog is the third side: both could be cut in the same way.
    const services: Record<string, string> = messagesFor(locale).services;
    const catalog = Object.keys(services)
      .filter((key) => /^faq\d+Q$/.test(key))
      .map((key) => [services[key], services[key.replace("Q", "A")]]);

    expect(visible).toEqual(structured);
    expect([...visible].sort()).toEqual([...catalog].sort());
  });

  it("links the services page only to projects and posts that exist", async () => {
    const page = await renderPage(locale, ServicesPage as Page);
    expect(slugs(page, "/projects/[slug]").length).toBeGreaterThan(0);
    expect(slugs(page, "/blog/[slug]").length).toBeGreaterThan(0);
    expectKnownSlugs(page, locale);
  });

  it("links every product the about page names, to projects that exist", async () => {
    const page = await renderPage(locale, AboutPage as Page);
    // An unknown key renders the bare name, so the links are counted by hand.
    const products = [...page.querySelectorAll("p")].find((item) =>
      item.textContent?.includes("Dravcore Mail")
    );
    const keys = slugs(products as ParentNode, "/projects/[slug]").map(
      (slug) => getProject(locale, slug)?.translationKey
    );
    expect(keys).toEqual(["stack-cargo", "ikonia", "kenet"]);
    expectKnownSlugs(page, locale);
  });

  it("keeps the table roles and a name-only row header on the privacy page", async () => {
    const page = await renderPage(locale, PrivacyPage as Page);
    const table = page.querySelector('table[role="table"]');
    const columns = table?.querySelectorAll('[role="columnheader"]').length;
    const rows = [...(table?.querySelectorAll('tbody [role="row"]') ?? [])];
    const names = Object.values(messagesFor(locale).privacy.rows).map(
      (row) => row.name
    );

    expect(table?.querySelectorAll('[role="rowgroup"]')).toHaveLength(2);
    expect(
      rows.map((row) => row.querySelector('[role="rowheader"]')?.textContent)
    ).toEqual(names);
    for (const row of rows) {
      expect(row.querySelectorAll('[role="cell"]').length + 1).toBe(columns);
    }
  });

  it("offers an SVG and a PNG of every mark on the brand page, all on disk", async () => {
    const page = await renderPage(locale, BrandPage as Page);
    const files = [...page.querySelectorAll("a[download]")].map(
      (link) => link.getAttribute("href") ?? ""
    );
    const names = files
      .filter((file) => file.endsWith(".svg"))
      .map((file) => file.replace(".svg", ""));

    // Four logos, two lockups, four monograms, the icon and the profile.
    expect(names).toHaveLength(12);
    expect(files.sort()).toEqual(
      names.flatMap((name) => [`${name}.png`, `${name}.svg`]).sort()
    );
    for (const file of files) {
      const path = join(process.cwd(), "public", file);
      expect(existsSync(path), file).toBe(true);
      if (file.endsWith(".svg")) {
        expect(readFileSync(path, "utf8"), file).not.toMatch(
          /<(script|text|image|style|use)|href|url\(/
        );
      }
    }
  });

  it("links the brand page from the footer", async () => {
    const footer = await renderPage(locale, Footer as Page);
    expect(
      footer.querySelector('nav a[data-route="/brand"]')?.textContent
    ).toBe(messagesFor(locale).footer.brandKit);
  });

  it("points the hero metrics at the experience section of the about page", async () => {
    const hero = await renderPage(locale, Hero);
    const about = await renderPage(locale, AboutPage as Page);
    const targets = [...hero.querySelectorAll(".metric-cell a")];

    expect(targets).toHaveLength(2);
    for (const link of targets) {
      expect(link.getAttribute("data-route")).toBe("/about");
      expect(
        about.getElementById(link.getAttribute("data-hash") ?? "")
      ).not.toBeNull();
    }
  });
});
