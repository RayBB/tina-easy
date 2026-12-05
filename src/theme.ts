/**
 * Theme model and the code that turns it into CSS custom properties.
 * Shared by the site (Astro) and the editor schema.
 */
import { fontStack, googleFontsUrl } from "./fonts";
import { patternCssUrl, patternTileHeight } from "./patterns";

export const textStyleNames = ["title", "heading", "subheading", "body", "small", "label"] as const;
export type TextStyleName = (typeof textStyleNames)[number];

export const textStyleLabels: Record<TextStyleName, string> = {
  title: "Title",
  heading: "Heading",
  subheading: "Subheading",
  body: "Body text",
  small: "Small text",
  label: "Label",
};

export const paletteNames = ["text", "muted", "accent", "background"] as const;
export type PaletteName = (typeof paletteNames)[number];

export interface TextStyle {
  font?: "heading" | "body" | null;
  size?: number | null; // em
  weight?: number | string | null;
  color?: PaletteName | null;
  uppercase?: boolean | null;
  spacing?: number | null; // em
  lineHeight?: number | null;
}

export interface Background {
  type?: "none" | "color" | "gradient" | "image" | null;
  color?: string | null;
  color2?: string | null;
  angle?: number | null;
  image?: string | null;
  imageDarken?: number | null; // 0–100
  pattern?: string | null;
  patternColor?: string | null;
  patternOpacity?: number | null; // 0–100
  patternSize?: number | null; // px
  patternThickness?: number | null; // px
  patternMotion?: "none" | "drift" | null;
}

export interface Theme {
  colors?: { background?: string | null; text?: string | null; muted?: string | null; accent?: string | null; lineOpacity?: number | null } | null;
  fonts?: { heading?: string | null; body?: string | null } | null;
  text?: Partial<Record<TextStyleName, TextStyle | null>> | null;
  buttons?: {
    fill?: "outline" | "solid" | null;
    color?: PaletteName | null;
    radius?: number | null; // rem
    size?: "small" | "medium" | "large" | null;
    uppercase?: boolean | null;
  } | null;
  images?: { frameColor?: PaletteName | null; frameWidth?: number | null; frameGap?: number | null; radius?: number | null } | null;
  layout?: {
    width?: number | null;
    textScale?: number | null;
    spacing?: number | null;
    centerOnScreen?: boolean | null;
    fadeIn?: boolean | null;
  } | null;
  cards?: {
    color?: string | null;
    borderColor?: string | null; // empty = no border
    borderWidth?: number | null; // px
    radius?: number | null; // rem
    shadow?: number | null; // 0–100
    shadowStyle?: "soft" | "hard" | null;
    padding?: number | null; // rem
    connector?: boolean | null;
  } | null;
  icons?: {
    shape?: "plain" | "circle" | "square" | null;
    color?: PaletteName | "brand" | null;
    size?: "small" | "medium" | "large" | null;
  } | null;
  background?: Background | null;
}

const textDefaults: Record<TextStyleName, Required<TextStyle>> = {
  title: { font: "heading", size: 3.5, weight: 700, color: "text", uppercase: false, spacing: 0, lineHeight: 1.125 },
  heading: { font: "heading", size: 2.5, weight: 700, color: "text", uppercase: false, spacing: 0, lineHeight: 1.2 },
  subheading: { font: "heading", size: 1.5, weight: 600, color: "text", uppercase: false, spacing: 0, lineHeight: 1.3 },
  body: { font: "body", size: 1, weight: 400, color: "text", uppercase: false, spacing: 0, lineHeight: 1.75 },
  small: { font: "body", size: 0.85, weight: 400, color: "muted", uppercase: false, spacing: 0, lineHeight: 1.6 },
  label: { font: "body", size: 0.85, weight: 600, color: "accent", uppercase: true, spacing: 0.1, lineHeight: 1.5 },
};

