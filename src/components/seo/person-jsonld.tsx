import type { AppLocale } from "@/i18n/routing";
import { JsonLd } from "@/components/seo/json-ld";
import { siteUrl } from "@/lib/env";
import { profileImagePath } from "@/lib/profile-image";
import {
  buildCredentials,
  buildProfilePage,
  identityUrl,
  personId,
  personRef,
} from "@/lib/seo/jsonld";
import { CONTACT_EMAIL_PUBLIC } from "@/lib/site";
import { siteConfig } from "@/lib/site-config";

/**
 * Person structured data, rendered on the home page and on /hakkimda.
 *
 * The `@id` is the same on both locale home pages, on the About page, and in
 * every article's author and publisher slot, so all of them describe one
 * entity instead of several. Rendering the same node on two pages is fine:
 * schema.org merges by `@id`, so the union of the properties is what a
 * consumer sees. `url` follows the id and stays on the default locale root
 * (Turkish since the 2026-08-30 switch; it was the English root before): a per
 * locale url would give the same `@id` two different homes, which is exactly
 * the split the shared id is there to close. Only the occupation name is
 * translated, because it is a label rather than an identifier.
 *
 * `description` is passed only where its text is visible on the page (the About
 * lead), never on the home page: structured text with no visible counterpart
 * is hidden content. `knowsLanguage`, `hasOccupation` and `email` all have a
 * visible home too, the languages section, the role line, and the footer
 * mailto respectively, so they ride on every render.
 */
export function PersonJsonLd({
  locale,
  description,
  profilePage = false,
}: {
  locale: AppLocale;
  description?: string;
  /** Wraps the node in a ProfilePage; only the About page is one. */
  profilePage?: boolean;
}) {
  const imageSrc = profileImagePath();
  const person = {
    "@type": "Person",
    "@id": personId(),
    name: siteConfig.person.name,
    jobTitle: siteConfig.person.jobTitle[locale],
    ...(description ? { description } : {}),
    url: identityUrl(),
    ...(imageSrc ? { image: `${siteUrl()}${imageSrc}` } : {}),
    knowsAbout: [...siteConfig.person.knowsAbout],
    knowsLanguage: [...siteConfig.person.knowsLanguage],
    // name mirrors the visible intro and About lead; occupationLocation carries the same
    // Konya/TR pair as the PostalAddress below, so the local signal and the
    // address never disagree about where the work happens.
    hasOccupation: {
      "@type": "Occupation",
      name: siteConfig.person.occupation[locale],
      occupationLocation: {
        "@type": "Place",
        address: {
          "@type": "PostalAddress",
          addressLocality: siteConfig.person.location.city,
          addressCountry: siteConfig.person.location.country,
        },
      },
    },
    // The same address the footer prints as a visible mailto, so the graph's
    // contact point and the page's own contact link are one value.
    email: CONTACT_EMAIL_PUBLIC,
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: siteConfig.person.alumniOf.name,
    },
    worksFor: [
      {
        "@type": "Organization",
        name: siteConfig.person.founderOf.name,
        url: siteConfig.person.founderOf.url,
        founder: personRef(),
      },
      {
        "@type": "Organization",
        name: siteConfig.person.worksFor.name,
      },
    ],
    address: {
      "@type": "PostalAddress",
      addressLocality: siteConfig.person.location.city,
      addressCountry: siteConfig.person.location.country,
    },
    sameAs: [...siteConfig.person.sameAs],
    // Every certificate the About page lists, each pointing at the issuer's
    // own verification page. A claim a reader can check is worth more in the
    // graph than one more adjective in knowsAbout.
    hasCredential: buildCredentials(locale),
  };

  return (
    <JsonLd
      data={
        profilePage
          ? buildProfilePage(locale, person)
          : { "@context": "https://schema.org", ...person }
      }
    />
  );
}
