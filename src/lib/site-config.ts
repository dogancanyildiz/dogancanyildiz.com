import type { AppLocale } from "@/i18n/routing";

/**
 * Real identity data, used by structured data and the page copy.
 */
export const siteConfig = {
  person: {
    name: "Doğan Can YILDIZ",
    jobTitle: {
      en: "Founder @ Dravcore · Full Stack & AI Product Engineer",
      tr: "Founder @ Dravcore · Full Stack & AI Product Engineer",
    } satisfies Record<AppLocale, string>,
    /**
     * The plain occupation in the page's language. jobTitle stays English in
     * both, so this is what matches a Turkish "full stack geliştirici" query.
     */
    occupation: {
      en: "Full Stack Developer",
      tr: "Full Stack Geliştirici",
    } satisfies Record<AppLocale, string>,
    location: {
      city: "Konya",
      country: "TR",
    },
    /** Public path stem; append .jpg/.webp when the file is delivered. */
    profileImagePath: "/images/profile",
    /**
     * Languages the person works in, ISO 639-1 codes, in the order the About
     * page's languages section names them (Turkish native, English working).
     * Feeds Person schema knowsLanguage; kept as codes rather than prose so
     * the structured value stays unambiguous while the visible paragraph
     * carries the same claim in words.
     */
    knowsLanguage: ["tr", "en"],
    /** Featured skills for Person schema knowsAbout. */
    knowsAbout: [
      "TypeScript",
      "Next.js",
      "React",
      "Node.js",
      "Docker",
      "DevOps",
      "CI/CD",
      "Linux",
      "Network security",
      "AI product development",
    ],
    alumniOf: {
      name: "Necmettin Erbakan University",
    },
    founderOf: {
      name: "Dravcore",
      url: "https://www.dravcore.com",
    },
    worksFor: {
      name: "BerrSoft Bilgi Teknolojileri",
    },
    sameAs: [
      "https://github.com/dogancanyildiz",
      "https://www.linkedin.com/in/dogancanyildiz",
      "https://www.credly.com/users/dogancanyildiz",
      "https://medium.com/@dogancanyildiz",
      "https://www.youtube.com/@dogancanyildiz",
      "https://x.com/dogancannyildiz",
      "https://www.instagram.com/dogancanyildiz.dev",
      "https://www.threads.com/@dogancanyildiz.dev",
      "https://www.tiktok.com/@dogancanyildiz.dev",
    ],
  },
} as const;
