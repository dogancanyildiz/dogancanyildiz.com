import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

import { isCspMeasurementEnabled } from "./src/app/api/csp-report/mode";
import { UMAMI_ORIGIN } from "./src/lib/analytics";

/**
 * Re-exported so the CSP below, src/components/umami-script.tsx and the tests
 * all read one constant and the policy can never drift from the analytics host
 * the tag actually loads.
 */
export { UMAMI_ORIGIN };

/** Route handler that collects CSP violation reports (src/app/api/csp-report). */
export const CSP_REPORT_PATH = "/api/csp-report";

/**
 * Reporting API group name. It has to be identical in the Reporting-Endpoints
 * header and in the report-to directive, otherwise the browser drops reports.
 */
export const CSP_REPORT_GROUP = "csp-endpoint";

/**
 * Absolute report endpoint when the site origin is known at build time.
 *
 * report-uri accepts a relative path, but Reporting-Endpoints is parsed as a
 * URL and browsers differ on how they resolve a relative value, so the
 * absolute form is used whenever NEXT_PUBLIC_SITE_URL is available. Local
 * builds without that variable fall back to the path.
 */
export function cspReportEndpoint(
  siteUrl: string | undefined = process.env.NEXT_PUBLIC_SITE_URL
): string {
  const base = siteUrl?.trim().replace(/\/+$/, "") ?? "";
  if (!base) {
    return CSP_REPORT_PATH;
  }
  try {
    return new URL(CSP_REPORT_PATH, base).toString();
  } catch {
    return CSP_REPORT_PATH;
  }
}

type PolicyOptions = {
  /** Report-only builds a stricter policy that is measured, never enforced. */
  reportOnly: boolean;
  isProduction: boolean;
};

/**
 * The enforced policy keeps script-src 'unsafe-inline'.
 *
 * The App Router streams the RSC payload through inline script tags. The only
 * supported alternative is a per request nonce, and a nonce has to be minted in
 * src/proxy.ts, which forces every route out of the static prerender into
 * dynamic rendering. Every page here except /api/* is statically generated and
 * that is the property we keep. 'unsafe-eval' and ws: are development only,
 * React Refresh and the HMR socket need them.
 *
 * The parallel Content-Security-Policy-Report-Only header drops both
 * 'unsafe-inline' values so the real cost of the strict policy can be measured
 * from the reports before anything is enforced. It is off unless the build sets
 * CSP_REPORT_ONLY=1, see src/app/api/csp-report/mode.ts for why the measurement
 * is a bounded window rather than a permanent header.
 */
function buildContentSecurityPolicy({
  reportOnly,
  isProduction,
}: PolicyOptions): string {
  const inlineScript = reportOnly ? "" : " 'unsafe-inline'";
  const scriptSrc = isProduction
    ? `script-src 'self'${inlineScript} ${UMAMI_ORIGIN}`
    : `script-src 'self'${inlineScript} 'unsafe-eval'`;

  // Radix and shadcn components emit runtime inline style attributes.
  const styleSrc = reportOnly
    ? "style-src 'self'"
    : "style-src 'self' 'unsafe-inline'";

  const connectSrc = isProduction
    ? `connect-src 'self' ${UMAMI_ORIGIN}`
    : "connect-src 'self' ws:";

  const endpoint = cspReportEndpoint();

  return [
    "default-src 'self'",
    scriptSrc,
    styleSrc,
    // data: covers the images embedded by the next/og route.
    "img-src 'self' data:",
    "font-src 'self'",
    connectSrc,
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
    // report-to is the current Reporting API directive, report-uri is the
    // deprecated one that Firefox and Safari still rely on. Both point at the
    // same route handler.
    `report-to ${CSP_REPORT_GROUP}`,
    `report-uri ${endpoint}`,
  ].join("; ");
}

/**
 * HSTS lives here on purpose.
 *
 * The Traefik middleware that was supposed to own it is not deployed yet, so
 * without this line no layer sends the header at all. It is kept as a single
 * source of truth: once the edge layer sets HSTS, this entry is removed rather
 * than duplicated. preload is deliberately absent, the apex domain is not ready
 * for a submission that cannot be undone quickly.
 *
 * includeSubDomains has a blast radius beyond the apex: once a browser has seen
 * this header it refuses plain http to every subdomain (dev., preview., send. and
 * send.dogancanyildiz.com for a year, and shortening the max-age only helps the
 * clients that come back afterwards. Every one of those hosts has to terminate
 * TLS with a valid certificate before this ships.
 *
 * Production only: a max-age of a year pinned to https on localhost would make
 * plain http development on the same host impossible.
 */
