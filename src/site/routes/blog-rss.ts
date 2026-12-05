/** The blog's RSS feed: /blog/rss.xml, and /<lang>/blog/rss.xml for each extra language. */
import type { APIRoute, GetStaticPaths } from "astro";
import { byDate, isPublished, postItem, rssXml } from "../../blog";
import { localHref, tr } from "../../i18n";
import { extraLanguage, extraLanguageParams, listPosts, mainLanguage, readSettings } from "../data";

export const getStaticPaths = (({ routePattern }) => (routePattern.startsWith("/[lang]") ? extraLanguageParams() : [{ params: {} }])) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ params, site }) => {
  const settings = await readSettings();
  const extra = extraLanguage(params.lang, settings);
  const posts = (await listPosts()).filter((p) => isPublished(p)).sort(byDate).slice(0, 50);
  const title = tr(settings?.blog, "title", extra) || "Blog";
  const xml = rssXml({
    title: settings?.businessName ? `${title} · ${settings.businessName}` : title,
    description: tr(settings?.blog, "description", extra),
    site: site ?? "http://localhost",
    link: localHref("/blog", extra),
    self: extra ? `/${extra}/blog/rss.xml` : "/blog/rss.xml",
    language: params.lang ?? mainLanguage(settings),
    items: posts.map((p) => postItem(p, extra)),
  });
  return new Response(xml, { headers: { "content-type": "application/rss+xml; charset=utf-8" } });
};
