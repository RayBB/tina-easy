import type { Collection, Template, TinaField } from "tinacms";
import { textStyleLabels, textStyleNames } from "../theme";
import { alignOptions, animationField, background, color, onOff, plainText, positionOptions, select, slider, toggle, visibilityField } from "./fields";
import { contactKinds, contactLinksField } from "./settings";
import { buttonAction } from "../components/contact";
import { embedEl, galleryEl, slideshowEl, videoEl } from "./media";
import { mapEl } from "./map";

/* ------------------------------------------------------------------ */
/* Elements: the small pieces inside a section                         */
/* ------------------------------------------------------------------ */

/** Rich-text default values must be Tina's document tree, not a plain string. */
const doc = (...leaves: { text: string; bold?: boolean }[]) => ({
  type: "root",
  children: [{ type: "p", children: leaves.map((l) => ({ type: "text", ...l })) }],
});

const alignOverride = toggle("align", "Alignment", [{ value: "auto", label: "Auto" }, ...alignOptions], "Auto follows the section.");

const textEl: Template = {
  name: "text",
  label: "🅰 Text",
  ui: {
    itemProps: (item) => ({
      label: `🅰 ${textStyleLabels[item?.style as keyof typeof textStyleLabels] ?? "Text"}: ${plainText(item?.text) || "…"}`,
    }),
    defaultItem: { style: "body", text: doc({ text: "New text" }), align: "auto" } as any,
  },
  fields: [
    select(
      "style",
      "Style",
      textStyleNames.map((n) => ({ value: n, label: textStyleLabels[n] })),
      "Styles are set once in Theme → Text styles.",
    ),
    { type: "rich-text", name: "text", label: "Text" },
    alignOverride,
    animationField(),
    visibilityField(),
  ],
};

const optional = (name: string, label: string, o: { min: number; max: number; step: number; default: number; unit: string }, description?: string) =>
  slider(name, label, { ...o, emptyLabel: "Auto" }, description);

const imageEl: Template = {
  name: "image",
  label: "🖼 Image",
  ui: {
    itemProps: (item) => ({ label: `🖼 Image: ${item?.alt || String(item?.src ?? "").split("/").pop() || "…"}` }),
    defaultItem: { frame: "rounded", height: "medium" },
  },
  fields: [
    { type: "image", name: "src", label: "Image" },
    { type: "string", name: "alt", label: "Description (alt text)", description: "Describe the picture for people using screen readers." },
    { type: "string", name: "link", label: "Link (optional)" },
    toggle("frame", "Style", [
      { value: "none", label: "Plain" },
      { value: "frame", label: "Frame" },
      { value: "rounded", label: "Rounded" },
      { value: "circle", label: "Circle" },
    ], "Frame, Rounded and Circle take their look from Theme → Image frames. Fine-tune this one image under Appearance."),
    toggle("height", "Height (circle: size)", [
      { value: "auto", label: "Natural" },
      { value: "short", label: "S" },
      { value: "medium", label: "M" },
      { value: "tall", label: "L" },
      { value: "xtall", label: "XL" },
    ]),
    {
      type: "object",
      name: "appearance",
      label: "Appearance",
      description: "Fine-tune this image. Anything left on Auto follows the Style above and the Theme.",
      fields: [
        optional("width", "Width", { min: 10, max: 100, step: 1, default: 100, unit: "%" }, "Of the column. Auto fills it."),
        onOff("edge", "Edge to edge", "Runs the image to the sides of the card, or of the screen in a band. Best in one-column sections."),
        optional("height", "Height", { min: 4, max: 48, step: 0.5, default: 16, unit: "rem" }, "Auto uses the Height choice above."),
        optional("phoneHeight", "Height on phones", { min: 4, max: 40, step: 0.5, default: 14, unit: "rem" }),
        select("position", "Crop focus", positionOptions, "Which part of the photo stays in view when it is cropped to fit."),
        toggle("align", "Alignment", [{ value: "auto", label: "Auto" }, ...alignOptions]),
        optional("radius", "Corner rounding", { min: 0, max: 4, step: 0.125, default: 1, unit: "rem" }),
        color("borderColor", "Border colour", "Pick a colour to add a border, or to recolour the frame."),
        optional("borderWidth", "Border thickness", { min: 0, max: 16, step: 1, default: 2, unit: "px" }),
        toggle("borderStyle", "Border style", [
          { value: "solid", label: "Solid" },
          { value: "dashed", label: "Dashed" },
          { value: "dotted", label: "Dotted" },
          { value: "double", label: "Double" },
        ]),
        optional("padding", "Space inside the border", { min: 0, max: 3, step: 0.125, default: 0.75, unit: "rem" }),
        optional("shadow", "Shadow", { min: 0, max: 100, step: 5, default: 30, unit: "%" }),
        toggle("shadowStyle", "Shadow style", [
          { value: "soft", label: "Soft" },
          { value: "hard", label: "Hard (offset)" },
        ]),
        color("shadowColor", "Shadow colour", "Empty = black for soft shadows, a darker border colour for hard ones."),
      ],
    },
    animationField([
      { value: "zoom", label: "Zoom the photo" },
      { value: "grow", label: "Grow" },
      { value: "brighten", label: "Brighten" },
      { value: "dim", label: "Dim" },
      { value: "colorize", label: "Black and white, colour on hover" },
    ]),
    visibilityField(),
    onOff("protect", "Make harder to copy", "Turns off right-click and dragging for this image. It can't stop screenshots."),
  ],
};

