/**
 * Smaller, modern images through Cloudflare's image resizing, when the site
 * turns it on with tinaEasy({ images: "cloudflare" }).
 *
 * Each picture gets a srcset of /cdn-cgi/image/… versions in a few widths;
 * the browser picks the one that fits the screen, and Cloudflare sends AVIF
 * or WebP to browsers that take them. If resizing fails, Cloudflare sends the
 * original file instead (onerror=redirect).
 *
 * Only for pages built ahead of time by `astro build`, and only for the
 * site's own files (/uploads/…): the editor's live previews, `astro dev`,
 * outside addresses and SVG/GIF files keep the plain address. Resizing works
 * on the site's own domain (the zone needs Images → Transformations turned
 * on), not on *.workers.dev.
 */
import { images } from "virtual:tina-easy/site";

const WIDTHS = [400, 800, 1200, 1600, 2000];
const QUALITY = 75;

/** The address of `src` resized to `width` pixels wide (never enlarged). */
export function resized(src: string, width: number): string {
  return `/cdn-cgi/image/width=${width},quality=${QUALITY},format=auto,onerror=redirect${src}`;
}

/** Whether `src` can go through Cloudflare's resizing on this page. */
function resizable(src: unknown, prerendered: boolean): src is string {
  return (
    images === "cloudflare" && // only set in `astro build` (see astro.mjs)
    prerendered &&
    typeof src === "string" &&
    src.startsWith("/") &&
    !src.startsWith("//") &&
    !/\.(svg|gif)(\?|#|$)/i.test(src)
  );
}

export interface ImgAttrs {
  src: string;
  srcset?: string;
  sizes?: string;
  /** The biggest version, for the gallery's photo viewer. */
  "data-full"?: string;
  /** The picture as uploaded, for the fallback below. */
  "data-orig"?: string;
  onerror?: string;
}

/**
 * Where resizing isn't available (a *.workers.dev address, Transformations
 * off), /cdn-cgi/image/… answers 404: fall back to the picture as uploaded.
 */
const FALLBACK =
  "this.onerror=null;this.removeAttribute('srcset');this.removeAttribute('sizes');this.removeAttribute('data-full');this.src=this.dataset.orig";

/**
 * Attributes for an <img>: spread them onto the tag.
 *
 *   <img {...imgAttrs(el.src, "(max-width: 736px) 100vw, 50vw", Astro.isPrerendered)} alt="…" />
 *
 * `sizes` says how wide the picture shows on the page, so the browser can pick
 * the right width before the page is laid out.
 */
export function imgAttrs(src: string, sizes: string, prerendered: boolean): ImgAttrs {
  if (!resizable(src, prerendered)) return { src };
  return {
    src: resized(src, 1200),
    srcset: WIDTHS.map((w) => `${resized(src, w)} ${w}w`).join(", "),
    sizes,
    "data-full": resized(src, WIDTHS[WIDTHS.length - 1]),
    "data-orig": src,
    onerror: FALLBACK,
  };
}
