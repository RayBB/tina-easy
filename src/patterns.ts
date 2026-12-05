/**
 * Background patterns: small repeatable SVG tiles, drawn for Tina Easy.
 *
 * Each tile is drawn in its own small coordinate space (w × h) and then scaled
 * by the "size" setting. Lines keep a constant pixel thickness at any size.
 * Used both by the site (CSS background-image) and by the editor's pattern picker.
 */

export interface PatternDef {
  label: string;
  /** Tile width and height in drawing units. */
  w: number;
  h: number;
  /** "stroke" draws outlines; "fill" draws solid shapes. */
  kind: "stroke" | "fill";
  /** SVG shapes, in tile units. */
  shapes: string;
  /** A good default tile width in CSS px. */
  size: number;
}

const p = (d: string) => `<path d="${d}"/>`;
const c = (x: number, y: number, r: number) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
const H = 17.3205; // height of an equilateral triangle with side 20, and of a flat-top hexagon with side 10

export const patterns: Record<string, PatternDef> = {
  hexagons: {
    label: "Hexagons",
    w: 30,
    h: H,
    kind: "stroke",
    shapes: p(`M0 ${H / 2}L5 0H15L20 ${H / 2}L15 ${H}H5Z M20 ${H / 2}H30`),
    size: 120,
  },
  cubes: {
    label: "Cubes",
    w: 30,
    h: H,
    kind: "stroke",
    shapes: p(`M0 ${H / 2}L5 0H15L20 ${H / 2}L15 ${H}H5Z M20 ${H / 2}H30 M10 ${H / 2}L5 0 M10 ${H / 2}L20 ${H / 2} M10 ${H / 2}L5 ${H}`),
    size: 90,
  },
  triangles: {
    label: "Triangles",
    w: 20,
    h: H,
    kind: "stroke",
    shapes: p(`M0 0H20M0 ${H}H20M0 ${H}L10 0L20 ${H}M10 ${H}L20 0M0 0L10 ${H}`),
    size: 60,
  },
  diamonds: {
    label: "Diamonds",
    w: 20,
    h: 20,
    kind: "stroke",
    shapes: p("M10 0L20 10L10 20L0 10Z"),
    size: 48,
  },
  grid: {
    label: "Grid",
    w: 20,
    h: 20,
    kind: "stroke",
    shapes: p("M0 0V20M20 0V20M0 0H20M0 20H20"),
    size: 40,
  },
  bricks: {
    label: "Bricks",
    w: 20,
    h: 20,
    kind: "stroke",
    shapes: p("M0 0H20M0 10H20M0 20H20M0 0V10M20 0V10M10 10V20"),
    size: 48,
  },
  diagonal: {
    label: "Diagonal lines",
    w: 20,
    h: 20,
    kind: "stroke",
    shapes: p("M-5 5L5 -5M0 20L20 0M15 25L25 15"),
    size: 24,
  },
  crosshatch: {
    label: "Crosshatch",
    w: 20,
    h: 20,
    kind: "stroke",
    shapes: p("M-5 5L5 -5M0 20L20 0M15 25L25 15M-5 15L5 25M0 0L20 20M15 -5L25 5"),
    size: 28,
  },
  chevrons: {
    label: "Chevrons",
    w: 20,
    h: 12,
    kind: "stroke",
    shapes: p("M0 11L10 1L20 11"),
    size: 40,
  },
  waves: {
    label: "Waves",
    w: 40,
    h: 20,
    kind: "stroke",
    shapes: p("M0 10C6 0 14 0 20 10S34 20 40 10"),
    size: 80,
  },
  rings: {
    label: "Rings",
    w: 20,
    h: 20,
    kind: "stroke",
    shapes: c(10, 10, 6),
    size: 40,
  },
  plus: {
    label: "Plus signs",
    w: 20,
    h: 20,
    kind: "stroke",
    shapes: p("M10 6V14M6 10H14"),
    size: 32,
  },
  confetti: {
    label: "Confetti",
    w: 40,
    h: 40,
    kind: "stroke",
    shapes: p("M5 6l4 3M24 7l-3 4M34 19l4 2M13 23l-2 4M28 31l4-2M4 33l3 3M19 15l1 4M36 4l2 3"),
    size: 120,
  },
  dots: {
    label: "Dots",
    w: 20,
    h: 20,
    kind: "fill",
    shapes: c(10, 10, 1.6),
    size: 24,
  },
  dotsStaggered: {
    label: "Dots (staggered)",
    w: 20,
    h: 20,
    kind: "fill",
    shapes: c(5, 5, 1.4) + c(15, 15, 1.4),
    size: 32,
  },
  checker: {
    label: "Checker",
    w: 20,
    h: 20,
    kind: "fill",
    shapes: p("M0 0H10V10H0ZM10 10H20V20H10Z"),
    size: 32,
  },
  sparkles: {
    label: "Sparkles",
    w: 40,
    h: 40,
    kind: "fill",
    shapes:
      p("M10 5L11.2 8.8L15 10L11.2 11.2L10 15L8.8 11.2L5 10L8.8 8.8Z") +
      p("M30 25L30.8 27.2L33 28L30.8 28.8L30 31L29.2 28.8L27 28L29.2 27.2Z"),
    size: 90,
  },
};

export type PatternName = keyof typeof patterns;

export const patternOptions = [
  { value: "none", label: "None" },
  ...Object.entries(patterns).map(([value, def]) => ({ value, label: def.label })),
];

export interface PatternStyle {
  color?: string | null;
  /** 0–100 */
  opacity?: number | null;
  /** Line thickness in px (outline patterns only). */
  thickness?: number | null;
}

/** The pattern tile as a standalone SVG document. */
export function patternSvg(name: string, style: PatternStyle = {}): string | null {
  const def = patterns[name];
  if (!def) return null;
  const color = style.color || "#ffffff";
  const opacity = Math.max(0, Math.min(100, style.opacity ?? 10)) / 100;
  const paint =
    def.kind === "stroke"
      ? `fill="none" stroke="${color}" stroke-opacity="${opacity}" stroke-width="${style.thickness ?? 1}" stroke-linecap="round" stroke-linejoin="round"`
      : `fill="${color}" fill-opacity="${opacity}"`;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${def.w} ${def.h}" width="${def.w}" height="${def.h}">` +
    `<style>*{vector-effect:non-scaling-stroke}</style>` +
    `<g ${paint}>${def.shapes}</g></svg>`
  );
}

/** CSS `url(...)` for the pattern, or `none`. */
export function patternCssUrl(name: string | null | undefined, style: PatternStyle = {}): string {
  const svg = name ? patternSvg(name, style) : null;
  return svg ? `url("data:image/svg+xml,${encodeURIComponent(svg)}")` : "none";
}

/** Tile height for a given tile width, keeping the pattern's proportions. */
export function patternTileHeight(name: string, width: number): number {
  const def = patterns[name];
  return def ? (width * def.h) / def.w : width;
}
