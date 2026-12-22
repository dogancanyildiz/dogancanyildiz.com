import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { POST_TAG_NAMESPACE, postTagKey } from "@/lib/post-tags";
import { cn } from "@/lib/utils";

/**
 * A post's tags as small pills, each linking to its tag page. `relative z-10`
 * lifts them above a card's stretched title link; min-h-6 keeps them at the
 * 24px target floor, like the project badge links.
 */
export async function PostTagLinks({
  tags,
  className,
}: {
  tags: string[];
  className?: string;
}) {
  if (tags.length === 0) return null;
  const t = await getTranslations(POST_TAG_NAMESPACE);

  return (
    <ul className={cn("relative z-10 flex flex-wrap gap-2", className)}>
      {tags.map((tag) => (
        <li key={tag}>
          <Link
            href={{ pathname: "/blog/tag/[tag]", params: { tag } }}
            prefetch={false}
            className="tag-pill min-h-6 border-border-strong normal-case tracking-normal text-foreground no-underline transition-colors hover:border-primary/40 hover:text-primary"
          >
            {t(postTagKey(tag))}
          </Link>
        </li>
      ))}
    </ul>
  );
}
