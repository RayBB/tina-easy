/** Turns a contact link from Site settings into an href. */
export function contactHref(kind: string | null | undefined, url: string | null | undefined, phoneDial: string | null | undefined): string | null {
  const u = (url ?? "").trim();
  const phone = (u || phoneDial || "").replace(/[^\d+]/g, "");
  switch (kind) {
    case "phone":
      return phone ? `tel:${phone}` : null;
    case "sms":
      return phone ? `sms:${phone}` : null;
    case "whatsapp":
      if (/^https?:\/\//i.test(u)) return u;
      return phone ? `https://wa.me/${phone.replace(/^\+/, "")}` : null;
    case "email":
      return u ? (u.startsWith("mailto:") ? u : `mailto:${u}`) : null;
    default:
      return /^https?:\/\//i.test(u) ? u : null;
  }
}

export const contactLabels: Record<string, string> = {
  phone: "Call",
  sms: "Text message",
  email: "Email",
  x: "X (Twitter)",
  instagram: "Instagram",
  facebook: "Facebook",
  youtube: "YouTube",
  tiktok: "TikTok",
  whatsapp: "WhatsApp",
  linkedin: "LinkedIn",
  substack: "Substack",
  threads: "Threads",
  bluesky: "Bluesky",
  pinterest: "Pinterest",
  github: "GitHub",
  map: "Directions",
  website: "Website",
};

/** Each service's own colour, for icons set to "Brand". Services without one use the accent; "mono" means the theme's text colour. */
export const brandColors: Record<string, string> = {
  instagram: "#E1306C",
  facebook: "#1877F2",
  youtube: "#FF0000",
  whatsapp: "#25D366",
  linkedin: "#0A66C2",
  substack: "#FF6719",
  pinterest: "#E60023",
  bluesky: "#1185FE",
  x: "mono",
  tiktok: "mono",
  threads: "mono",
  github: "mono",
};

/** What a button does. Older content has no `action`: an empty link meant “call”. */
export const buttonAction = (b: any): "link" | "call" | "sms" | "whatsapp" => {
  if (b?.action) return b.action;
  const l = String(b?.link ?? "").trim();
  if (!l || /^tel:/i.test(l)) return "call";
  if (/^sms:/i.test(l)) return "sms";
  return "link";
};
