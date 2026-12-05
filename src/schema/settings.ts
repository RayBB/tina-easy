import type { Collection, TinaField } from "tinacms";
import { color, onOff, select, toggle } from "./fields";

/** Languages for the page's `lang` attribute (screen readers, translation, search). */
export const languageOptions = [
  { value: "en", label: "English" },
  { value: "es", label: "Español" },
  { value: "fr", label: "Français" },
  { value: "pt", label: "Português" },
  { value: "de", label: "Deutsch" },
  { value: "it", label: "Italiano" },
  { value: "nl", label: "Nederlands" },
];

export const contactKinds = [
  { value: "phone", label: "Phone call" },
  { value: "sms", label: "Text message" },
  { value: "email", label: "Email" },
  { value: "x", label: "X (Twitter)" },
  { value: "instagram", label: "Instagram" },
  { value: "facebook", label: "Facebook" },
  { value: "youtube", label: "YouTube" },
  { value: "tiktok", label: "TikTok" },
  { value: "whatsapp", label: "WhatsApp" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "substack", label: "Substack" },
  { value: "threads", label: "Threads" },
  { value: "bluesky", label: "Bluesky" },
  { value: "pinterest", label: "Pinterest" },
  { value: "github", label: "GitHub" },
  { value: "map", label: "Map / directions" },
  { value: "website", label: "Other website" },
];

/** A list of contact links (kind + address), used by Site settings and by “☎ Contact icons” elements. */
export const contactLinksField = (description: string, name = "links", label = "Contact links"): TinaField => ({
  type: "object",
  name,
  label,
  description,
  list: true,
  ui: {
    itemProps: (item) => {
      const kind = contactKinds.find((k) => k.value === item?.kind)?.label ?? "Link";
      const url = String(item?.url ?? "").replace(/^(https?:\/\/)?(www\.)?/, "").replace(/^mailto:/, "");
      return { label: url ? `${kind} · ${url}` : kind };
    },
    defaultItem: { kind: "instagram", url: "https://" },
  },
  fields: [
    select("kind", "Kind", contactKinds),
    {
      type: "string",
      name: "url",
      label: "Address",
      description: "A web address (https://…), or for Email just the address. For Phone, Text and WhatsApp a number with country code, or leave empty to use the phone number in Site settings.",
    },
  ],
});

/** A list of menu links (header or footer): a label and where it goes. */
export const menuLinksField = (name: string, label: string, description?: string): TinaField => ({
  type: "object",
  name,
  label,
  description,
  list: true,
  ui: {
    itemProps: (item) => ({ label: `${item?.label || "Link"}  →  ${item?.link || ""}` }),
    defaultItem: { label: "Blog", link: "/blog" },
  },
  fields: [
    { type: "string", name: "label", label: "Label" },
    { type: "string", name: "link", label: "Link", description: "/ for the home page, /page-name, /blog, #section-name or https://…" },
  ],
});

/** The bar at the top of every page: name or logo, a menu, and the language switcher. */
const headerField: TinaField = {
  type: "object",
  name: "header",
  label: "Header",
  description: "A bar at the top of every page with the site name and a menu.",
  fields: [
    onOff("show", "Show header"),
    { type: "image", name: "logo", label: "Logo (optional)", description: "Shown instead of the site name. A wide PNG or SVG works best." },
    menuLinksField("links", "Menu"),
    toggle("style", "Look", [
      { value: "plain", label: "On the background" },
      { value: "bar", label: "Bar" },
    ]),
    onOff("sticky", "Stay at the top when scrolling"),
  ],
};
export interface SettingsCollectionOptions {
  /** Folder holding the single settings file. Default "src/content/settings". */
  path?: string;
  /** A page that shows the site with this form opened for editing. Default "/edit-settings". */
  previewPath?: string;
}

export const settingsCollection = ({ path = "src/content/settings", previewPath = "/edit-settings" }: SettingsCollectionOptions = {}): Collection => ({
  name: "settings",
  label: "Site settings",
  path,
  format: "json",
  match: { include: "site" },
  ui: {
    global: true,
    // Opens a copy of the home page where this form is the one being edited.
    router: () => previewPath,
    allowedActions: { create: false, delete: false },
  },
  fields: [
    { type: "string", name: "businessName", label: "Business or site name", isTitle: true, required: true },
    { type: "image", name: "favicon", label: "Site icon (favicon)", description: "The small picture in the browser tab and on phone home screens. A square PNG, at least 180×180." },
    {
      type: "string",
      name: "phoneDial",
      label: "Phone number",
      description: "Digits with country code, e.g. 17276231921. Used by buttons with an empty link, and by Phone / Text / WhatsApp icons.",
    },
    contactLinksField("Shown as icons in the footer, and in “☎ Contact icons” elements that have no links of their own."),
    { type: "string", name: "footerText", label: "Footer text", description: "Leave empty for “© year Business name. All rights reserved.”" },
    menuLinksField("footerLinks", "Footer menu", "Links shown in the footer, e.g. Privacy or Blog."),
    onOff("hideFooter", "Hide footer", "For sites whose contact icons already sit on the page."),
    headerField,
    color(
      "browserColor",
      "Browser colour",
      "Tints the browser's address bar on phones. Leave empty to match the page background from the Theme.",
    ),
    select("language", "Language of the site", languageOptions, "Helps screen readers, browser translation and search engines. Default English. On a site with several languages the first one listed in its setup is the main language instead."),
    {
      type: "object",
      name: "analytics",
      label: "Visitor statistics",
      description: "Only added to the live site, never while editing or previewing.",
      fields: [
        { type: "string", name: "goatcounter", label: "GoatCounter code", description: "The part before .goatcounter.com, e.g. “mysite”." },
        { type: "string", name: "googleTag", label: "Google Analytics ID", description: "Starts with G-, e.g. G-ABC123XYZ." },
      ],
    },
  ],
});
