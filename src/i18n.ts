/**
 * Languages: one page, one layout, the words in pairs.
 *
 * A site lists its languages, main language first: ["en", "es"]. Every text
 * field visitors read (text, button labels, image descriptions, page titles,
 * footer text…) gets a twin per extra language, named `<field>_<code>`
 * (text → text_es). Pages in the main language live at /, the others at /es/…
 * Anything not translated yet falls back to the main language.
 *
 * Framework-free: used by the Tina schema and by the Astro components.
 */

/** Each language's name in that language (what a visitor looks for in a switcher). */
export const languageNames: Record<string, string> = {
  en: "English",
  es: "Español",
  fr: "Français",
  pt: "Português",
  de: "Deutsch",
  it: "Italiano",
  nl: "Nederlands",
};

export const languageName = (code: string) => languageNames[code] ?? code.toUpperCase();

/** Field names that get a twin per extra language, wherever they appear in Pages and Site settings. */
export const translatableNames = ["text", "alt", "label", "title", "description", "footerText", "quote", "caption", "body", "summary"];

/** The twin field of `name` for language `lang`, e.g. ("text", "es") → "text_es". */
export const twinName = (name: string, lang: string) => `${name}_${lang}`;

/** True for null, "", or a rich-text document with no words in it. */
export function isEmpty(v: unknown): boolean {
  if (v === null || v === undefined) return true;
  if (typeof v === "string") return v.trim() === "";
  if (typeof v === "object") {
    const words = (n: any): boolean =>
      typeof n?.text === "string" ? n.text.trim() !== "" : Array.isArray(n?.children) ? n.children.some(words) : n?.type === "img";
    return !words(v);
  }
  return false;
}

/**
 * The value of `obj[name]` in language `lang`. `lang` is only set on pages in
 * an extra language; undefined means the main language. Falls back to the
 * main language when the translation is empty.
 */
export function tr<T = any>(obj: any, name: string, lang?: string | null): T {
  if (lang) {
    const v = obj?.[twinName(name, lang)];
    if (!isEmpty(v)) return v;
  }
  return obj?.[name];
}

/** The field to open in the editor for `name` in language `lang` (the twin, even while it is empty). */
export const trName = (name: string, lang?: string | null) => (lang ? twinName(name, lang) : name);

export interface Alternate {
  code: string;
  name: string;
  href: string;
  current: boolean;
}

/** Where a page lives in a language: main language at /slug, others at /<code>/slug. Home is / or /<code>/. */
export function pageHref(slug: string, code: string, main: string): string {
  const path = slug === "home" ? "" : slug;
  return code === main ? `/${path}` : `/${code}/${path}`;
}

/** The same page in every language of the site, for the switcher, the suggestion bar and search engines. */
export function pageAlternates(slug: string, languages: string[], current: string): Alternate[] {
  if (languages.length < 2) return [];
  const main = languages[0];
  return languages.map((code) => ({ code, name: languageName(code), href: pageHref(slug, code, main), current: code === current }));
}

/**
 * The same page in every language, worked out from its path: "/es/blog/x" on
 * an ["en", "es"] site gives /blog/x (en) and /es/blog/x (es, current).
 */
export function pathAlternates(path: string, languages: string[]): Alternate[] {
  if (languages.length < 2) return [];
  const [main, ...extra] = languages;
  const m = path.match(/^\/([a-z]{2})(?=\/|$)/);
  const current = m && extra.includes(m[1]) ? m[1] : main;
  const base = current === main ? path : path.slice(current.length + 1) || "/";
  return languages.map((code) => ({
    code,
    name: languageName(code),
    href: code === main ? base : `/${code}${base === "/" ? "/" : base}`,
    current: code === current,
  }));
}

/** Prefix site links (/page) with the language on extra-language pages; leaves #anchors, files and other sites alone. */
export function localHref(href: string, lang?: string | null): string {
  if (!lang || !/^\/(?!\/)/.test(href) || /^\/(uploads|admin)\//.test(href) || /\.[a-z0-9]{2,4}$/i.test(href)) return href;
  return href === "/" ? `/${lang}/` : `/${lang}${href}`;
}

/** The suggestion bar's words, written in the language being suggested. */
export const suggestPhrases: Record<string, { message: string; view: string; close: string }> = {
  en: { message: "This page is also available in English.", view: "View in English", close: "Close" },
  es: { message: "Esta página también está disponible en español.", view: "Ver en español", close: "Cerrar" },
  fr: { message: "Cette page existe aussi en français.", view: "Voir en français", close: "Fermer" },
  pt: { message: "Esta página também está disponível em português.", view: "Ver em português", close: "Fechar" },
  de: { message: "Diese Seite gibt es auch auf Deutsch.", view: "Auf Deutsch ansehen", close: "Schließen" },
  it: { message: "Questa pagina è disponibile anche in italiano.", view: "Vedi in italiano", close: "Chiudi" },
  nl: { message: "Deze pagina is ook beschikbaar in het Nederlands.", view: "Bekijk in het Nederlands", close: "Sluiten" },
};

/** The default “page not found” words (used when the site has no page called 404). */
export const notFoundPhrases: Record<string, { title: string; text: string; home: string }> = {
  en: { title: "Page not found", text: "This page doesn't exist, or it has moved.", home: "Go to the home page" },
  es: { title: "Página no encontrada", text: "Esta página no existe, o se ha movido.", home: "Ir a la página de inicio" },
  fr: { title: "Page introuvable", text: "Cette page n'existe pas, ou elle a été déplacée.", home: "Aller à l'accueil" },
  pt: { title: "Página não encontrada", text: "Esta página não existe, ou foi movida.", home: "Ir para a página inicial" },
  de: { title: "Seite nicht gefunden", text: "Diese Seite gibt es nicht, oder sie wurde verschoben.", home: "Zur Startseite" },
  it: { title: "Pagina non trovata", text: "Questa pagina non esiste, o è stata spostata.", home: "Vai alla home page" },
  nl: { title: "Pagina niet gevonden", text: "Deze pagina bestaat niet, of is verplaatst.", home: "Naar de startpagina" },
};
