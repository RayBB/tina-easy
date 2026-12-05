import type { Collection, Template, TinaField } from "tinacms";
import { languageName, translatableNames, twinName } from "../i18n";
import { onOff, toggle } from "./fields";

/**
 * Gives every translatable text field a twin per extra language, right below
 * it: "Text — English" then "Text — Español". Works on any template, the
 * site's own elements included, by field name (see translatableNames).
 */
export function withLanguages(collection: Collection, languages: string[], extraNames: string[] = []): Collection {
  if (languages.length < 2) return collection;
  const [main, ...extra] = languages;
  const names = new Set([...translatableNames, ...extraNames]);

  const isText = (f: any) =>
    (f.type === "rich-text" || (f.type === "string" && !f.options && !f.list && f.ui?.component !== "hidden")) && names.has(f.name);

  const fields = (list: TinaField[]): TinaField[] =>
    list.flatMap((f: any) => {
      if (f.type === "object") {
        const out = { ...f };
        if (f.fields) out.fields = fields(f.fields);
        if (f.templates) out.templates = f.templates.map(template);
        return [out];
      }
      if (!isText(f)) return [f];
      const label = f.label ?? f.name;
      const twins = extra.map((code) => {
        const { isTitle, isBody, required, description, ...rest } = f;
        return { ...rest, name: twinName(f.name, code), label: `${label} — ${languageName(code)}` };
      });
      return [{ ...f, label: `${label} — ${languageName(main)}` }, ...twins];
    });

  const template = (t: Template): Template => ({ ...t, fields: fields(t.fields as TinaField[]) as any });

  return { ...collection, fields: fields(collection.fields as TinaField[]) as any };
}

/** Site settings fields that only make sense with several languages. */
export const languageSettingsFields = (): TinaField[] => [
  toggle(
    "switcherCorner",
    "Language switcher",
    [
      { value: "right", label: "Top right" },
      { value: "left", label: "Top left" },
      { value: "none", label: "Hidden" },
    ],
    "In a corner of every page, where visitors look for it: a pill that switches between two languages, or a menu for three or more.",
  ),
  onOff("switcherSticky", "Keep the switcher visible when scrolling", "Off: it scrolls away with the top of the page."),
  onOff(
    "suggestLanguage",
    "Suggest the visitor's language",
    "When a visitor's browser prefers another language this site has, a small bar offers that version of the page. It never redirects, and remembers their choice.",
  ),
];
