/** A short, curated list of Google Fonts that work well for small sites. */
export interface FontDef {
  label: string;
  /** CSS fallback stack. */
  fallback: string;
  /** Weights to load. */
  weights: number[];
}

export const fonts: Record<string, FontDef> = {
  Inter: { label: "Inter (clean sans)", fallback: "sans-serif", weights: [300, 400, 600, 700, 900] },
  "Work Sans": { label: "Work Sans (warm sans)", fallback: "sans-serif", weights: [300, 400, 600, 700, 900] },
  Arimo: { label: "Arimo (plain, Arial-like sans)", fallback: "sans-serif", weights: [400, 500, 600, 700] },
  "DM Sans": { label: "DM Sans (friendly sans)", fallback: "sans-serif", weights: [300, 400, 600, 700, 900] },
  Manrope: { label: "Manrope (modern sans)", fallback: "sans-serif", weights: [300, 400, 600, 700, 800] },
  Poppins: { label: "Poppins (geometric sans)", fallback: "sans-serif", weights: [300, 400, 600, 700, 900] },
  Montserrat: { label: "Montserrat (wide sans)", fallback: "sans-serif", weights: [300, 400, 600, 700, 900] },
  "Space Grotesk": { label: "Space Grotesk (techy sans)", fallback: "sans-serif", weights: [300, 400, 600, 700] },
  "Archivo Black": { label: "Archivo Black (heavy display)", fallback: "sans-serif", weights: [400] },
  "Bebas Neue": { label: "Bebas Neue (tall display)", fallback: "sans-serif", weights: [400] },
  "Playfair Display": { label: "Playfair Display (elegant serif)", fallback: "serif", weights: [400, 600, 700, 900] },
  Fraunces: { label: "Fraunces (soft serif)", fallback: "serif", weights: [300, 400, 600, 700, 900] },
  Lora: { label: "Lora (book serif)", fallback: "serif", weights: [400, 600, 700] },
  Merriweather: { label: "Merriweather (sturdy serif)", fallback: "serif", weights: [300, 400, 700, 900] },
  "IBM Plex Mono": { label: "IBM Plex Mono (typewriter)", fallback: "monospace", weights: [300, 400, 600, 700] },
};

export const fontOptions = Object.entries(fonts).map(([value, f]) => ({ value, label: f.label }));

export function fontStack(name: string | null | undefined): string {
  const f = name && fonts[name];
  return f ? `"${name}", ${f.fallback}` : "sans-serif";
}

/** One Google Fonts stylesheet URL for the given font names. */
export function googleFontsUrl(names: (string | null | undefined)[]): string | null {
  const unique = [...new Set(names.filter((n): n is string => !!n && !!fonts[n]))];
  if (!unique.length) return null;
  const families = unique
    .map((n) => `family=${encodeURIComponent(n).replace(/%20/g, "+")}:wght@${fonts[n].weights.join(";")}`)
    .join("&");
  return `https://fonts.googleapis.com/css2?${families}&display=swap`;
}
