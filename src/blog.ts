/**
 * Blog and feeds, framework-free:
 *  - post helpers (which posts are published, their links and dates);
 *  - readFeed(): the latest items of any RSS or Atom feed (Substack, Medium…),
 *    read when the site is built, for the “📰 Post list” element;
 *  - rssXml(): this site's own RSS feed.
 */
import { localHref, tr } from "./i18n";

/** One item in a post list, from this blog or from a feed. */
export interface PostItem {
  title: string;
  href: string;
  date?: string | null;
  summary?: string | null;
  image?: string | null;
  imageAlt?: string | null;
  /** Set on drafts, which are only listed in the editor. */
  draft?: boolean;
}

export const BLOG_BASE = "/blog";

/** Drafts and posts dated in the future stay off the live site. */
export const isPublished = (post: any, now = new Date()) => !post?.draft && (!post?.date || new Date(post.date) <= now);

/** Newest first. */
export const byDate = (a: any, b: any) => new Date(b?.date ?? 0).getTime() - new Date(a?.date ?? 0).getTime();

/** A post (as Tina returns it) as a list item, in language `lang` (set only for extra languages). */
export function postItem(post: any, lang?: string | null): PostItem {
  return {
    title: tr(post, "title", lang) ?? "",
    href: localHref(`${BLOG_BASE}/${post?._sys?.filename ?? ""}`, lang),
    date: post?.date ?? null,
    summary: tr(post, "summary", lang) ?? null,
    image: post?.cover ?? null,
    imageAlt: tr(post, "alt", lang) ?? "",
    draft: !!post?.draft,
  };
}

/** “4 December 2026” in the page's language. */
export function formatDate(date: string | null | undefined, langCode = "en"): string {
  if (!date) return "";
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat(langCode, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(d);
}

/* ---------- Reading other sites' feeds ---------- */

const decode = (s: string) =>
  s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&amp;/g, "&");

const tag = (xml: string, name: string) => {
  const m = xml.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, "i"));
  return m ? decode(m[1]).trim() : "";
};
const attr = (xml: string, name: string, attribute: string) => {
  const m = xml.match(new RegExp(`<${name}\\s[^>]*${attribute}="([^"]*)"`, "i"));
  return m ? decode(m[1]) : "";
};
const plain = (html: string, max = 220) => {
  const text = decode(html.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
  return text.length > max ? `${text.slice(0, max).replace(/\s+\S*$/, "")}…` : text;
};
const safeUrl = (u: string) => (/^https?:\/\//i.test(u) ? u : "");

export interface Feed {
  title: string;
  link: string;
  items: PostItem[];
}

const cache = new Map<string, { at: number; feed: Feed | null }>();

/**
 * The newest items of an RSS or Atom feed. Cached for ten minutes, so editing
 * a page doesn't fetch it on every keystroke. Returns null when the feed can't
 * be read (the element then shows nothing on the site and a note in the editor).
 */
export async function readFeed(url: string): Promise<Feed | null> {
  if (!/^https?:\/\//i.test(url)) return null;
  const hit = cache.get(url);
  if (hit && Date.now() - hit.at < 10 * 60 * 1000) return hit.feed;
  let feed: Feed | null = null;
  try {
    const res = await fetch(url, { headers: { accept: "application/rss+xml, application/atom+xml, application/xml, text/xml" }, signal: AbortSignal.timeout(8000) });
    if (res.ok) feed = parseFeed(await res.text());
  } catch {
    feed = null;
  }
  cache.set(url, { at: Date.now(), feed });
  return feed;
}

export function parseFeed(xml: string): Feed | null {
  const rss = [...xml.matchAll(/<item[\s>][\s\S]*?<\/item>/gi)].map((m) => m[0]);
  const atom = rss.length ? [] : [...xml.matchAll(/<entry[\s>][\s\S]*?<\/entry>/gi)].map((m) => m[0]);
  if (!rss.length && !atom.length) return null;
  const head = xml.split(/<item[\s>]|<entry[\s>]/i)[0];
  const items: PostItem[] = rss.length
    ? rss.map((x) => ({
        title: plain(tag(x, "title"), 200),
        href: safeUrl(tag(x, "link")),
        date: tag(x, "pubDate") || tag(x, "dc:date") || null,
        summary: plain(tag(x, "description") || tag(x, "content:encoded")) || null,
        image: safeUrl(attr(x, "enclosure", "url") || attr(x, "media:content", "url") || attr(x, "media:thumbnail", "url")) || null,
        imageAlt: "",
      }))
    : atom.map((x) => ({
        title: plain(tag(x, "title"), 200),
        href: safeUrl(attr(x, "link", "href")),
        date: tag(x, "published") || tag(x, "updated") || null,
        summary: plain(tag(x, "summary") || tag(x, "content")) || null,
        image: safeUrl(attr(x, "media:thumbnail", "url")) || null,
        imageAlt: "",
      }));
  return {
    title: plain(tag(head, "title"), 120),
    link: safeUrl(tag(head, "link") || attr(head, "link", "href")),
    items: items.filter((i) => i.title && i.href).sort(byDate),
  };
}

/* ---------- This site's RSS feed ---------- */

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export interface RssOptions {
  title: string;
  description?: string | null;
  /** The site's address, e.g. https://example.com */
  site: string | URL;
  /** The blog page, e.g. /blog or /es/blog */
  link: string;
  /** The feed itself, e.g. /blog/rss.xml */
  self: string;
  language?: string;
  items: PostItem[];
}

export function rssXml(o: RssOptions): string {
  const abs = (p: string) => new URL(p, o.site).href;
  const items = o.items
    .map(
      (i) => `    <item>
      <title>${esc(i.title)}</title>
      <link>${esc(abs(i.href))}</link>
      <guid isPermaLink="true">${esc(abs(i.href))}</guid>
${i.date ? `      <pubDate>${new Date(i.date).toUTCString()}</pubDate>\n` : ""}${i.summary ? `      <description>${esc(i.summary)}</description>\n` : ""}${i.image ? `      <enclosure url="${esc(abs(i.image))}" type="image/${/\.png$/i.test(i.image) ? "png" : /\.webp$/i.test(i.image) ? "webp" : "jpeg"}" length="0" />\n` : ""}    </item>`,
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(o.title)}</title>
    <link>${esc(abs(o.link))}</link>
    <description>${esc(o.description || o.title)}</description>
${o.language ? `    <language>${esc(o.language)}</language>\n` : ""}    <atom:link href="${esc(abs(o.self))}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;
}

/** The browser colour: Site settings → Browser colour, else the Theme's page background, else its Background colour. */
export function browserColor(settings: any, theme: any): string | undefined {
  if (settings?.browserColor) return settings.browserColor;
  const bg = theme?.background;
  if ((bg?.type === "color" || bg?.type === "gradient") && bg?.color) return bg.color;
  return theme?.colors?.background || undefined;
}
