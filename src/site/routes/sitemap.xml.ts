/** /sitemap.xml: every page, in every language, and the blog's published posts. */
import type { APIRoute } from "astro";
import { blog, languages } from "virtual:tina-easy/site";
import { isPublished } from "../../blog";
import { pageHref, pathAlternates } from "../../i18n";
import { sitemapXml, type SitemapEntry } from "../../sitemap";
import { listPages, listPosts, mainLanguage, readSettings } from "../data";

export const GET: APIRoute = async ({ site }) => {
  const main = mainLanguage(await readSettings());
  const versions = (path: string) => (languages.length > 1 ? pathAlternates(path, languages) : [{ href: path }]);
  // Pages and posts with “Hide from search engines” on are left out.
  const entries: SitemapEntry[] = (await listPages())
    .filter((p) => !p.seo?.hideFromSearch)
    .map((p) => p._sys.filename as string)
    .filter((slug) => slug !== "404")
    .sort((a, b) => (a === "home" ? -1 : b === "home" ? 1 : a.localeCompare(b)))
    .map((slug) => ({ versions: versions(pageHref(slug, main, main)) }));
  if (blog) {
    const posts = (await listPosts()).filter((p) => isPublished(p) && !p.hideFromSearch);
    entries.push({ versions: versions("/blog") });
    for (const p of posts) entries.push({ versions: versions(`/blog/${p._sys.filename}`), lastmod: p.date });
  }
  return new Response(sitemapXml(entries, site ?? "http://localhost"), { headers: { "content-type": "application/xml; charset=utf-8" } });
};
