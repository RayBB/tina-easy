/**
 * Tina side of tina-easy: the collections and the field helpers.
 *
 *   import { easyCollections } from "tina-easy/tina";
 *   schema: { collections: [...easyCollections()] }
 */
import type { Collection } from "tinacms";
import { pagesCollection, type PagesOptions } from "./schema/page";
import { themeCollection, type ThemeCollectionOptions } from "./schema/theme";
import { settingsCollection, type SettingsCollectionOptions } from "./schema/settings";
import { languageSettingsFields, withLanguages } from "./schema/i18n";
import { postsCollection, type PostsCollectionOptions } from "./schema/posts";

export interface EasyOptions {
  /**
   * The site's languages, main language first, e.g. ["en", "es"]. With two or
   * more, every text field gets a twin per extra language and the Language
   * switcher element appears. Leave out for a one-language site.
   */
  languages?: string[];
  /** Add a blog: “Blog posts” in the editor, /blog, /blog/<post> and /blog/rss.xml. `true` or options. */
  blog?: boolean | PostsCollectionOptions;
  /** More field names to translate in your own elements (text, label, alt, title, description, quote, caption… already are). */
  translate?: string[];
  pages?: PagesOptions;
  theme?: ThemeCollectionOptions;
  settings?: SettingsCollectionOptions;
}

/** Site settings → Blog: the heading and intro of the /blog page and the RSS feed. */
const blogSettingsField = {
  type: "object" as const,
  name: "blog",
  label: "Blog",
  description: "The /blog page and its RSS feed. Posts are under “Blog posts”.",
  fields: [
    { type: "string" as const, name: "title", label: "Blog title", description: "Default “Blog”." },
    { type: "string" as const, name: "description", label: "Introduction", ui: { component: "textarea" } },
    {
      type: "string" as const,
      name: "look",
      label: "Look",
      description: "Card puts the blog in a box like a “Card” section (Theme → Cards). Use it when the page background is busy or dark.",
      options: [
        { value: "card", label: "Card" },
        { value: "plain", label: "On the background" },
      ],
      ui: { component: "button-toggle" } as any,
    },
  ],
};

/** Pages, (Blog posts,) Theme and Site settings, in that order. */
export function easyCollections(options: EasyOptions = {}): Collection[] {
  const languages = options.languages ?? [];
  const several = languages.length > 1;
  const pages = pagesCollection(options.pages);
  const settings = settingsCollection(options.settings);
  if (several) settings.fields = [...settings.fields, ...languageSettingsFields()];
  if (options.blog) settings.fields = [...settings.fields, blogSettingsField];
  return [
    withLanguages(pages, languages, options.translate),
    ...(options.blog ? [withLanguages(postsCollection(options.blog === true ? {} : options.blog), languages, options.translate)] : []),
    themeCollection(options.theme),
    withLanguages(settings, languages, options.translate),
  ];
}

export { postsCollection } from "./schema/posts";
export { menuLinksField } from "./schema/settings";
export { pagesCollection, builtInElements, layoutOptions, sectionTemplates } from "./schema/page";
export { withLanguages } from "./schema/i18n";
export { themeCollection } from "./schema/theme";
export { settingsCollection, contactKinds, contactLinksField, languageOptions } from "./schema/settings";
/** Helpers for writing your own element templates with the same controls. */
export { slider, toggle, select, color, onOff, background, plainText, paletteOptions, alignOptions } from "./schema/fields";
export { sliderComponent, type SliderOptions } from "./fields/Slider";
export { PatternPicker } from "./fields/PatternPicker";
