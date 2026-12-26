/**
 * Every tag a post may carry, as written in frontmatter. Each one is a key of
 * the `tags` message dictionary, which holds its display name per locale;
 * tests/post-tags.test.ts keeps this list and both dictionaries equal and
 * checks every post against it.
 *
 * The keys are spelled out as literals because tests/messages.test.ts finds
 * consumed message keys by their string literals, with the namespace in the
 * same file.
 */
export const POST_TAG_NAMESPACE = "tags";

export const POST_TAGS = [
  "guvenlik",
  "security",
  "devops",
  "network",
  "docker",
  "sertifika",
  "certificate",
  "pentest",
  "nextjs",
  "coolify",
  "ccna",
  "threejs",
] as const;

export type PostTag = (typeof POST_TAGS)[number];

export function isPostTag(tag: string): tag is PostTag {
  return (POST_TAGS as readonly string[]).includes(tag);
}

/**
 * The tag as a dictionary key. An unknown tag throws, and since every post
 * list and post page renders its tags through here, a post with a tag that
 * has no display name fails the build instead of printing a raw key.
 */
export function postTagKey(tag: string): PostTag {
  if (!isPostTag(tag)) {
    throw new Error(
      `post tag "${tag}" has no display name: add it to POST_TAGS in src/lib/post-tags.ts and to "tags" in messages/en.json and messages/tr.json`
    );
  }
  return tag;
}

/** Distinct tags of these posts, alphabetical. */
export function tagsOf(posts: ReadonlyArray<{ tags: string[] }>): string[] {
  return [...new Set(posts.flatMap((post) => post.tags))].sort();
}
