/**
 * Island registry: every editable region the Tina bridge re-renders while
 * someone edits. Each entry maps /tina-island/<name> to a fetcher, a component
 * and its wrapper.
 */
import type { IslandRegistry } from "@tinacms/astro/experimental";
import { languages } from "virtual:tina-easy/site";
import Footer from "../components/Footer.astro";
import Header from "../components/Header.astro";
import PostBody from "../components/PostBody.astro";
import ThemeStyle from "../components/ThemeStyle.astro";
import PageBody from "./PageBody.astro";
import { pageAlternates, pathAlternates, tr } from "../i18n";
import { getPage, getPost, getSettings, getTheme, mainLanguage, postItems, readSettings } from "./data";

/** `lang` from the island's params: set only on pages in an extra language. */
const langOf = (params: URLSearchParams) => params.get("lang") || undefined;

export const islands: IslandRegistry = {
  theme: {
    fetch: () => getTheme(),
    component: ThemeStyle,
    wrapper: { tag: "div", className: "easy-theme" },
    propsFromData: (data: any) => ({ theme: data.data?.theme }),
  },
  page: {
    fetch: async (_request, params) => {
      // On /edit-theme and /edit-settings the page is only a preview, not the document being edited.
      const pageIsEdited = (params.get("focus") ?? "page") === "page";
      const slug = params.get("slug") ?? "home";
      const lang = langOf(params);
      const [page, settings, posts] = await Promise.all([getPage(slug, pageIsEdited), readSettings(), postItems(lang)]);
      return { ...page, settings, lang, posts, alternates: pageAlternates(slug, languages, lang ?? languages[0]) };
    },
    component: PageBody,
    wrapper: { tag: "main", className: "easy-page" },
    propsFromData: (d: any) => ({ data: d.data?.page, settings: d.settings, lang: d.lang, alternates: d.alternates, posts: d.posts }),
  },
  post: {
    fetch: async (_request, params) => {
      const lang = langOf(params);
      const [post, settings] = await Promise.all([getPost(params.get("slug") ?? ""), readSettings()]);
      return { ...post, lang, blogTitle: tr(settings?.blog, "title", lang) || "Blog", card: settings?.blog?.look !== "plain", locale: lang ?? mainLanguage(settings) };
    },
    component: PostBody,
    wrapper: { tag: "main", className: "easy-page" },
    propsFromData: (d: any) => ({ post: d.data?.post, lang: d.lang, blogTitle: d.blogTitle, card: d.card, locale: d.locale }),
  },
  header: {
    fetch: async (_request, params) => {
      const path = params.get("path") ?? "/";
      return { ...(await getSettings()), lang: langOf(params), path, alternates: pathAlternates(path, languages) };
    },
    component: Header,
    // display: contents, so a sticky header sticks to the page, not to this wrapper.
    wrapper: { tag: "div", className: "easy-header-island" },
    propsFromData: (d: any) => ({ settings: d.data?.settings, lang: d.lang, path: d.path, alternates: d.alternates }),
  },
  footer: {
    fetch: async (_request, params) => ({ ...(await getSettings()), lang: langOf(params) }),
    component: Footer,
    wrapper: { tag: "div", className: "easy-page easy-page--footer" },
    propsFromData: (d: any) => ({ settings: d.data?.settings, lang: d.lang }),
  },
};
