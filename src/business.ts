/**
 * The facts in Site settings → Business details, written as schema.org
 * JSON-LD for search engines and maps (https://schema.org/LocalBusiness,
 * https://developers.google.com/search/docs/appearance/structured-data/local-business).
 * Visitors never see it. It goes on the home page only.
 */
import { contactHref } from "./components/contact";

/** Days in the order schema.org and the editor list them. */
export const weekDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

/** Contact kinds that are a page about the business elsewhere (sameAs), not a way to reach it. */
const notProfiles = new Set(["phone", "sms", "email", "whatsapp"]);

const text = (v: unknown): string => (typeof v === "string" ? v.trim() : "");

/**
 * "10", "10:00", "10am", "8 pm", "20:30" → "10:00", "20:00", "20:30".
 * Anything else is left out rather than published wrong.
 */
export function clock(value: unknown): string | null {
  const m = text(value).toLowerCase().replace(/\./g, "").match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/);
  if (!m) return null;
  let h = Number(m[1]);
  const min = Number(m[2] ?? 0);
  if (m[3]) {
    if (h < 1 || h > 12) return null;
    h = (h % 12) + (m[3] === "pm" ? 12 : 0);
  }
  if (h > 24 || min > 59) return null;
  return `${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
}

export interface BusinessContext {
  /** The site's address, e.g. https://goldbegone.com/. */
  url: string;
  /** The home page's Google description, used when the business has none of its own. */
  description?: string;
  /** An absolute picture address (the home page's sharing image). */
  image?: string;
  /** An absolute address of the site's logo or icon. */
  logo?: string;
}

/** The JSON-LD object, or null when Business details are off or empty. */
export function businessData(settings: any, ctx: BusinessContext): Record<string, unknown> | null {
  const b = settings?.business;
  if (!b?.show) return null;
  const name = text(settings?.businessName);
  if (!name) return null;
  const type = text(b.type) || "LocalBusiness";
  const data: Record<string, unknown> = { "@context": "https://schema.org", "@type": type, name, url: ctx.url };

  const description = text(b.description) || text(ctx.description);
  if (description) data.description = description;
  if (ctx.image) data.image = ctx.image;
  if (ctx.logo) data.logo = ctx.logo;

  const phone = text(settings?.phoneDial).replace(/[^\d]/g, "");
  if (phone) data.telephone = `+${phone}`;
  const email = text(b.email);
  if (email) data.email = email;

  // No street means customers don't visit (a service-area business): the town still places it on the map.
  const address: Record<string, string> = { "@type": "PostalAddress" };
  const parts: [string, unknown][] = [
    ["streetAddress", b.street],
    ["addressLocality", b.town],
    ["addressRegion", b.region],
    ["postalCode", b.postalCode],
    ["addressCountry", b.country],
  ];
  for (const [key, value] of parts) if (text(value)) address[key] = text(value);
  if (Object.keys(address).length > 1) data.address = address;

  const areas = (b.areaServed ?? []).map(text).filter(Boolean);
  if (areas.length) data.areaServed = areas;

  if (type !== "Organization") {
    const hours = (b.hours ?? []).flatMap((h: any) => {
      const days = weekDays.filter((d) => (h?.days ?? []).includes(d));
      const opens = clock(h?.opens);
      const closes = clock(h?.closes);
      return days.length && opens && closes ? [{ "@type": "OpeningHoursSpecification", dayOfWeek: days, opens, closes }] : [];
    });
    if (hours.length) data.openingHoursSpecification = hours;
    const price = text(b.priceRange);
    if (price) data.priceRange = price;
  }

  const founded = text(b.founded);
  if (/^\d{4}$/.test(founded)) data.foundingDate = founded;

  const profiles = [
    ...(settings?.links ?? [])
      .filter((l: any) => l?.kind && !notProfiles.has(l.kind))
      .map((l: any) => contactHref(l.kind, l.url, null)),
    ...(b.profiles ?? []).map(text),
  ].filter((u): u is string => !!u && /^https?:\/\//i.test(u));
  if (profiles.length) data.sameAs = [...new Set(profiles)];

  return data;
}

/** The object as a <script type="application/ld+json"> body: "<" escaped so it can't end the script early. */
export const jsonLd = (data: Record<string, unknown>): string => JSON.stringify(data).replace(/</g, "\\u003c");