const buttonsEl: Template = {
  name: "buttons",
  label: "🔘 Buttons",
  ui: {
    itemProps: (item) => ({
      label: `🔘 ${(item?.items ?? []).map((b: any) => b?.label).filter(Boolean).join(", ") || "Buttons"}`,
    }),
    defaultItem: { items: [{ label: "Call now", action: "call", phone: "", variant: "main", icon: "phone" }], align: "auto" },
  },
  fields: [
    {
      type: "object",
      name: "items",
      label: "Buttons",
      list: true,
      ui: {
        itemProps: (b) => {
          const act = buttonAction(b);
          const to = act === "link" ? b?.link : b?.phone || "Site settings number";
          const verb = { link: "→", call: "☎ Call", sms: "✉ Text", whatsapp: "WhatsApp" }[act];
          return { label: `${b?.label || "Button"}  ·  ${verb} ${to ?? ""}`.trim() };
        },
        defaultItem: { label: "Button", action: "link", link: "#", variant: "main", icon: "arrow" },
      },
      fields: [
        { type: "string", name: "label", label: "Label" },
        toggle("action", "When clicked", [
          { value: "link", label: "Link" },
          { value: "call", label: "Call" },
          { value: "sms", label: "Text" },
          { value: "whatsapp", label: "WhatsApp" },
        ]),
        {
          type: "string",
          name: "link",
          label: "Link",
          description: "For Link: #section-name, /page or https://…",
        },
        {
          type: "string",
          name: "phone",
          label: "Phone number",
          description: "For Call, Text and WhatsApp, e.g. +1 727-623-1921. Leave empty to use the phone number in Site settings.",
        },
        toggle("variant", "Look", [
          { value: "main", label: "Main" },
          { value: "alt", label: "Alternate" },
        ]),
        toggle("icon", "Icon", [
          { value: "none", label: "None" },
          { value: "arrow", label: "→" },
          { value: "phone", label: "Phone" },
          { value: "message", label: "Text" },
        ]),
      ],
    },
    alignOverride,
    animationField(),
    visibilityField(),
  ],
};

const listEl: Template = {
  name: "list",
  label: "☰ List",
  ui: {
    itemProps: (item) => ({ label: `☰ List (${(item?.items ?? []).length} items)` }),
    defaultItem: { marker: "dot", items: [{ text: doc({ text: "Bold lead-in:", bold: true }, { text: " more text" }) }] } as any,
  },
  fields: [
    toggle("marker", "Bullets", [
      { value: "dot", label: "•" },
      { value: "check", label: "✓" },
      { value: "number", label: "1." },
    ]),
    {
      type: "object",
      name: "items",
      label: "Items",
      list: true,
      ui: { itemProps: (i) => ({ label: plainText(i?.text) || "Item" }), defaultItem: { text: doc({ text: "New item" }) } as any },
      fields: [{ type: "rich-text", name: "text", label: "Text" }],
    },
    animationField(),
    visibilityField(),
  ],
};

