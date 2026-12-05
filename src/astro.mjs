/**
 * Astro integration for tina-easy.
 *
 *   import tinaEasy from "tina-easy/astro";
 *   import { languages, blog } from "./src/easy/site.config.ts";
 *   integrations: [tina(), tinaEasy({ languages, blog, elements: { quote: "./src/easy/Quote.astro" } })]
 *
 * Tina Easy serves the whole site from the content: / and every page, the
 * pages in each extra language (/es/…), the blog when on, /404.html,
 * /sitemap.xml, /robots.txt, the editor previews (/edit-theme,
 * /edit-settings) and the live-editing endpoint (/tina-island/…). A site
 * holds its content, its Tina and Astro config, and its own elements.
 *
 * `elements` replaces a built-in element's component, or adds the component for
 * a custom element template (see `extraElements` in tina-easy/tina).
 * Paths are relative to the project root. Every element component receives
 * `{ el, phoneDial, links, lang, alternates, posts, priority }` (lang is set on pages in an extra
 * language; see i18n.ts).
 *
 * Plain JavaScript on purpose: Astro loads this file while reading
 * astro.config.mjs, before any TypeScript tooling is set up.
 */
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { imageMetadata } from "astro/assets/utils";

const VIRTUAL_ID = "virtual:tina-easy/elements";
const RESOLVED_ID = "\0" + VIRTUAL_ID;
const SITE_ID = "virtual:tina-easy/site";
const RESOLVED_SITE_ID = "\0" + SITE_ID;

const builtIn = {
  text: "Text",
  image: "Image",
  buttons: "Buttons",
  list: "List",
  divider: "Divider",
  contact: "Contact",
  posts: "Posts",
  video: "Video",
  embed: "Embed",
  gallery: "Gallery",
  slideshow: "Slideshow",
  map: "Map",
};

/**
 * `languages`: the site's languages, main language first (e.g. ["en", "es"]);
 * empty or left out for one language. Pass the same list to easyCollections().
 *
 * `blog`: true serves the blog at /blog, /blog/<post> and /blog/rss.xml (and
 * /<lang>/blog… for each extra language). Pass the same to easyCollections().
 *
 * `client`: where the site's generated Tina client is, from the project root.
 * Default: tina/__generated__/client.
 *
 * `images`: "cloudflare" serves pictures through Cloudflare's image resizing:
 * a few sizes per picture, AVIF/WebP for browsers that take them. Needs the
 * site on its own domain on Cloudflare, with Images → Transformations turned
 * on for it (see images.ts). Default: off, pictures as uploaded.
 *
 * @param {{ elements?: Record<string, string>, languages?: string[], blog?: boolean, client?: string, images?: "cloudflare" }} [options]
 */
/**
 * Width and height of every picture in the site's public folder, keyed by its
 * address ("/uploads/a.jpg"), so <img> tags can carry them and the page
 * doesn't jump as pictures load. A picture turned by its EXIF orientation is
 * measured the way browsers show it.
 *
 * @param {string} publicDir
 * @returns {Promise<Record<string, [number, number]>>}
 */
async function pictureSizes(publicDir) {
  /** @type {Record<string, [number, number]>} */
  const sizes = {};
  let entries;
  try {
    entries = await readdir(publicDir, { recursive: true, withFileTypes: true });
  } catch {
    return sizes;
  }
  for (const entry of entries) {
    if (!entry.isFile() || !/\.(jpe?g|png|webp|avif|gif|svg)$/i.test(entry.name)) continue;
    const file = path.join(entry.parentPath, entry.name);
    const address = "/" + path.relative(publicDir, file).split(path.sep).join("/");
    if (address.startsWith("/admin/")) continue;
    try {
      const m = await imageMetadata(await readFile(file), address);
      if (!m.width || !m.height) continue;
      const turned = (m.orientation ?? 1) >= 5;
      sizes[address] = turned ? [m.height, m.width] : [m.width, m.height];
    } catch {
      // Not a picture Astro can measure: it just goes without a size.
    }
  }
  return sizes;
}

export default function tinaEasy(options = {}) {
  return {
    name: "tina-easy",
    hooks: {
      "astro:config:setup": async ({ config, command, updateConfig, injectRoute }) => {
        const root = fileURLToPath(config.root);
        const here = path.dirname(fileURLToPath(import.meta.url));
        /** @type {Record<string, string>} */
        const components = {};
        for (const [name, file] of Object.entries(builtIn)) {
          components[name] = path.join(here, "components", "elements", `${file}.astro`);
        }
        for (const [name, file] of Object.entries(options.elements ?? {})) {
          components[name] = path.resolve(root, file);
        }
        const names = Object.keys(components);
        const code =
          names.map((n, i) => `import E${i} from ${JSON.stringify(components[n])};`).join("\n") +
          `\nexport default { ${names.map((n, i) => `${JSON.stringify(n)}: E${i}`).join(", ")} };\n`;

        const route = (pattern, file) => injectRoute({ pattern, entrypoint: path.join(here, "site", "routes", file) });
        route("/", "index.astro");
        route("/[slug]", "page.astro");
        route("/[lang]/[...slug]", "lang-page.astro");
        route("/edit-theme", "edit-theme.astro");
        route("/edit-settings", "edit-settings.astro");
        route("/tina-island/[name]", "island.ts");
        route("/404", "not-found.astro");
        route("/sitemap.xml", "sitemap.xml.ts");
        route("/robots.txt", "robots.txt.ts");
        const blog = !!options.blog;
        if (blog) {
          for (const prefix of ["", "/[lang]"]) {
            route(`${prefix}/blog`, "blog-index.astro");
            route(`${prefix}/blog/[slug]`, "blog-post.astro");
            route(`${prefix}/blog/rss.xml`, "blog-rss.ts");
          }
        }
        const client = path.resolve(root, options.client ?? "tina/__generated__/client");
        const siteCode =
          `export { default as client } from ${JSON.stringify(client)};\n` +
          `export const languages = ${JSON.stringify(options.languages ?? [])};\n` +
          `export const blog = ${JSON.stringify(blog)};\n` +
          // Resized pictures only in `astro build`: `astro dev` has no /cdn-cgi/image.
          `export const images = ${JSON.stringify(options.images === "cloudflare" && command === "build" ? "cloudflare" : null)};\n` +
          // Measured once per build. Left empty in `astro dev`, where pictures
          // uploaded while editing would be missing or out of date.
          `export const imageSizes = ${JSON.stringify(command === "build" ? await pictureSizes(fileURLToPath(config.publicDir)) : {})};\n`;

        updateConfig({
          vite: {
            plugins: [
              {
                name: "tina-easy:elements",
                resolveId: (id) => (id === VIRTUAL_ID ? RESOLVED_ID : id === SITE_ID ? RESOLVED_SITE_ID : undefined),
                load: (id) => (id === RESOLVED_ID ? code : id === RESOLVED_SITE_ID ? siteCode : undefined),
              },
            ],
            // Ship .astro/.ts source through Vite instead of Node.
            ssr: { noExternal: ["tina-easy"] },
          },
        });
      },
    },
  };
}
