import type { Template, TinaField } from "tinacms";
import { alignOptions, animationField, onOff, slider, toggle, visibilityField } from "./fields";

/**
 * The media elements: ▶ Video, ▦ Gallery, ⧉ Slideshow and </> Embed, part of
 * the built-in elements (see builtInElements in page.ts). Markup:
 * components/elements/*.astro; styles: the “Media” part of easy.css.
 */

// Field names are shared across all elements (Tina queries them together), so
// these use frameHeight / slideHeight: Image already has a text “height”.

/** An optional slider: empty shows (and means) "Auto". */
const optional = (name: string, label: string, o: { min: number; max: number; step: number; default: number; unit?: string }, description?: string) =>
  slider(name, label, { ...o, emptyLabel: "Auto" }, description);

/** The photo list shared by ▦ Gallery and ⧉ Slideshow: picture, alt, caption. */
const photosField = (): TinaField => ({
  type: "object",
  name: "images",
  label: "Photos",
  list: true,
  ui: {
    itemProps: (img) => ({ label: img?.alt || String(img?.src ?? "").split("/").pop() || "Photo" }),
    defaultItem: {},
  },
  fields: [
    { type: "image", name: "src", label: "Photo" },
    { type: "string", name: "alt", label: "Description (alt text)" },
    { type: "string", name: "caption", label: "Caption (optional)" },
  ],
});

/** ▶ Video: a YouTube or Vimeo player from its link, in a chosen shape. */
export const videoEl: Template = {
  name: "video",
  label: "▶ Video",
  ui: {
    itemProps: (item) => ({ label: `▶ Video: ${item?.title || item?.url || "…"}` }),
    defaultItem: { ratio: "16-9", align: "auto" },
  },
  fields: [
    {
      type: "string",
      name: "url",
      label: "YouTube or Vimeo link",
      description: "Paste the address from the browser or the Share button.",
    },
    { type: "string", name: "title", label: "Title (for screen readers)" },
    toggle("ratio", "Shape", [
      { value: "16-9", label: "16:9" },
      { value: "4-3", label: "4:3" },
      { value: "1-1", label: "1:1" },
      { value: "9-16", label: "9:16" },
    ]),
    optional("width", "Width", { min: 30, max: 100, step: 5, default: 100, unit: "%" }),
    toggle("align", "Alignment", [{ value: "auto", label: "Auto" }, ...alignOptions], "Auto follows the section."),
    onOff("autoplay", "Play automatically (muted)"),
    animationField(),
    visibilityField(),
  ],
};

/** </> Embed: HTML from another service, or another web page in a frame. */
export const embedEl: Template = {
  name: "embed",
  label: "</> Embed",
  ui: {
    itemProps: (item) => {
      let host = "";
      try {
        host = new URL(item?.url ?? "").hostname.replace(/^www\./, "");
      } catch {
        host = "";
      }
      return { label: item?.kind === "page" && host ? `</> Embed: ${host}` : "</> Embed: code" };
    },
    defaultItem: { kind: "code" },
  },
  fields: [
    toggle("kind", "Kind", [
      { value: "code", label: "Code" },
      { value: "page", label: "Web page" },
    ]),
    {
      type: "string",
      name: "code",
      label: "Code",
      ui: { component: "textarea" } as any,
      description: "HTML from another service, e.g. a booking or newsletter widget. Scripts run on the live site.",
    },
    { type: "string", name: "url", label: "Web page address (https://…)" },
    optional("frameHeight", "Height", { min: 5, max: 60, step: 1, default: 30, unit: "rem" }),
    { type: "string", name: "title", label: "Title (for screen readers)" },
    animationField(),
    visibilityField(),
  ],
};

/** ▦ Gallery: a grid of photos, optionally with a full-screen viewer. */
export const galleryEl: Template = {
  name: "gallery",
  label: "▦ Gallery",
  ui: {
    itemProps: (item) => ({ label: `▦ Gallery (${(item?.images ?? []).filter(Boolean).length} photos)` }),
    defaultItem: { columns: 3, phoneColumns: "2", shape: "square", gap: "small", lightbox: true, images: [] },
  },
  fields: [
    photosField(),
    slider("columns", "Photos per row", { min: 2, max: 6, step: 1, default: 3 }),
    toggle("phoneColumns", "Per row on phones", [
      { value: "1", label: "1" },
      { value: "2", label: "2" },
      { value: "3", label: "3" },
    ]),
    toggle("shape", "Shape", [
      { value: "square", label: "Square" },
      { value: "landscape", label: "Landscape" },
      { value: "portrait", label: "Portrait" },
      { value: "original", label: "Original" },
    ]),
    toggle("gap", "Spacing", [
      { value: "small", label: "S" },
      { value: "medium", label: "M" },
      { value: "large", label: "L" },
    ]),
    onOff("rounded", "Rounded corners (Theme → Image frames)"),
    onOff("lightbox", "Open larger when clicked", "Visitors can flip through the photos full screen."),
    animationField([
      { value: "zoom", label: "Zoom the photo" },
      { value: "brighten", label: "Brighten" },
    ]),
    visibilityField(),
  ],
};

/** ⧉ Slideshow: photos that swipe, with arrows, dots and optional autoplay. */
export const slideshowEl: Template = {
  name: "slideshow",
  label: "⧉ Slideshow",
  ui: {
    itemProps: (item) => ({ label: `⧉ Slideshow (${(item?.images ?? []).filter(Boolean).length} photos)` }),
    defaultItem: { slideHeight: 28, fit: "cover", autoplay: false, interval: 5, arrows: true, dots: true, images: [] },
  },
  fields: [
    photosField(),
    slider("slideHeight", "Height", { min: 10, max: 50, step: 1, default: 28, unit: "rem" }),
    toggle("fit", "Fit", [
      { value: "cover", label: "Fill" },
      { value: "contain", label: "Whole photo" },
    ]),
    onOff("autoplay", "Change slides automatically"),
    slider("interval", "Seconds per slide", { min: 2, max: 15, step: 1, default: 5, unit: "s" }),
    onOff("arrows", "Show arrows"),
    onOff("dots", "Show dots"),
    onOff("rounded", "Rounded corners"),
    animationField(),
    visibilityField(),
  ],
};

/** The media elements, in + menu order. */
export const mediaElements: Template[] = [videoEl, galleryEl, slideshowEl, embedEl];
