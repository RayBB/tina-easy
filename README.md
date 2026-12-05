# Tina Easy

**A tidy, Carrd-style page builder for websites that need more than one page.** Built on [TinaCMS](https://tina.io) and [Astro](https://astro.build): edit right on the page, see changes live, and publish a fast static site.

![A demo site: a pottery studio's home page with a headline, two buttons and a drawing of pots on a shelf](docs/screenshots/site.jpg)

## Why

One-page builders like Carrd get something right: a page is a stack of sections, every control has sensible limits, and whatever you pick still looks good. But a site grows. It needs a second page, a blog, a Spanish version, a sitemap, and its content should live in files you own.

Tina Easy keeps the tidy editing and adds the rest:

- **As many pages as you like**, each built from sections and elements, all sharing one Theme.
- **Edit on the page.** Click any text, image or button in the preview and its field opens. Changes show as you type.
- **Guardrails.** Sliders have limits and a reset, choices are short lists, and anything left on “Auto” follows the Theme. It's hard to make it look bad.
- **Languages.** One layout, the words in pairs: each text field gets a twin per language, and visitors get /es/ pages, a language switcher and a gentle suggestion bar.
- **A blog with RSS**, galleries, slideshows, video, embeds and a header menu, when you want them.
- **Search-engine basics built in:** sitemap, robots.txt, hreflang links, a 404 page, and a “Hide from search engines” switch for test pages.
- **Your content is plain files** (Markdown and JSON in git), and the site is static HTML.

## A quick tour

Click anything in the preview to edit it. Here the headline opens its English and Spanish fields:

![The editor: a sidebar with the headline's English and Spanish text fields, next to the live page](docs/screenshots/editor-click-to-edit.jpg)

A page is a list of sections. Drag to reorder, or add one from seven starters:

![The editor: the page's sections listed in the sidebar, with the page beside it](docs/screenshots/editor-sections.jpg)

The Theme sets colours, fonts, text styles, buttons, cards and the page background (17 patterns), for every page at once. Changes show live:

![The Theme editor: the pattern picker in the sidebar, with the page's background changed to waves](docs/screenshots/theme-patterns.jpg)

The same page in Spanish, with a language switcher and a suggestion bar for visitors whose browser prefers English:

![The Spanish version of the home page, with an EN · ES switcher and a bar offering the English page](docs/screenshots/languages.jpg)

A blog with an RSS feed, in every language of the site:

![The blog page: a title, a description, a Subscribe with RSS link and two post cards](docs/screenshots/blog.jpg)

Galleries open in a lightbox (arrow keys, swipe, Escape):

![A gallery photo open full screen over the page](docs/screenshots/gallery-lightbox.jpg)

The screenshots show a made-up pottery studio, with drawings made for the demo.

## What's in the box

- **Sections**: 1–4 column layouts, alignment, spacing, a line above, reverse on phones, a link name, their own background, Band (edge to edge) or Card style, and Narrower. Seven starters.
- **Elements**: Text (six named styles), Image (with an Appearance panel for fine-tuning one image), Buttons (link, call, text or WhatsApp), List, Divider, Contact icons, Gallery, Slideshow, Map (an interactive map with a circle, e.g. the area served, and named places), Video (YouTube, Vimeo), Embed (a web page or pasted code), Post list (this blog or any RSS feed). Every element has “Show on” (all, desktop, phones, hidden) and scroll-in animations. Sites can add their own.
- **Theme**: colours, fonts, text styles, buttons, image frames, cards, contact icons, layout, and a page background (colour, gradient or photo, plus a pattern).
- **Site settings**: name and icon, header menu (sticky or not), footer links and text, contact links, languages, blog, browser colour, visitor statistics (GoatCounter, Google Analytics).
- **Pages and posts**: “Search & sharing” (title, description, social image) and “Hide from search engines”.

## Status

Young and used on a few small sites. The version is below 1.0: content stays compatible between minor versions (see [Rules for changes](#rules-for-changes)), but the setup API may still change. The [changelog](CHANGELOG.md) lists every change and how to upgrade.

## Install

Tina Easy isn't on npm yet. Depend on it through git:

```json
"dependencies": { "tina-easy": "github:RayBB/tina-easy#v0.8.3" }
```

Peer dependencies: `astro` 6, `@tinacms/astro` 0.8+, `tinacms` 3.15+, `react` (admin build only). Live editing needs an Astro adapter for the one on-demand route (the Node adapter works locally).

## Set up a site

**1. What the site switches on** (`src/easy/site.config.ts`):

```ts
export const languages: string[] = []; // main language first, e.g. ["en", "es"]; empty = one language
export const blog = false;
```

**2. Tina schema** (`tina/config.ts`):

```ts
import { easyCollections } from "tina-easy/tina";
import { blog, languages } from "../src/easy/site.config";

schema: { collections: [...easyCollections({ languages, blog })] }
```

Options: `easyCollections({ languages, blog, translate, pages: { path, extraElements }, theme: { path, previewPath }, settings: { path, previewPath } })`. Defaults: content in `src/content/{pages,theme,settings,posts}`, previews at `/edit-theme` and `/edit-settings`.

**3. Astro integration** (`astro.config.mjs`):

```js
import tinaEasy from "tina-easy/astro";
import { blog, languages } from "./src/easy/site.config.ts";

integrations: [tina(), tinaEasy({ languages, blog })]
```

That's the whole site. Tina Easy serves every route from the content:

| Route | What |
|---|---|
| `/`, `/<page>` | the pages (`home` is /) |
| `/<lang>/`, `/<lang>/<page>` | each extra language |
| `/blog`, `/blog/<post>`, `/blog/rss.xml` | the blog, when on (and under each extra language) |
| `/404.html` | a page called `404` in Pages, else a short “Page not found” in the visitor's language |
| `/sitemap.xml`, `/robots.txt` | every page, language and published post for search engines; the editor is kept out |
| `/edit-theme`, `/edit-settings` | the editor's previews for the Theme and Site settings |
| `/tina-island/<name>` | the live-editing endpoint (on demand, so the site needs an adapter) |

`tinaEasy` options: `elements` (a site's own element components, see below), `languages`, `blog`, `client` (the generated Tina client, default `tina/__generated__/client`), `images` (see below). The layout also takes a `head` slot. A site that needs its own route can still add files in `src/pages`; avoid the paths above.

When building several sites on one machine while another site's `tinacms dev` is running, pass separate ports: `npx tinacms build --local --skip-cloud-checks --port 4002 --datalayer-port 9001 -c "astro build"`. Otherwise the build queries the other site's GraphQL server (default port 4001) and fails, e.g. “Cannot query field …_es”.

## Smaller images on Cloudflare

Set `images: "cloudflare"` and pictures go through [Cloudflare's image resizing](https://developers.cloudflare.com/images/transform-images/): each picture comes in a few widths, the browser picks the one that fits the screen, and browsers that take AVIF or WebP get those. Editors upload pictures as usual.

It needs the site on its own domain on Cloudflare, with **Images → Transformations** turned on for that domain (the free plan includes 5,000 different resized pictures a month). It does nothing in `astro dev` or the editor's live previews, and leaves SVG and GIF files and pictures from other sites alone. Resizing doesn't work on a `*.workers.dev` address; there, and wherever it isn't turned on, pictures fall back to the uploaded files.

On Cloudflare Workers, also set the adapter's `prerenderEnvironment: "node"`, so built pages use the site's own picture addresses (`/uploads/…`) and the content of the commit being built.

## Pictures load without the page jumping

Every built page gives its pictures their width and height (read from the files in `public/` during `astro build`), so the browser keeps their space before they arrive. Pictures in a page's first section load straight away, the first of them with high priority, because it is usually the biggest thing on screen as the page opens (Google's Largest Contentful Paint). Pictures further down still wait until the visitor scrolls near them.

## Maps

The **🗺 Map** element shows an interactive map: [MapLibre](https://maplibre.org) with [OpenFreeMap](https://openfreemap.org)'s tiles, which are free, need no key and set no cookies. Editors give the centre as latitude, longitude (copied from Google Maps), a zoom, an optional circle (miles or kilometres) and places to mark. The map library loads from unpkg only when a map comes near the screen. Visitors scroll past it as usual; two fingers on phones, or Ctrl/⌘ and the scroll wheel, move the map. Search engines can't read a map, so keep the places in the page's text too.

## Business details for search engines

**Site settings → Business details (for Google)** describes the business to search engines and maps: its kind, town (and street, if customers visit), areas served, opening hours and other pages about it. With **Tell search engines about the business** on, the home page carries it as [schema.org](https://schema.org/LocalBusiness) data (JSON-LD), which [Google reads for local businesses](https://developers.google.com/search/docs/appearance/structured-data/local-business). Visitors don't see it. The phone number comes from Site settings, the description from the home page's Google description unless one is given, and social links in Contact links are listed as the business's other pages. Keep it the same as the business's Google profile.

## Languages

A site can have several languages: one page, one layout, the words in pairs.

1. List them, main language first, in `src/easy/site.config.ts`, e.g. `["en", "es"]`. An empty list means a one-language site; nothing changes.
2. It reaches the schema and the routes through `easyCollections({ languages })` and `tinaEasy({ languages })`.
3. Nothing else: the main language is served at /, each other one at /<code>/ (e.g. /es/<page>).

Every text field visitors read (text, alt, label, title, description, footerText, quote, caption) gets a twin per extra language, named `<field>_<code>` (text_es), shown right below it in the editor: “Text — English”, “Text — Español”. Layout, images and settings are stored once, and untranslated fields fall back to the main language. In the editor, a “Preview in EN · ES” pill (bottom right of the preview) switches the preview language: clicking text on the Spanish preview opens its “— Español” field, and edits show live. Each page lists its other-language versions for search engines (`hreflang`) and sets `<html lang>`.

Visitors get a language switcher in a corner of every page (Site settings → Language switcher: top right, top left or hidden): with two languages a pill that toggles between them, with three or more a small menu. And, with Site settings → “Suggest the visitor's language” on, a small bar in their language when the browser prefers one the site has. It never redirects and remembers the choice.

Custom elements: any field with a translatable name gets twins automatically (`easyCollections({ translate: [...] })` adds more names). Read the twin with `tr(el, "quote", lang)` and point the editor at it with `trName("quote", lang)`; the component also receives `alternates`. Helpers come from `"tina-easy"`: `tr`, `trName`, `pageAlternates`, `pageHref`, `localHref`, `languageNames`.

## Blog

In `src/easy/site.config.ts`, set `blog = true`. That's all: the editor gets “Blog posts”, and the site gets the routes.

Posts live in `src/content/posts` and appear at /blog/<file name>, newest first, with an RSS feed at /blog/rss.xml. Drafts and posts dated in the future show only in the editor. Site settings → Blog sets the title, description and look. The 📰 Post list element shows the newest posts on any page, or the newest items of another site's RSS feed. To turn the blog off, set `blog = false`; the posts stay in the folder.

## Add your own element

1. A Tina template, using Tina Easy's helpers so the controls match:

   ```ts
   import { toggle, alignOptions } from "tina-easy/tina";
   export const quoteElement = { name: "quote", label: "❝ Quote", fields: [/* … */] };
   ```

2. Register it: `easyCollections({ pages: { extraElements: [quoteElement] } })`.
3. Give it a component: `tinaEasy({ elements: { quote: "./src/easy/Quote.astro" } })`. The component gets `{ el, phoneDial, links, lang, alternates, posts, priority }` (`lang` is set on pages in an extra language; `priority` says how soon a picture in it should load, see `loadingAttrs` in images.ts). Style it with the theme's CSS variables (`--easy-accent`, `.easy-text--subheading`, …) and it follows the Theme.

The same `elements` option replaces a built-in: `tinaEasy({ elements: { image: "./src/easy/MyImage.astro" } })`.

## Rules for changes

Field names are stored in every site's content files, so they're an API:

- Add fields and options freely.
- Don't rename or remove a field or option value in a minor release. If it must happen, bump the major version and ship a migration script.
- Keep the element list small. New looks belong in theme styles and section starters, not new element types.

## Credits

Icons: [Tabler Icons](https://tabler.io/icons) (MIT). Patterns and the demo drawings are original to Tina Easy. Tina Easy isn't affiliated with Carrd or TinaCMS.

## License

[MIT](LICENSE).