const dividerEl: Template = {
  name: "divider",
  label: "— Divider / space",
  ui: {
    itemProps: (item) => ({ label: item?.kind === "space" ? "␣ Space" : "— Divider line" }),
    defaultItem: { kind: "line", size: "medium" },
  },
  fields: [
    toggle("kind", "Kind", [
      { value: "line", label: "Line" },
      { value: "space", label: "Empty space" },
    ]),
    toggle("size", "Spacing", [
      { value: "small", label: "S" },
      { value: "medium", label: "M" },
      { value: "large", label: "L" },
    ]),
    visibilityField(),
  ],
};

const contactEl: Template = {
  name: "contact",
  label: "☎ Contact icons",
  ui: {
    itemProps: (item) => {
      const kinds = (item?.links ?? []).filter(Boolean).map((l: any) => contactKinds.find((k) => k.value === l?.kind)?.label ?? "Link");
      return { label: `☎ Contact icons: ${kinds.length ? kinds.join(", ") : "from Site settings"}` };
    },
    defaultItem: { align: "auto", links: [] },
  },
  fields: [
    contactLinksField("Click an icon on the page to edit it. Leave the list empty to show Site settings → Contact links instead."),
    toggle("align", "Alignment", [{ value: "auto", label: "Auto" }, ...alignOptions]),
    animationField(),
    visibilityField(),
  ],
};

/** Latest posts: from this site's blog, or from any RSS / Atom feed (Substack, Medium, a podcast…). */
const postsEl: Template = {
  name: "posts",
  label: "📰 Post list",
  ui: {
    itemProps: (item) => {
      const from = item?.source === "feed" ? String(item?.feedUrl ?? "").replace(/^https?:\/\/(www\.)?/, "").split("/")[0] || "a feed" : "this blog";
      return { label: `📰 Latest ${item?.count ?? 3} from ${from}` };
    },
    defaultItem: { source: "blog", count: 3, look: "list", showDate: true, showSummary: false, align: "auto" },
  },
  fields: [
    toggle("source", "Posts from", [
      { value: "blog", label: "This site's blog" },
      { value: "feed", label: "Another site (RSS)" },
    ]),
    {
      type: "string",
      name: "feedUrl",
      label: "Feed address",
      description: "For “Another site”: an RSS or Atom feed, e.g. https://name.substack.com/feed. The list updates each time the site is published.",
    },
    slider("count", "How many", { min: 1, max: 12, step: 1, default: 3, format: (v) => String(v) }),
    toggle("look", "Look", [
      { value: "list", label: "Titles" },
      { value: "cards", label: "Cards with photos" },
    ]),
    onOff("showDate", "Show dates"),
    onOff("showSummary", "Show summaries"),
    { type: "string", name: "label", label: "“See all” link (optional)", description: "E.g. “Read more on Substack →”. Leave empty for no link." },
    alignOverride,
    animationField(),
    visibilityField(),
  ],
};

const columnBreakEl: Template = {
  name: "column",
  label: "⇥ Next column",
  ui: { itemProps: () => ({ label: "⇥ ─────── next column ───────" }), defaultItem: { note: "" } },
  fields: [
    {
      type: "string",
      name: "note",
      label: "Everything after this goes in the next column",
      description: "Choose how many columns in the section's Layout.",
      ui: { component: "hidden" } as any,
    },
  ],
};

/** The built-in elements, in menu order. "⇥ Next column" always stays last. */
export const builtInElements: Template[] = [textEl, imageEl, galleryEl, slideshowEl, videoEl, mapEl, buttonsEl, listEl, dividerEl, contactEl, postsEl, embedEl];
export const columnBreakElement = columnBreakEl;

