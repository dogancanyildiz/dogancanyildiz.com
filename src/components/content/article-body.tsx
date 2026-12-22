import { useTranslations } from "next-intl";
import type { Post } from "@/lib/content";

/** Below this a list of contents is longer than the scroll it saves. */
const MIN_TOC_ENTRIES = 3;

/**
 * The reading column with the table of contents beside it from lg up. The
 * list comes first in the DOM so keyboard and screen reader users meet it
 * before the text; below lg CSS hides it.
 */
export function ArticleBody({
  toc,
  children,
}: {
  toc: Post["toc"];
  children: React.ReactNode;
}) {
  const t = useTranslations("nav");

  return (
    <div className="article-layout">
      {toc.length >= MIN_TOC_ENTRIES ? (
        <nav aria-labelledby="toc-heading" className="article-toc">
          <p id="toc-heading" className="meta-label">
            {t("toc")}
          </p>
          <ul className="mt-3">
            {toc.map(({ title, url }) => (
              <li key={url}>
                <a
                  href={url}
                  className="block py-1.5 text-sm leading-snug text-muted-foreground no-underline transition-colors hover:text-foreground"
                >
                  {title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
      <div className="article-column">{children}</div>
    </div>
  );
}
