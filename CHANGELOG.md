# Changelog

Tina Easy was called tina-page-kit until 0.6.0. Entries before 0.6.0 use the old names.

Versions follow [semantic versioning](https://semver.org). Field names in the schema are stored in sites' content, so renaming or removing one is a breaking (major) change.

## 0.10.0 (2026-12-05)

### Added

- **🗺 Map** element (`map`): an interactive map (MapLibre with OpenFreeMap's free tiles; Colourful, Light or Dark) with a centre and zoom, an optional circle around the centre in miles or kilometres (theme accent or its own colour, dashed or solid), and named places with dots. The map library loads only when the map comes near the screen; the page scrolls past it (two fingers or Ctrl/⌘+scroll move the map); on small screens it zooms out so the circle fits. First version.

## 0.9.0 (2026-12-05)

### Added

- **Site settings → Business details (for Google)** (`business`): kind of business, address (the street can stay empty for businesses that go to their customers), areas served, opening hours, price range, year founded, email and other pages about the business. When switched on, the home page carries it as schema.org JSON-LD (`LocalBusiness` or the kind chosen) for search engines and maps. Not shown to visitors.
- Pictures carry their `width` and `height`, measured from the files in `public/` during `astro build`, so the page no longer jumps as they load.
- Pictures in a page's first section load straight away, and the first one with `fetchpriority="high"`; a post's cover picture too. Pictures further down still load lazily. Element components receive a `priority` prop (`"high"`, `"eager"` or undefined) for this.

### Changed

- `img` elements get `height: auto` in `easy.css`, so a picture with width and height attributes keeps its shape wherever only its width is set. A site's own CSS that sizes pictures by width alone keeps working.

## 0.8.3 (2026-12-05)

- Phones: a new header layout. The site name splits into even lines next to the language switch (top right), and the menu gets its own strip under a thin line, in small capitals, with the current page underlined under the word. Links that don't fit scroll sideways.

## 0.8.2 (2026-12-05)

- Phones: the language switch in the header stays top right next to the site name (a long name wraps beside it) instead of dropping to its own line, and the menu sits just under the name.

## 0.8.1 (2026-12-05)

### Fixed

- The document background (`html` and `body`) now uses the Theme's page background colour instead of the card colour. Browsers that tint their tab or address bar from the page (Safari, some Android browsers) and the overscroll area now match the site; a colour or gradient background no longer shows white around the page.

## 0.8.0 (2026-12-05)

### Added

- Section setting **Alignment on phones** (`alignOnPhones`: same, left, center or right): e.g. text on the left on big screens and centred on phones, as Carrd does.

## 0.7.1 (2026-12-05)

### Fixed

- With `images: "cloudflare"`, a picture falls back to the uploaded file when resizing isn't available (a `*.workers.dev` address, Transformations off) instead of showing as broken.

## 0.7.0 (2026-12-05)

### Added

- `images: "cloudflare"` option: pictures in image elements, galleries, slideshows, post covers and post cards get a srcset of Cloudflare-resized versions (AVIF/WebP where the browser takes them). Only in `astro build`; off by default. The gallery's photo viewer opens the largest version.

## 0.6.1 (2026-12-05)

### Fixed

- Canonical, social and language links used the built file's name on sites that set Astro's `build.format: "file"` (`/friends.html`, `/index.html`). They now use the clean address (`/friends`, `/`).

## 0.6.0 (2026-12-05)

Renamed to **Tina Easy**. Breaking for site setup, not for content: content files don't change.

### Changed

- Package: `tina-page-kit` → `tina-easy` (imports `tina-easy`, `tina-easy/tina`, `tina-easy/astro`).
- Setup functions: `kitCollections` → `easyCollections`, `pageKit` → `tinaEasy` (the default export of `tina-easy/astro`), `KitOptions` → `EasyOptions`.
- Class names and CSS variables: `kit-…` → `easy-…`, `--kit-…` → `--easy-…` (e.g. `--easy-accent`, `.easy-text--subheading`). A site's own element styles need the same change.
- The stylesheet: `kit.css` → `easy.css`.
- A site's own folder: `src/kit/` → `src/easy/` (site.config.ts and its own elements), by convention.

### Upgrading a site from 0.5.0

1. In `package.json`, depend on `tina-easy` instead of `tina-page-kit`.
2. Move `src/kit/` to `src/easy/`, and update the paths in `tina/config.ts` and `astro.config.mjs`.
3. Replace `tina-page-kit` with `tina-easy`, `kitCollections` with `easyCollections`, `pageKit` with `tinaEasy`, `--kit-` with `--easy-` and `kit-` class names with `easy-` in the site's own files.

## 0.5.0 (2026-12-05)

The kit now serves the whole site: a site is its content, its config files and its own elements. Breaking for site setup (not for content): see “Upgrading”.

### Added

- `pageKit()` serves every route from the content: /, /<page>, /<lang>/…, the blog (when on), /edit-theme, /edit-settings and /tina-island/<name>. The layout, data loaders and island registry moved into the kit (`src/site/`). The site's generated Tina client reaches them through a virtual module (`pageKit({ client })` if it isn't at `tina/__generated__/client`).
- /sitemap.xml: every page, in every language with hreflang links between versions, the blog page and published posts (with their dates). Drafts, future posts and the 404 page are left out.
- /robots.txt: lets search engines in everywhere except /admin/ and /tina-island/, and points them at the sitemap.
- /404.html: a page called “404” in Pages, when there is one, else a short “Page not found” card with a link home, in the visitor's language (from the /es/… address). Never indexed.
- Pages (Search & sharing) and blog posts: “Hide from search engines”. Leaves the page or post out of the sitemap and adds `noindex`; it still works for anyone with the link (and a hidden post still shows on the blog and in RSS). For test pages.
- README with screenshots of a made-up demo site (`docs/screenshots/`).
- Base layout: a `head` slot; `noindex`. The page title falls back to the page title alone when Site settings has no name (it used to fall back to a fixed site name).

### Fixed

- Gallery lightbox: drawings (SVG files) opened tiny, because they have no size of their own. They now get the room a photo would.
- Post list cards: two or three cards fill the row instead of leaving an empty column.

### Changed

- `pageKit({ blog })` takes true/false instead of the site's blog folder; `pageKit({ languages })` is new.

### Upgrading a site from 0.4.0

1. Delete `src/lib/`, `src/layouts/`, `src/components/`, `src/pages/` and `src/blog/` (unless a page there is the site's own).
2. In `astro.config.mjs`: `import { blog, languages } from "./src/kit/site.config.ts"` and `pageKit({ languages, blog, elements: { … } })`.

## 0.4.0 (2026-12-05)

New elements, a header, a blog with RSS, and a browser colour. All new fields are optional; sites without them render as before (rebuilt unchanged apart from the new `theme-color` tag). First used by a bilingual personal site.

### Added

- Elements: 🎬 Video (YouTube or Vimeo address; ratio, width, alignment, autoplay muted), 🧩 Embed (a web page by address, or pasted HTML code; height in rem), 🖼 Gallery (columns on desktop and phones, shape, gap, rounded, captions, a lightbox with arrows, arrow keys, Escape and swipe), 🎞 Slideshow (height, cover / contain, autoplay and interval, arrows, dots, rounded).
- Element: 📰 Post list. Shows this site's newest blog posts, or the newest items of any RSS or Atom feed (Substack, Medium, a podcast…): number of items, look List / Cards, date and summary on or off, an optional “See all” link. Feeds are read when the page is built and cached for ten minutes in the editor; a feed that can't be read shows nothing on the site and a note in the editor.
- Blog (optional): `kitCollections({ blog: true })` adds a “Blog posts” collection (title, date, draft, cover image and its description, summary, tags, rich-text body) and Site settings → Blog (title, description, look Card / Plain). `pageKit({ blog: "./src/blog" })` adds the routes /blog, /blog/<post> and /blog/rss.xml, and the same under each extra language (/es/blog…). Drafts and future-dated posts show only in the editor. Post text has language twins like pages.
- RSS: the blog's feed per language at /blog/rss.xml (/es/blog/rss.xml), linked from the blog page and announced in every page's `<head>` so feed readers find it.
- Site settings → Header: name or logo, menu links, style Plain / Bar, “Stay at the top when scrolling”. With the header on, the language switcher moves into it and the page's “← Home” link is hidden. Site settings → Footer links: a menu above the footer text. Menu labels have language twins; links to /page get the language prefix.
- Site settings → Browser colour (`<meta name="theme-color">`, the colour of the phone browser's bar). Empty: the Theme's page background colour, else its Background colour.
- New helpers from “tina-page-kit”: `readFeed`, `parseFeed`, `rssXml`, `postItem`, `isPublished`, `byDate`, `formatDate`, `browserColor`, `pathAlternates`. Element components also receive `posts` (this blog's items in the page's language).

### Changed

- The site's languages and the blog switch live in `src/kit/site.config.ts` (`languages`, `blog`), which replaces `src/kit/languages.ts`.
- Site glue: `data.ts` adds `getPost`, `listPosts`, `showPost`, `postItems`; `islands.ts` adds `post` and `header` islands and passes `posts` to pages; `Base.astro` renders the header island, the theme colour and the RSS link; new `src/blog/` (index, post, rss.xml).

### Notes

- Embed → Code runs whatever HTML is pasted, scripts included. Only paste code from services you trust.
- Element fields shared between templates must have the same type in Tina, which is why the Embed and Slideshow heights are `frameHeight` and `slideHeight` (Image's `height` is a text choice).

## 0.3.0 (2026-12-05)

Languages: one page, one layout, the words in pairs. First used by a bilingual personal site (English + Spanish). A site with one language, or none listed, is unchanged; Site settings → Language of the site still sets `<html lang>`.

### Added

- Languages: a site lists its languages, main language first (e.g. ["en", "es"]) in `src/kit/languages.ts`, and passes the list to `kitCollections({ languages })`. The main language is served at /, each other one at /<code>/ (e.g. /es/<page>), through a new route, `src/pages/[lang]/[...slug].astro`. An empty list means a one-language site.
- Every text field visitors read (text, alt, label, title, description, footerText, quote, caption) gets a twin per extra language, named `<field>_<code>` (text → text_es), shown right below it in the editor: “Text — English”, “Text — Español”. Works for a site's own elements by field name; `kitCollections({ translate: [...] })` adds more names. Layout, images and settings are stored once.
- Untranslated fields fall back to the main language, and links to /page in buttons and linked images get the language prefix on extra-language pages (localHref).
- Site settings → “Language switcher”, in the top-right (default) or top-left corner of every page, or Hidden. With two languages it is one “EN · ES” pill that switches to the other language wherever it is clicked; with three or more, a small menu (“ES ▾” opens English, Español, Português…). The current language is filled with the accent colour and is never a link. “Keep the switcher visible when scrolling” is off by default, so it scrolls away.
- Site settings → “Suggest the visitor's language” (only with several languages): when the visitor's browser prefers another language the site has, a small bar in that language offers the page (“Esta página también está disponible en español. Ver en español”). Never redirects; remembers the choice in localStorage, also when the switcher is used; never in the editor.
- In the editor, a “Preview in EN · ES” pill (bottom right of the preview) switches the preview language: clicking text on the Spanish preview opens its “— Español” field, and edits show live.
- Each page lists its other-language versions for search engines (`<link rel="alternate" hreflang>`, plus x-default) and sets `<html lang>` per page.
- Element components also receive `lang` (set only on pages in an extra language) and `alternates`. New helpers from “tina-page-kit”: `tr(obj, name, lang)`, `trName(name, lang)`, `pageAlternates`, `pageHref`, `localHref`, `languageNames`; a site's own elements read translations with `tr`/`trName` (see the site's `src/kit/Quote.astro`).
- Site glue: `src/kit/languages.ts` (new), `PageView` takes `lang`, island params carry `lang`, `Base` takes lang/extra/alternates and renders the new `LanguageBar` component, plus the new `[lang]` route.

### Notes

- When building several sites on one machine while another site's `tinacms dev` is running, pass separate ports: `npx tinacms build --local --skip-cloud-checks --port 4002 --datalayer-port 9001 -c "astro build"`. Otherwise the build queries the other site's GraphQL server (default port 4001) and fails, e.g. “Cannot query field …_es”.

## 0.2.0 (2026-12-04)

All new fields are optional and default to the 0.1.0 look, so 0.1.0 content renders unchanged (non-breaking). Tested by rebuilding two sites first made with Carrd, with the kit only, no custom elements.

### Added

- Sections: Style — Band (edge to edge, as before) or Card (a box floating on the page background); Narrower (about three-quarters of the page width, centred); two starters, “Card: heading + text” and “Card: profile (photo, name, links)”. Section labels show “▢ card”, and image-only sections are labelled by their image.
- Theme → Cards: card colour (empty = Background colour), border colour (empty = no border) and thickness, rounded corners, shadow strength, shadow style Soft / Hard (offset), space inside, Line between cards (a vertical connector between consecutive cards).
- Theme → Contact icons: shape Plain / Circle / Square, colour Brand / Text / Muted / Accent, size S / M / L. Brand is each service's own colour; X, TikTok, Threads and GitHub follow the theme text colour.
- Theme → Layout: Centre on screen (one-screen pages sit in the middle of the window) and Fade in (gentle fade on load; never in the editor or with reduced motion).
- Images: Circle style, and a Height choice (Natural / S / M / L / XL) — a circle's size comes from the Height choice, its border from the image frame colour and thickness.
- Images: an Appearance panel fine-tunes one image: width, “Edge to edge”, height and “Height on phones” (rem), crop focus (which part stays in view, nine positions), alignment, rounded corners, border colour / thickness / style (solid, dashed, dotted, double), space inside the border, shadow strength, shadow style Soft / Hard, shadow colour. Anything left on Auto follows the image's Style and the Theme.
- Images: “Make harder to copy” turns off right-click and dragging. It can't stop screenshots.
- Every element (Text, Image, Buttons, List, Contact icons): Animation when it scrolls into view — fade in, fade up / down, in from the left / right, zoom in, blur in — with duration and delay; images add hover effects (zoom, grow, brighten, dim, black and white → colour). Plays on the live site only, never in the editor, and not for visitors who turn motion off.
- Every element, Divider included: “Show on” — All / Desktop / Phones / Hidden. Hidden keeps the element in the editor (faded, dashed outline) but leaves it off the site.
- Buttons: “When clicked” per button — Link / Call / Text / WhatsApp — and a “Phone number” field for Call, Text and WhatsApp (empty uses the Site settings phone). Older content with tel: / sms: links keeps working.
- Sliders can be optional: while empty they show “Auto” and ↺ clears them back to Auto (Slider `emptyLabel` option), so the value keeps following the Theme.
- Big text (Title, Heading) now shrinks inside narrow columns, so long words don't break mid-word.
- Site settings: contact kinds WhatsApp (empty address uses the phone number, as a wa.me link), LinkedIn, Substack, Threads, Bluesky, Pinterest, GitHub; “Business or site name” label; Hide footer; Language of the site (sets `<html lang>`); Visitor statistics (GoatCounter code, Google Analytics ID), rendered by the new `Analytics` component in production builds, on real pages only (never /edit-theme or /edit-settings).
- Fonts: Work Sans and Arimo.
- “☎ Contact icons” elements hold their own links: click an icon on the page to edit that link, or use + to add one. An element with no links still shows Site settings → Contact links (so the footer and older content work as before).
- Site settings: Site icon (favicon), used for the browser tab and phone home screens.

### Fixed

- A framed image with corner rounding set to 0 now has a square border too. The frame used to stay slightly rounded by the size of the gap inside it.
- Analytics now check `import.meta.env.MODE === "production"`: `tinacms build` runs Astro with NODE_ENV=development, which made PROD false, so the old analytics were never in the built site.

## 0.1.0 (2026-12-04)

First version, extracted from a small business site.

- Pages collection: sections with five starters, seven element types, custom elements through `extraElements`.
- Theme collection: colours, fonts, six text styles, buttons, image frames, layout, page background with 17 patterns.
- Site settings collection: business name, phone number, contact links, footer text.
- Sidebar controls: bounded slider with reset, pattern picker with live thumbnails.
- Astro integration `tina-page-kit/astro` with element overrides.
- Components: `Sections`, `ThemeStyle`, `Footer`; styles in `kit.css`.
