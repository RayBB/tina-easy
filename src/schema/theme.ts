import type { Collection, TinaField } from "tinacms";
import { fontOptions } from "../fonts";
import { textStyleLabels, textStyleNames } from "../theme";
import { background, color, onOff, paletteOptions, select, slider, toggle } from "./fields";

const weightOptions = [
  { value: "300", label: "Light" },
  { value: "400", label: "Regular" },
  { value: "600", label: "Semibold" },
  { value: "700", label: "Bold" },
  { value: "900", label: "Black" },
];

const sizeRange: Record<string, [number, number, number]> = {
  // [min, max, default] in em
  title: [1.5, 7, 3.5],
  heading: [1.25, 6, 2.5],
  subheading: [1, 3, 1.5],
  body: [0.75, 1.5, 1],
  small: [0.6, 1.25, 0.85],
  label: [0.6, 1.5, 0.85],
};

const textStyle = (name: (typeof textStyleNames)[number]): TinaField => {
  const [min, max, def] = sizeRange[name];
  return {
    type: "object",
    name,
    label: textStyleLabels[name],
    fields: [
      toggle("font", "Font", [
        { value: "heading", label: "Heading font" },
        { value: "body", label: "Body font" },
      ]),
      slider("size", "Size", { min, max, step: 0.05, default: def, format: (v) => `${v.toFixed(2)}×` }),
      toggle("weight", "Weight", weightOptions),
      toggle("color", "Colour", paletteOptions),
      onOff("uppercase", "All caps"),
      slider("spacing", "Letter spacing", { min: -0.05, max: 0.4, step: 0.01, default: name === "label" ? 0.1 : 0, format: (v) => `${v.toFixed(2)}em` }),
      slider("lineHeight", "Line spacing", { min: 0.9, max: 2.2, step: 0.025, default: name === "body" ? 1.75 : 1.2, format: (v) => v.toFixed(2) }),
    ],
  };
};

/** Site-wide look: colours, fonts, named text styles, buttons, images, layout and background. */
export interface ThemeCollectionOptions {
  /** Folder holding the single theme file. Default "src/content/theme". */
  path?: string;
  /** A page that shows the site with this form opened for editing. Default "/edit-theme". */
  previewPath?: string;
}

export const themeCollection = ({ path = "src/content/theme", previewPath = "/edit-theme" }: ThemeCollectionOptions = {}): Collection => ({
  name: "theme",
  label: "Theme",
  path,
  format: "json",
  match: { include: "theme" },
  ui: {
    global: true,
    // Opens a copy of the home page where this form is the one being edited.
    router: () => previewPath,
    allowedActions: { create: false, delete: false },
  },
  fields: [
    {
      type: "object",
      name: "colors",
      label: "Colours",
      description: "The palette. Text styles, buttons and frames pick from these.",
      fields: [
        color("background", "Background"),
        color("text", "Text"),
        color("muted", "Muted text"),
        color("accent", "Accent"),
        slider("lineOpacity", "Divider lines", { min: 0, max: 50, step: 1, default: 10, unit: "%" }, "How visible the thin lines between sections are."),
      ],
    },
    {
      type: "object",
      name: "fonts",
      label: "Fonts",
      fields: [select("heading", "Heading font", fontOptions), select("body", "Body font", fontOptions)],
    },
    {
      type: "object",
      name: "text",
      label: "Text styles",
      description: "Every text element uses one of these. Change a style here and it changes everywhere.",
      fields: textStyleNames.map(textStyle),
    },
    {
      type: "object",
      name: "buttons",
      label: "Buttons",
      fields: [
        toggle("fill", "Style", [
          { value: "outline", label: "Outline" },
          { value: "solid", label: "Solid" },
        ]),
        toggle("color", "Colour", paletteOptions),
        toggle("size", "Size", [
          { value: "small", label: "S" },
          { value: "medium", label: "M" },
          { value: "large", label: "L" },
        ]),
        slider("radius", "Roundness", { min: 0, max: 3, step: 0.125, default: 2.5, unit: "rem" }),
        onOff("uppercase", "All caps"),
      ],
    },
    {
      type: "object",
      name: "images",
      label: "Image frames",
      description: "The look of images set to “Frame”, “Rounded” or “Circle”. Circles get the frame colour and thickness as a border.",
      fields: [
        toggle("frameColor", "Frame colour", paletteOptions),
        slider("frameWidth", "Frame thickness", { min: 0, max: 6, step: 1, default: 2, unit: "px" }),
        slider("frameGap", "Gap inside frame", { min: 0, max: 2, step: 0.125, default: 0.75, unit: "rem" }),
        slider("radius", "Rounded corners", { min: 0, max: 3, step: 0.125, default: 1.5, unit: "rem" }),
      ],
    },
    {
      type: "object",
      name: "layout",
      label: "Layout",
      fields: [
        slider("width", "Page width", { min: 30, max: 90, step: 1, default: 65, unit: "rem" }),
        slider("textScale", "Overall text size", { min: 75, max: 130, step: 1, default: 100, unit: "%" }),
        slider("spacing", "Space between sections", { min: 1, max: 10, step: 0.25, default: 4, unit: "rem" }),
        onOff("centerOnScreen", "Centre on screen", "For one-screen pages: the content sits in the middle of the window, top to bottom."),
        onOff("fadeIn", "Fade in", "The page fades in gently when it opens."),
      ],
    },
    {
      type: "object",
      name: "cards",
      label: "Cards",
      description: "The look of sections set to “Card”: a box floating on the page background.",
      fields: [
        color("color", "Card colour", "Leave empty to use the Background colour from Colours."),
        color("borderColor", "Border colour", "Leave empty for no border."),
        slider("borderWidth", "Border thickness", { min: 0, max: 8, step: 1, default: 2, unit: "px" }),
        slider("radius", "Rounded corners", { min: 0, max: 3, step: 0.125, default: 1, unit: "rem" }),
        slider("shadow", "Shadow", { min: 0, max: 100, step: 5, default: 30, unit: "%" }),
        toggle("shadowStyle", "Shadow style", [
          { value: "soft", label: "Soft" },
          { value: "hard", label: "Hard (offset)" },
        ]),
        slider("padding", "Space inside", { min: 1, max: 6, step: 0.25, default: 3, unit: "rem" }),
        onOff("connector", "Line between cards", "A thin vertical line joining cards that follow each other."),
      ],
    },
    {
      type: "object",
      name: "icons",
      label: "Contact icons",
      fields: [
        toggle("shape", "Shape", [
          { value: "plain", label: "Plain" },
          { value: "circle", label: "Circle" },
          { value: "square", label: "Square" },
        ]),
        toggle("color", "Colour", [{ value: "brand", label: "Brand" }, ...paletteOptions], "Brand uses each service's own colour (Instagram pink, WhatsApp green…)."),
        toggle("size", "Size", [
          { value: "small", label: "S" },
          { value: "medium", label: "M" },
          { value: "large", label: "L" },
        ]),
      ],
    },
    background("background", "Page background"),
  ],
});
