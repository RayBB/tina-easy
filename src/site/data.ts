/**
 * Data loaders: the site's generated Tina client (through the
 * virtual:tina-easy/site module that tinaEasy() sets up), piped through
 * `requestWithMetadata()` so unsaved edits flow in while a page renders inside
 * the admin, and click-to-edit has its metadata.
 */
import { requestWithMetadata } from "@tinacms/astro/data";
import { blog, client, languages } from "virtual:tina-easy/site";
import { byDate, isPublished, postItem, type PostItem } from "../blog";

/** `primary` marks the document the editor opens first on this page. */
const opts = (primary: boolean) => (primary ? { priority: "primary" as const } : undefined);

export const getPage = (slug: string, primary = true): Promise<any> =>
  requestWithMetadata(client.queries.page({ relativePath: `${slug}.md` }), opts(primary));

/** Site settings as an editable form (header and footer islands). */
export const getSettings = (primary = false): Promise<any> =>
  requestWithMetadata(client.queries.settings({ relativePath: "site.json" }), opts(primary));

/** Site settings as plain data, for pages that only read them. */
export const readSettings = async (): Promise<any> => (await client.queries.settings({ relativePath: "site.json" })).data.settings;

/** The theme as an editable form (the theme island). */
export const getTheme = (primary = false): Promise<any> =>
  requestWithMetadata(client.queries.theme({ relativePath: "theme.json" }), opts(primary));

/** A blog post as an editable form. */
export const getPost = (slug: string, primary = true): Promise<any> =>
  requestWithMetadata(client.queries.post({ relativePath: `${slug}.md` }), opts(primary));

const nodes = (connection: any): any[] => (connection?.edges ?? []).flatMap((edge: any) => (edge?.node ? [edge.node] : []));

export const listPages = async (): Promise<any[]> => nodes((await client.queries.pageConnection({ first: 500 })).data.pageConnection);

/** Page file names, e.g. ["home", "friends"]. */
export const pageSlugs = async (): Promise<string[]> => (await listPages()).map((p) => p._sys.filename);

/** Every blog post, drafts included. Empty when the blog is off. */
export async function listPosts(): Promise<any[]> {
  if (!blog) return [];
  return nodes((await client.queries.postConnection({ first: 500 })).data.postConnection);
}

/** Drafts show (marked) while editing locally, never on the built site. */
export const showPost = (post: any) => import.meta.env.DEV || isPublished(post);

/** The posts to list, newest first, in language `lang` (set only for extra languages). */
export async function postItems(lang?: string): Promise<PostItem[]> {
  return (await listPosts()).filter(showPost).sort(byDate).map((p) => postItem(p, lang));
}

/** The site's main language: the first listed, else Site settings → Language of the site. */
export const mainLanguage = (settings?: any): string => languages[0] ?? settings?.language ?? "en";

/** `lang` when it is an extra language (components then show translations), else undefined. */
export const extraLanguage = (lang: string | undefined, settings?: any): string | undefined =>
  lang && lang !== mainLanguage(settings) ? lang : undefined;

/** Route params for every extra language, for `/[lang]/…` routes. */
export const extraLanguageParams = () => languages.slice(1).map((lang) => ({ params: { lang } }));

/** Which document a page opens for editing: the page itself, or (on /edit-theme, /edit-settings) a global. */
export type EditFocus = "page" | "theme" | "settings";
