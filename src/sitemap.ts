/**
 * sitemap.xml and robots.txt, framework-free. Search engines read the sitemap
 * to find every page; with several languages each page lists its other
 * versions (hreflang), so Google shows Spanish speakers the /es/ page.
 */

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export interface SitemapEntry {
  /** The page in each language: the first is the main language. One item on one-language sites. */
  versions: { code?: string; href: string }[];
  /** Last change, e.g. a post's date. */
  lastmod?: string | null;
}

export function sitemapXml(entries: SitemapEntry[], site: string | URL): string {
  const abs = (p: string) => new URL(p, site).href;
  const urls = entries.flatMap((e) => {
    const lastmod = e.lastmod && !Number.isNaN(new Date(e.lastmod).getTime()) ? `\n    <lastmod>${new Date(e.lastmod).toISOString().slice(0, 10)}</lastmod>` : "";
    const links =
      e.versions.length > 1
        ? [...e.versions.map((v) => `\n    <xhtml:link rel="alternate" hreflang="${esc(v.code ?? "")}" href="${esc(abs(v.href))}" />`), `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${esc(abs(e.versions[0].href))}" />`].join("")
        : "";
    return e.versions.map((v) => `  <url>\n    <loc>${esc(abs(v.href))}</loc>${lastmod}${links}\n  </url>`);
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join("\n")}
</urlset>
`;
}

/** Lets search engines in everywhere except the editor, and points them at the sitemap. */
export const robotsTxt = (site: string | URL) => `User-agent: *
Disallow: /admin/
Disallow: /tina-island/

Sitemap: ${new URL("/sitemap.xml", site).href}
`;
