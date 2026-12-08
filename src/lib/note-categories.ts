/**
 * Note categories, in the order the notes page lists them. The key is the
 * frontmatter value, the anchor id on the notes page (`/notlar#security`) and
 * the message key under `notes.categories`. Kept free of imports and aliases
 * because velite.config.ts reads it at config time.
 */
export const NOTE_CATEGORIES = ["security", "devops", "web"] as const;

export type NoteCategory = (typeof NOTE_CATEGORIES)[number];

/**
 * Message keys under `notes.categories`, spelled out as literals rather than
 * built from the category at runtime: tests/messages.test.ts finds consumed
 * keys by their string literals, and a template literal hides them. That
 * test pairs a namespace with a key inside one file, so the namespace lives
 * here too.
 */
export const NOTE_CATEGORY_NAMESPACE = "notes.categories";

export const NOTE_CATEGORY_MESSAGES = {
  security: { label: "security.label", description: "security.description" },
  devops: { label: "devops.label", description: "devops.description" },
  web: { label: "web.label", description: "web.description" },
} as const satisfies Record<
  NoteCategory,
  { label: string; description: string }
>;
