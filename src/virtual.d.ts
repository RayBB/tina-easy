declare module "virtual:tina-easy/elements" {
  const elements: Record<string, (props: { el: any; phoneDial?: string | null; links?: any[] | null; lang?: string; alternates?: import("./i18n").Alternate[]; posts?: import("./blog").PostItem[]; priority?: import("./images").Priority }) => any>;
  export default elements;
}

/** The site's own setup, from tinaEasy({ languages, blog }) and its generated Tina client. */
declare module "virtual:tina-easy/site" {
  /** The site's generated Tina client (tina/__generated__/client). */
  export const client: any;
  /** Main language first; empty on one-language sites. */
  export const languages: string[];
  export const blog: boolean;
  /** "cloudflare": pictures go through Cloudflare's image resizing (see images.ts). */
  export const images: "cloudflare" | null;
  /** Width and height of each picture in public/, by address ("/uploads/a.jpg"). Empty outside `astro build`. */
  export const imageSizes: Record<string, [number, number]>;
}
