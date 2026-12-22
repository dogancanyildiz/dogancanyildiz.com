#!/usr/bin/env node
// Trial: a form for writing notes, on this machine only. Sveltia CMS runs in
// the browser and writes the chosen repository folder straight to disk; it
// needs no login and no token, and nothing here ships with the site. Saving
// changes files, so a note still goes through a commit, a PR and a release.
//
// Chromium only: the editor relies on the File System Access API.
import { createServer } from "node:http";
import { pathToFileURL } from "node:url";
import { DESCRIPTION_MAX, DESCRIPTION_MIN } from "../src/lib/content-seo.ts";
import { NOTE_CATEGORIES } from "../src/lib/note-categories.ts";

// The hash covers this file only. The editor lazy loads its other chunks from
// unpkg at pinned versions with no integrity check, in a page that can write to
// the repository folder.
// shortcut: trusts unpkg, install the package and serve it from here if the
// trial becomes permanent.
const CMS_URL = "https://unpkg.com/@sveltia/cms@5.18.0/dist/sveltia-cms.js";
const CMS_INTEGRITY =
  "sha384-z0qYY7OT7YR2PYOi7wJ57LCCtaz+EI4DOC6DsQjF6zERgvu0FV35YvwhO/t1SPk/";

const SLUG = ["^[a-z0-9]+(?:-[a-z0-9]+)*$", "Küçük harf, rakam ve tire"];
const HTTPS = ["^https://\\S+$", "https:// ile başlamalı"];

// Mirrors the notes schema in velite.config.ts, which stays the gate.
export const config = {
  // Local mode never contacts the backend, but the editor requires one.
  backend: { name: "github", repo: "local/only" },
  media_folder: "content/images",
  i18n: { structure: "multiple_folders", locales: ["tr", "en"] },
  output: { omit_empty_optional_fields: true },
  collections: [
    {
      name: "notes",
      label: "Notlar",
      label_singular: "Not",
      folder: "content/notes",
      // Relative to content/notes/<locale>/, the form velite resolves and
      // copies. The editor refuses to start with a relative path at top level.
      media_folder: "/content/images",
      public_folder: "../../images",
      extension: "mdx",
      format: "yaml-frontmatter",
      create: true,
      delete: false,
      slug: "{{fields.slug | localize}}",
      i18n: { canonical_slug: { value: "{{fields.translationKey}}" } },
      fields: [
        { name: "title", label: "Başlık", i18n: true, maxlength: 140 },
        { name: "slug", label: "Adres", i18n: true, pattern: SLUG },
        {
          name: "translationKey",
          label: "Çeviri anahtarı (iki dilde aynı, sonradan değişmez)",
          i18n: "duplicate",
          pattern: SLUG,
        },
        {
          name: "category",
          label: "Kategori",
          widget: "select",
          options: [...NOTE_CATEGORIES],
          i18n: "duplicate",
        },
        date("date", "Tarih"),
        { ...date("updated", "Güncellendi"), required: false },
        {
          name: "summary",
          label: "Özet (arama sonucundaki açıklama)",
          widget: "text",
          i18n: true,
          minlength: DESCRIPTION_MIN,
          maxlength: DESCRIPTION_MAX,
        },
        {
          name: "takeaways",
          label: "Akılda kalsın",
          widget: "list",
          i18n: true,
          min: 1,
          field: { name: "item", label: "Madde", i18n: true, maxlength: 300 },
        },
        {
          name: "terms",
          label: "Terimler",
          widget: "list",
          i18n: true,
          required: false,
          fields: [
            { name: "term", label: "Terim", i18n: true, maxlength: 80 },
            {
              name: "definition",
              label: "Tanım",
              widget: "text",
              i18n: true,
              maxlength: 400,
            },
          ],
        },
        {
          name: "sources",
          label: "Kaynaklar",
          widget: "list",
          i18n: true,
          required: false,
          fields: [
            { name: "title", label: "Ad", i18n: true, maxlength: 200 },
            { name: "url", label: "Bağlantı", i18n: true, pattern: HTTPS },
          ],
        },
        {
          name: "draft",
          label: "Taslak",
          widget: "boolean",
          required: false,
          i18n: "duplicate",
        },
        // Raw first: the rich text mode rewrites the Markdown it saves.
        {
          name: "body",
          label: "Metin",
          widget: "markdown",
          i18n: true,
          modes: ["raw", "rich_text"],
        },
      ],
    },
  ],
};

function date(name, label) {
  return {
    name,
    label,
    widget: "datetime",
    type: "date",
    format: "YYYY-MM-DD",
    i18n: "duplicate",
  };
}

const page = `<!doctype html>
<html lang="tr">
  <head>
    <meta charset="utf-8" />
    <meta name="robots" content="noindex" />
    <title>Not editörü</title>
    <script>window.CMS_MANUAL_INIT = true;</script>
  </head>
  <body>
    <script src="${CMS_URL}" integrity="${CMS_INTEGRITY}" crossorigin="anonymous"></script>
    <script>CMS.init({ config: ${JSON.stringify({ ...config, load_config_file: false })} });</script>
  </body>
</html>`;

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const port = Number(process.env.PORT ?? 4390);
  createServer((request, response) => {
    if (request.url?.split("?")[0] !== "/admin/index.html") {
      response.writeHead(302, { location: "/admin/index.html" }).end();
      return;
    }
    response.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    response.end(page);
  }).listen(port, "127.0.0.1", () => {
    console.log(`Not editörü: http://localhost:${port}/admin/index.html`);
  });
}
