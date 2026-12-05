/** /robots.txt: search engines are welcome everywhere but the editor, and pointed at the sitemap. */
import type { APIRoute } from "astro";
import { robotsTxt } from "../../sitemap";

export const GET: APIRoute = ({ site }) => new Response(robotsTxt(site ?? "http://localhost"), { headers: { "content-type": "text/plain; charset=utf-8" } });
