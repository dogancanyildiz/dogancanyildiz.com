import { Fragment } from "react";
import {
  Breadcrumb,
  type BreadcrumbCrumb,
} from "@/components/seo/breadcrumb";
import type { Locale } from "@/lib/content";

interface ArticleHeaderProps {
  locale: Locale;
  /** The listing this page belongs to: the crumb between Home and the title. */
  section: BreadcrumbCrumb;
  /** Date, category, role, year: whatever this content type really has. */
  meta: React.ReactNode[];
  title: string;
  summary: string;
  /** Outcome, tags and actions, in that order. */
  children?: React.ReactNode;
}

/** The one opening shared by post, note and project detail pages. */
export function ArticleHeader({
  locale,
  section,
  meta,
  title,
  summary,
  children,
}: ArticleHeaderProps) {
  return (
    <>
      <Breadcrumb locale={locale} items={[section, { name: title }]} />
      <header className="space-y-4 border-b border-border pb-6">
        <p className="meta-label flex min-h-6 flex-wrap items-center gap-x-2">
          {meta.map((item, index) => (
            <Fragment key={index}>
              {index > 0 ? <span aria-hidden="true">·</span> : null}
              <span>{item}</span>
            </Fragment>
          ))}
        </p>
        <h1 className="page-title max-w-4xl">{title}</h1>
        <p className="section-copy max-w-3xl">{summary}</p>
        {children}
      </header>
    </>
  );
}