/** Hex colour + 0–100 opacity → rgba(). */
function withOpacity(hex: string, opacity: number): string {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((x) => x + x).join("") : h.slice(0, 6);
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return hex;
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${opacity / 100})`;
}

const num = (v: number | string | null | undefined, d: number) => (v === null || v === undefined || v === "" ? d : Number(v));

/** CSS declarations (`--x: y;`) for a background layer. Used by the page and by containers. */
export function backgroundVars(bg: Background | null | undefined): string {
  const type = bg?.type ?? "none";
  let base = "none";
  // Empty colours fall back to theme colours, so a new background never looks broken.
  if (type === "color") base = bg?.color || "color-mix(in srgb, var(--easy-text) 6%, transparent)";
  if (type === "gradient")
    base = `linear-gradient(${num(bg?.angle, 135)}deg, ${bg?.color || "color-mix(in srgb, var(--easy-accent) 35%, var(--easy-background))"}, ${bg?.color2 || "var(--easy-background)"})`;
  if (type === "image" && bg?.image) {
    const darken = num(bg?.imageDarken, 40) / 100;
    base = `linear-gradient(rgba(0,0,0,${darken}), rgba(0,0,0,${darken})), url("${bg.image}") center / cover no-repeat`;
  }
  const pattern = bg?.pattern && bg.pattern !== "none" ? bg.pattern : null;
  const size = num(bg?.patternSize, 120);
  const vars: Record<string, string> = {
    "--bg-base": base,
    "--bg-pattern": pattern
      ? patternCssUrl(pattern, { color: bg?.patternColor, opacity: bg?.patternOpacity, thickness: bg?.patternThickness })
      : "none",
    "--bg-pattern-w": `${size}px`,
    "--bg-pattern-h": `${pattern ? patternTileHeight(pattern, size).toFixed(2) : size}px`,
    "--bg-motion": pattern && bg?.patternMotion === "drift" ? "easy-drift" : "none",
  };
  return Object.entries(vars).map(([k, v]) => `${k}: ${v};`).join(" ");
}

/** A solid colour for the document behind the page: the page background's base
 *  colour, so browser chrome that samples the page (Safari's tab bar, some
 *  Android browsers) and the overscroll area match the site rather than the
 *  card colour (often white). */
export function pageBackgroundColor(theme: Theme | null | undefined): string {
  const bg = theme?.background;
  const fallback = theme?.colors?.background || "#111111";
  return (bg?.type === "color" || bg?.type === "gradient") && bg?.color ? bg.color : fallback;
}

/** All theme CSS custom properties, for a `:root { ... }` rule. */
export function themeVars(theme: Theme | null | undefined): string {
  const t = theme ?? {};
  const colors = {
    background: t.colors?.background || "#111111",
    text: t.colors?.text || "#ffffff",
    muted: t.colors?.muted || "#a1a1aa",
    accent: t.colors?.accent || "#ffb800",
  };
  const v: Record<string, string> = {
    "--easy-background": colors.background,
    "--easy-page-bg": pageBackgroundColor(t),
    "--easy-text": colors.text,
    "--easy-muted": colors.muted,
    "--easy-accent": colors.accent,
    "--easy-line": withOpacity(colors.text, num(t.colors?.lineOpacity, 10)),
    "--easy-font-heading": fontStack(t.fonts?.heading || "Inter"),
    "--easy-font-body": fontStack(t.fonts?.body || "Inter"),
    "--easy-width": `${num(t.layout?.width, 65)}rem`,
    "--easy-scale": `${num(t.layout?.textScale, 100) / 100}`,
    "--easy-spacing": `${num(t.layout?.spacing, 4)}rem`,
  };

  for (const name of textStyleNames) {
    const s = { ...textDefaults[name], ...Object.fromEntries(Object.entries(t.text?.[name] ?? {}).filter(([, x]) => x !== null && x !== undefined)) } as Required<TextStyle>;
    v[`--easy-${name}-font`] = `var(--easy-font-${s.font})`;
    v[`--easy-${name}-size`] = `${s.size}em`;
    v[`--easy-${name}-weight`] = `${s.weight}`;
    v[`--easy-${name}-color`] = `var(--easy-${s.color})`;
    v[`--easy-${name}-case`] = s.uppercase ? "uppercase" : "none";
    v[`--easy-${name}-spacing`] = `${s.spacing}em`;
    v[`--easy-${name}-leading`] = `${s.lineHeight}`;
  }

  const b = t.buttons ?? {};
  const btnColor = `var(--easy-${b.color || "accent"})`;
  const solid = b.fill === "solid";
  const sizes = { small: ["2.75rem", "1.25rem"], medium: ["3.5rem", "1.75rem"], large: ["4.25rem", "2.25rem"] };
  const [h, px] = sizes[b.size || "medium"];
  Object.assign(v, {
    "--easy-btn-bg": solid ? btnColor : "transparent",
    "--easy-btn-fg": solid ? "var(--easy-background)" : "var(--easy-text)",
    "--easy-btn-border": btnColor,
    "--easy-btn-icon": solid ? "var(--easy-background)" : btnColor,
    "--easy-btn-alt-bg": solid ? "transparent" : btnColor,
    "--easy-btn-alt-fg": solid ? "var(--easy-text)" : "var(--easy-background)",
    "--easy-btn-alt-icon": solid ? btnColor : "var(--easy-background)",
    "--easy-btn-radius": `${num(b.radius, 2.5)}rem`,
    "--easy-btn-height": h,
    "--easy-btn-pad": px,
    "--easy-btn-case": b.uppercase ? "uppercase" : "none",
  });

  const img = t.images ?? {};
  Object.assign(v, {
    "--easy-frame-color": `var(--easy-${img.frameColor || "accent"})`,
    "--easy-frame-width": `${num(img.frameWidth, 2)}px`,
    "--easy-frame-gap": `${num(img.frameGap, 0.75)}rem`,
    "--easy-frame-radius": `${num(img.radius, 1.5)}rem`,
  });

  const c = t.cards ?? {};
  const border = c.borderColor || "";
  const shadow = num(c.shadow, 30) / 100;
  Object.assign(v, {
    "--easy-card-bg": c.color || "var(--easy-background)",
    "--easy-card-border": border ? `${num(c.borderWidth, 2)}px solid ${border}` : "0 none",
    "--easy-card-radius": `${num(c.radius, 1)}rem`,
    "--easy-card-shadow":
      shadow <= 0
        ? "none"
        : c.shadowStyle === "hard"
          ? `${(0.6 * shadow).toFixed(2)}rem ${(0.6 * shadow).toFixed(2)}rem 0 color-mix(in srgb, ${border || "var(--easy-text)"} 55%, black)`
          : `0 ${(1.25 * shadow).toFixed(2)}rem ${(4 * shadow).toFixed(2)}rem rgba(0,0,0,${(0.55 * shadow).toFixed(2)})`,
    "--easy-card-pad": `${num(c.padding, 3)}rem`,
    "--easy-card-connector": c.connector ? `${Math.max(1, Math.round(num(c.borderWidth, 2) / 2))}px solid ${border || "var(--easy-line)"}` : "0 none",
  });

  const l = t.layout ?? {};
  Object.assign(v, {
    "--easy-center": l.centerOnScreen ? "auto" : "0",
    "--easy-intro": l.fadeIn ? "easy-fade-in" : "none",
  });

  const ic = t.icons ?? {};
  const iconSizes = { small: ["2.25rem", "1.2rem"], medium: ["2.75rem", "1.5rem"], large: ["3.5rem", "1.85rem"] };
  const [box, glyph] = iconSizes[ic.size || "medium"];
  Object.assign(v, {
    "--easy-icon-box": box,
    "--easy-icon-glyph": glyph,
    "--easy-icon-radius": ic.shape === "square" ? "22%" : "50%",
  });

  return Object.entries(v).map(([k, x]) => `${k}: ${x};`).join(" ");
}

/**
 * Colours of contact icons. Declared on each icon link (not on :root) because
 * "Brand" colours come from a per-link `--brand` variable.
 */
export function iconVars(theme: Theme | null | undefined): string {
  const ic = theme?.icons ?? {};
  const brand = ic.color === "brand";
  const color = brand ? "var(--brand, var(--easy-accent))" : `var(--easy-${ic.color || "accent"})`;
  const filled = ic.shape === "circle" || ic.shape === "square";
  const v = filled
    ? { "--icon-bg": color, "--icon-fg": brand ? "var(--brand-fg, #ffffff)" : "var(--easy-background)", "--icon-hover-bg": color, "--icon-hover": "brightness(1.12)" }
    : { "--icon-bg": "transparent", "--icon-fg": color, "--icon-hover-bg": "var(--easy-line)", "--icon-hover": "none" };
  return Object.entries(v).map(([k, x]) => `${k}: ${x};`).join(" ");
}

export function themeFontsUrl(theme: Theme | null | undefined): string | null {
  return googleFontsUrl([theme?.fonts?.heading || "Inter", theme?.fonts?.body || "Inter"]);
}