const HSTS_HEADER = {
  key: "Strict-Transport-Security",
  value: "max-age=31536000; includeSubDomains",
};

function staticSecurityHeaders(isProduction: boolean) {
  return [
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    {
      key: "Permissions-Policy",
      value: [
        "camera=()",
        "microphone=()",
        "geolocation=()",
        "payment=()",
        "usb=()",
        "serial=()",
        "midi=()",
        "display-capture=()",
        "browsing-topics=()",
        "interest-cohort=()",
      ].join(", "),
    },
    // frame-ancestors 'none' already covers modern browsers; XFO is the
    // fallback for the ones that ignore it.
    { key: "X-Frame-Options", value: "DENY" },
    { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
    // Only governs how other origins may embed resources we serve. It does not
    // touch the Umami script, which is loaded from umami.dravcore.com
    // and carries that origin's own CORP. /feed.xml and /api/health stay
    // readable for server side clients (feed readers, uptime probes): CORP is
    // enforced by browsers on subresource loads, cross origin fetch is governed
    // by CORS, which we never granted in the first place.
    { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
    ...(isProduction ? [HSTS_HEADER] : []),
  ];
}

/**
 * Neither /cv nor /fonts/og uses content hashed file names: the CV keeps the
 * same path when the owner ships a new revision and the vendored OG fonts are
 * overwritten in place by scripts/vendor-fonts.mjs. immutable plus a one year
 * max-age would therefore pin a stale file in browser caches with no way to
 * bust it, so both get a one day max-age instead. The Next build output under
 * /_next/static is hashed and already ships immutable from the framework.
 */
const ONE_DAY_CACHE = {
  key: "Cache-Control",
  value: "public, max-age=86400",
};

/**
 * The catch all sends Cross-Origin-Resource-Policy: same-origin, which also
 * stops another site from showing our favicon in an <img>. Dashboards do
 * exactly that: Coolify's resource card loads https://<fqdn>/favicon.ico from
 * its own origin and falls back to a generic Dockerfile icon when the browser
 * blocks it. The icons are public brand artwork with nothing to protect, so
 * only these three paths opt back in to cross origin embedding; every other
 * response keeps same-origin.
 */
const ICON_CORP = {
  key: "Cross-Origin-Resource-Policy",
  value: "cross-origin",
};

/**
 * Default cache policy for everything the app renders.
 *
 * Next gives a statically prerendered route `s-maxage=31536000` (one year) and
 * no max-age at all: see node_modules/next/dist/server/lib/cache-control.js.
 * Nothing at the edge acts on it today because there is no Cloudflare Cache
 * Rule for HTML, but the day one is added the edge would hold every page for a
 * year and a deploy would not change what visitors see. Five minutes at the
 * edge with a day of stale-while-revalidate keeps the CDN useful and bounds
 * how long a deploy can stay invisible; max-age=0 keeps the browser out of the
 * guessing game it plays when only s-maxage is present.
 *
 * It sits on the catch all rule so a new page inherits it without an edit
 * here. Every rule below overrides it for a path that needs something else,
 * because the router applies matching rules in order and the last write to a
 * key wins (next/dist/server/lib/router-utils/resolve-routes.js). Next itself
 * only fills in its own value when the response has none
 * (next/dist/server/send-payload.js), so these win over the framework.
 */
const DEFAULT_CACHE = {
  key: "Cache-Control",
  value: "public, max-age=0, s-maxage=300, stale-while-revalidate=86400",
};

/**
 * Restates the framework's own value for the hashed build output.
 *
 * router-server.js only applies "public, max-age=31536000, immutable" to
 * /_next/static when the response carries no cache-control yet, and
 * DEFAULT_CACHE above already put one there. Without this rule the catch all
 * would silently downgrade every hashed chunk to a five minute edge TTL.
 */
const IMMUTABLE_BUILD_OUTPUT = {
  key: "Cache-Control",
  value: "public, max-age=31536000, immutable",
};

/**
 * The OpenGraph cards are rendered with satori and resvg on every request that
 * misses: about 50 KB of PNG per share scrape, and a social network refetches
 * the same card often. The image only changes when the content or the brand
 * does, and both ship a new build, so a day at the edge with a week of
 * stale-while-revalidate is safe. max-age=0 keeps the browser revalidating,
 * which is what the framework's own default already did.
 */
const OG_IMAGE_CACHE = {
  key: "Cache-Control",
  value: "public, max-age=0, s-maxage=86400, stale-while-revalidate=604800",
};

/** Health, contact and the CSP collector are per request answers. */
const NO_STORE = { key: "Cache-Control", value: "no-store" };

/**
 * Every public path that resolves to an OpenGraph image route.
 *
 * The file routes are /[lang]/opengraph-image/[__metadata_id__] and the two
 * per page ones under blog/[slug] and projects/[slug]; next-intl serves them
 * under the localized slugs (/yazilar/..., /projeler/...) and under the
 * unprefixed Turkish root, so the match is written against the segment name
 * that survives every one of those forms rather than against each URL.
 */
const OG_IMAGE_SOURCES = [
  "/opengraph-image/:id*",
  "/:path*/opengraph-image/:id*",
];

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  images: {
    // Next 16 allowlists image qualities (default [75]) and coerces any
    // other value to the closest entry. 90 is for the About portrait; a
    // face shows compression long before a card cover does.
    qualities: [75, 90],
    // AVIF first, WebP fallback. Encoding only: inputs stay local files (no
    // remotePatterns), so the 2026-08 AVIF decode RCE surface stays closed.
    formats: ["image/avif", "image/webp"],
  },
  experimental: {
    // Lets src/app/global-not-found.tsx handle requests that never reach the
    // [lang] segment. Without it those 404s render with no layout at all: no
    // stylesheet, no html lang attribute.
    globalNotFound: true,
  },
  async redirects() {
    return [
      {
        // The single English PDF that lived at this path until the Turkish
        // edition arrived. Literals rather than LEGACY_CV_PATH and CV_PATHS
        // from src/lib/site.ts: that module reaches site-config through the
        // "@/" alias, which the config loader does not resolve.
        source: "/cv/dogancanyildiz-cv.pdf",
        destination: "/cv/dogancanyildiz-cv-en.pdf",
        permanent: true,
      },
    ];
  },
  async headers() {
    const isProduction = process.env.NODE_ENV === "production";

    return [
      {
        source: "/:path*",
        headers: [
          ...staticSecurityHeaders(isProduction),
          DEFAULT_CACHE,
          {
            key: "Reporting-Endpoints",
            value: `${CSP_REPORT_GROUP}="${cspReportEndpoint()}"`,
          },
          {
            key: "Content-Security-Policy",
            value: buildContentSecurityPolicy({
              reportOnly: false,
              isProduction,
            }),
          },
          // Measurement only. Production, and only while CSP_REPORT_ONLY=1
          // opens a measurement window: in development every HMR script would
          // report, and permanently on it costs every visitor around twenty
          // extra POSTs per page view for a result we can read in an hour.
          ...(isProduction && isCspMeasurementEnabled()
            ? [
                {
                  key: "Content-Security-Policy-Report-Only",
                  value: buildContentSecurityPolicy({
                    reportOnly: true,
                    isProduction,
                  }),
                },
              ]
            : []),
        ],
      },
      // The CV PDFs are meant to be found (owner's decision, 2026-09-08): no
      // X-Robots-Tag here, they are listed in sitemap.ts, and each carries a
      // Title, Author and Lang in its own metadata so a search result shows
      // the person and the edition rather than the file name.
      { source: "/cv/:path*", headers: [ONE_DAY_CACHE] },
      { source: "/fonts/:path*", headers: [ONE_DAY_CACHE] },
      // The icons are static files under src/app (favicon.ico, icon.png,
      // apple-icon.png), not the generated routes they replaced. Next writes
      // "public, max-age=0, must-revalidate" into their build metadata
      // (.next/server/app/icon.png.meta), so without these entries every tab
      // open revalidates an image that only changes when the brand does. Next
      // also puts a content hash in the href it writes into <head>, and that
      // hash is what busts the cache when the artwork does change, which is
      // why a one day max-age is safe here in a way it is not for /cv or
      // /fonts.
      { source: "/favicon.ico", headers: [ONE_DAY_CACHE, ICON_CORP] },
      { source: "/icon.png", headers: [ONE_DAY_CACHE, ICON_CORP] },
      { source: "/apple-icon.png", headers: [ONE_DAY_CACHE, ICON_CORP] },
      { source: "/_next/static/:path*", headers: [IMMUTABLE_BUILD_OUTPUT] },
      ...OG_IMAGE_SOURCES.map((source) => ({
        source,
        headers: [OG_IMAGE_CACHE],
      })),
      { source: "/api/:path*", headers: [NO_STORE] },
    ];
  },
};

const withNextIntl = createNextIntlPlugin();

export default withNextIntl(nextConfig);