/* ------------------------------------------------------------------ */
/* Sections (Carrd's containers)                                       */
/* ------------------------------------------------------------------ */

export const layoutOptions = [
  { value: "1", label: "One column" },
  { value: "1-1", label: "Two columns, equal" },
  { value: "3-2", label: "Two columns, wide + narrow" },
  { value: "2-3", label: "Two columns, narrow + wide" },
  { value: "1-1-1", label: "Three columns" },
  { value: "1-1-1-1", label: "Four columns" },
];

const sectionFields = (elementTemplates: Template[]): TinaField[] => [
  {
    type: "object",
    name: "elements",
    label: "Elements",
    list: true,
    templates: elementTemplates,
  },
  toggle("style", "Style", [
    { value: "band", label: "Band" },
    { value: "card", label: "Card" },
  ], "Band runs edge to edge. Card is a box on the page background; its look is set in Theme → Cards."),
  onOff("narrow", "Narrower", "Makes the section (or card) about three-quarters of the page width, centred."),
  select("layout", "Layout", layoutOptions, "With more than one column, add “⇥ Next column” elements to split the content."),
  toggle("align", "Alignment", alignOptions),
  toggle("alignOnPhones", "Alignment on phones", [{ value: "same", label: "Same" }, ...alignOptions], "E.g. text on the left on big screens, centred on phones."),
  toggle("valign", "Columns line up at", [
    { value: "top", label: "Top" },
    { value: "center", label: "Middle" },
  ]),
  toggle("gap", "Space above", [
    { value: "none", label: "None" },
    { value: "small", label: "S" },
    { value: "medium", label: "M" },
    { value: "large", label: "L" },
  ]),
  onOff("line", "Line above", "A thin full-width line, like Carrd's dividers."),
  onOff("reverseOnPhones", "Reverse columns on phones", "E.g. put an image above its text on small screens."),
  { type: "string", name: "anchor", label: "Link name (optional)", description: "Lets buttons jump here with #name, e.g. “what-we-buy”." },
  background("background", "Section background", { allowNone: true }),
];

const sectionLabel = (item: any) => {
  const els: any[] = (item?.elements ?? []).filter(Boolean);
  const isText = (e: any) => e?._template === "text" || e?.style;
  const pick =
    els.find((e) => isText(e) && ["title", "heading", "subheading"].includes(e.style)) ?? els.find(isText);
  const buttons = els.find((e) => e?._template === "buttons" || Array.isArray(e?.items) && e.items[0]?.label !== undefined);
  const image = els.find((e) => e?._template === "image" || "src" in (e ?? {}));
  const name = pick
    ? plainText(pick.text, 32)
    : buttons
      ? `🔘 ${buttons.items?.map((b: any) => b?.label).filter(Boolean).join(", ")}`
      : image
        ? `🖼 ${plainText(image.alt, 30) || String(image.src ?? "").split("/").pop() || "Image"}`
        : "Empty section";
  const cols = layoutOptions.find((o) => o.value === item?.layout)?.label.replace("Two columns, ", "2 col, ") ?? "One column";
  const card = item?.style === "card" ? "  ·  ▢ card" : "";
  return { label: `${name || "Section"}  ·  ${cols}${card}` };
};

const t = (style: string, text: string) => ({ _template: "text", style, text: doc({ text }), align: "auto" });
const next = { _template: "column", note: "" };

