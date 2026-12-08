import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site-config";

// One manifest at the root, in the default locale (TR): the spec has no
// per-locale manifest, and the start URL is the Turkish home page.
// Colours restate the light theme-color in src/app/[lang]/layout.tsx.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${siteConfig.person.name} | ${siteConfig.person.jobTitle.tr}`,
    short_name: siteConfig.person.name,
    description: siteConfig.person.jobTitle.tr,
    lang: "tr",
    start_url: "/",
    display: "browser",
    background_color: "#f9fafb",
    theme_color: "#f9fafb",
    icons: [
      { src: "/icon.png", sizes: "192x192", type: "image/png" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
