/**
 * Small helpers that keep the schema short and the editing controls consistent:
 * every choice is a slider with limits, a segmented toggle, or a short list.
 */
import type { TinaField } from "tinacms";
import { sliderComponent, type SliderOptions } from "../fields/Slider";
import { PatternPicker } from "../fields/PatternPicker";

type Option = { value: string; label: string };

export const slider = (name: string, label: string, opts: SliderOptions, description?: string): TinaField => ({
  type: "number",
  name,
  label,
  description,
  ui: { component: sliderComponent(opts) as any },
});

/** Segmented buttons, for 2–4 short choices. */
export const toggle = (name: string, label: string, options: Option[], description?: string): TinaField => ({
  type: "string",
  name,
  label,
  description,
  options,
  ui: { component: "button-toggle" } as any,
});

/** Drop-down, for longer lists. */
export const select = (name: string, label: string, options: Option[], description?: string): TinaField => ({
  type: "string",
  name,
  label,
  description,
  options,
});

export const color = (name: string, label: string, description?: string): TinaField => ({
  type: "string",
  name,
  label,
  description,
  ui: { component: "color", colorFormat: "hex", widget: "sketch" } as any,
});

export const onOff = (name: string, label: string, description?: string): TinaField => ({
  type: "boolean",
  name,
  label,
  description,
  ui: { component: "toggle" } as any,
});

export const paletteOptions: Option[] = [
  { value: "text", label: "Text" },
  { value: "muted", label: "Muted" },
  { value: "accent", label: "Accent" },
];

export const alignOptions: Option[] = [
  { value: "left", label: "Left" },
  { value: "center", label: "Center" },
  { value: "right", label: "Right" },
];

/** Background settings: a base (colour, gradient or photo) plus an optional pattern on top. */
export const background = (name: string, label: string, opts: { allowNone?: boolean; description?: string } = {}): TinaField => ({
  type: "object",
  name,
  label,
  description: opts.description,
  fields: [
    select("type", "Base", [
      ...(opts.allowNone ? [{ value: "none", label: "None (show the page background)" }] : []),
      { value: "color", label: "Colour" },
      { value: "gradient", label: "Gradient" },
      { value: "image", label: "Photo" },
    ]),
    color("color", "Colour", "For a gradient, the first colour."),
    color("color2", "Second colour (gradient)"),
    slider("angle", "Gradient angle", { min: 0, max: 360, step: 5, default: 135, unit: "°" }),
    { type: "image", name: "image", label: "Photo" },
    slider("imageDarken", "Darken photo", { min: 0, max: 90, step: 5, default: 40, unit: "%" }, "Makes text on top easier to read."),
    { type: "string", name: "pattern", label: "Pattern", ui: { component: PatternPicker as any } },
    color("patternColor", "Pattern colour"),
    slider("patternOpacity", "Pattern strength", { min: 1, max: 100, step: 1, default: 10, unit: "%" }),
    slider("patternSize", "Pattern size", { min: 12, max: 800, step: 4, default: 120, unit: "px" }),
    slider("patternThickness", "Line thickness", { min: 0.5, max: 4, step: 0.25, default: 1, unit: "px" }, "For outline patterns."),
    toggle("patternMotion", "Motion", [
      { value: "none", label: "Still" },
      { value: "drift", label: "Slow drift" },
    ]),
  ],
});

/** Plain text of a Tina rich-text value (AST in the editor, Markdown string in files). */
export function plainText(value: unknown, max = 40): string {
  let out = "";
  const walk = (n: any) => {
    if (out.length > max) return;
    if (!n) return;
    if (typeof n === "string") out += n;
    else if (typeof n.text === "string") out += n.text;
    if (Array.isArray(n.children)) {
      n.children.forEach(walk);
      if (n.type === "p") out += " ";
    }
  };
  walk(value);
  out = out.replace(/[*_#>`\[\]]|\(.*?\)/g, "").replace(/\s+/g, " ").trim();
  return out.length > max ? out.slice(0, max - 1) + "…" : out;
}

/** Where an image's crop is anchored (CSS object-position). */
export const positionOptions: Option[] = [
  { value: "center", label: "Center" },
  { value: "top", label: "Top" },
  { value: "bottom", label: "Bottom" },
  { value: "left", label: "Left" },
  { value: "right", label: "Right" },
  { value: "top left", label: "Top left" },
  { value: "top right", label: "Top right" },
  { value: "bottom left", label: "Bottom left" },
  { value: "bottom right", label: "Bottom right" },
];

/** "On scroll into view" and "on hover" effects. Reusable by any element. */
export const animationField = (hoverOptions: Option[] = []): TinaField => ({
  type: "object",
  name: "animation",
  label: "Animation",
  description: "Plays on the live site only, never in the editor, and not for visitors who turn motion off.",
  fields: [
    select("onVisible", "When it scrolls into view", [
      { value: "none", label: "None" },
      { value: "fade-in", label: "Fade in" },
      { value: "fade-up", label: "Fade up" },
      { value: "fade-down", label: "Fade down" },
      { value: "fade-left", label: "Fade in from the right" },
      { value: "fade-right", label: "Fade in from the left" },
      { value: "zoom-in", label: "Zoom in" },
      { value: "blur-in", label: "Blur in" },
    ]),
    slider("duration", "Duration", { min: 0.25, max: 3, step: 0.25, default: 1, unit: "s" }),
    slider("delay", "Delay", { min: 0, max: 2, step: 0.125, default: 0, unit: "s" }),
    ...(hoverOptions.length ? [select("onHover", "When the mouse is over it", [{ value: "none", label: "None" }, ...hoverOptions])] : []),
  ],
});

/** Show everywhere, only on big or small screens, or hide without deleting. Reusable by any element. */
export const visibilityField = (): TinaField =>
  toggle("visibility", "Show on", [
    { value: "all", label: "All" },
    { value: "desktop", label: "Desktop" },
    { value: "phone", label: "Phones" },
    { value: "hidden", label: "Hidden" },
  ], "Hidden keeps it in the editor (faded) but leaves it off the site.");