/** Section starters: same fields, different starting content (like Carrd's templates). */
const sectionStarters: { name: string; label: string; defaultItem: Record<string, unknown> }[] = [
  {
    name: "section",
    label: "Blank section",
    defaultItem: { layout: "1", align: "center", gap: "medium", elements: [t("heading", "Heading")] },
  },
  {
    name: "textSection",
    label: "Heading + text",
    defaultItem: {
      layout: "1",
      align: "center",
      gap: "medium",
      line: true,
      elements: [t("label", "Label"), t("heading", "Heading"), t("body", "Some text about this.")],
    },
  },
  {
    name: "splitSection",
    label: "Text beside an image",
    defaultItem: {
      layout: "1-1",
      align: "left",
      valign: "center",
      gap: "medium",
      elements: [
        t("heading", "Heading"),
        t("body", "Some text about this."),
        { _template: "buttons", align: "auto", items: [{ label: "Call now", action: "call", phone: "", variant: "main", icon: "arrow" }] },
        next,
        { _template: "image", frame: "frame", height: "tall" },
      ],
    },
  },
  {
    name: "cardsSection",
    label: "Three cards",
    defaultItem: {
      layout: "1-1-1",
      align: "center",
      valign: "top",
      gap: "medium",
      elements: [
        { _template: "image", frame: "rounded", height: "short" },
        t("subheading", "First"),
        t("body", "A short description."),
        next,
        { _template: "image", frame: "rounded", height: "short" },
        t("subheading", "Second"),
        t("body", "A short description."),
        next,
        { _template: "image", frame: "rounded", height: "short" },
        t("subheading", "Third"),
        t("body", "A short description."),
      ],
    },
  },
  {
    name: "cardSection",
    label: "Card: heading + text",
    defaultItem: {
      style: "card",
      layout: "1",
      align: "center",
      gap: "medium",
      elements: [t("heading", "Heading"), t("body", "Some text about this.")],
    },
  },
  {
    name: "profileSection",
    label: "Card: profile (photo, name, links)",
    defaultItem: {
      style: "card",
      layout: "1",
      align: "center",
      gap: "medium",
      elements: [
        { _template: "image", frame: "circle", height: "short" },
        t("title", "Your Name"),
        t("body", "A sentence or two about you."),
        { _template: "contact", align: "auto" },
      ],
    },
  },
  {
    name: "ctaSection",
    label: "Call to action",
    defaultItem: {
      layout: "1",
      align: "center",
      gap: "medium",
      elements: [
        t("heading", "Ready when you are"),
        { _template: "buttons", align: "auto", items: [{ label: "Call now", action: "call", phone: "", variant: "main", icon: "phone" }] },
      ],
    },
  },
];

export const sectionTemplates = (elementTemplates: Template[]): Template[] =>
  sectionStarters.map((s) => ({
    name: s.name,
    label: s.label,
    ui: { itemProps: sectionLabel, defaultItem: s.defaultItem as any },
    fields: sectionFields(elementTemplates),
  }));

/* ------------------------------------------------------------------ */
/* Pages                                                               */
/* ------------------------------------------------------------------ */

export interface PagesOptions {
  /** Folder of page files. Default "src/content/pages". */
  path?: string;
  /** Your own element templates, added to the + menu after the built-ins. */
  extraElements?: Template[];
}

export const pagesCollection = ({ path = "src/content/pages", extraElements = [] }: PagesOptions = {}): Collection => ({
  name: "page",
  label: "Pages",
  path,
  format: "md",
  ui: {
    allowedActions: { createNestedFolder: false },
    router: ({ document }) => (document._sys.filename === "home" ? "/" : `/${document._sys.filename}`),
    filename: {
      slugify: (values) =>
        String(values?.title ?? "")
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, ""),
    },
  },
  defaultItem: () => ({ sections: [sectionStarters[1].defaultItem] as any }),
  fields: [
    {
      type: "string",
      name: "title",
      label: "Page name",
      isTitle: true,
      required: true,
      description: "Used in the browser tab and the web address (“About Us” → /about-us).",
    },
    {
      type: "object",
      name: "sections",
      label: "Sections",
      list: true,
      templates: sectionTemplates([...builtInElements, ...extraElements, columnBreakEl]),
    },
    {
      type: "object",
      name: "seo",
      label: "Search & sharing",
      fields: [
        { type: "string", name: "title", label: "Browser tab / Google title", description: "Leave empty to use “Page name | Business name”." },
        { type: "string", name: "description", label: "Google description", ui: { component: "textarea" } },
        { type: "image", name: "socialImage", label: "Image shown when the link is shared (1280×800)" },
        onOff("hideFromSearch", "Hide from search engines", "Keeps this page out of Google and the sitemap. It still works for anyone with the link: use it for test pages and pages only some people should find."),
      ],
    },
  ],
});
