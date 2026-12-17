export const locales = ["es", "en"] as const;
export type Locale = (typeof locales)[number];
export const languageTags = { es: "es-CO", en: "en" } as const;
export const isLocale = (value: string): value is Locale => value === "es" || value === "en";

function httpsUrl(value: string | undefined) {
  if (!value) return undefined;
  try {
    const u = new URL(value);
    return u.protocol === "https:" && !u.username && !u.password ? u : undefined;
  } catch {
    return undefined;
  }
}

export const productionSiteUrl = "https://hospedaje-zd.vercel.app";
const publicUrl = httpsUrl(process.env.NEXT_PUBLIC_SITE_URL);
export const siteUrl = publicUrl && publicUrl.pathname === "/" && !publicUrl.search && !publicUrl.hash
  ? publicUrl.origin : productionSiteUrl;
export const isProductionBuild = process.env.NODE_ENV === "production" &&
  (process.env.VERCEL_TARGET_ENV ?? process.env.VERCEL_ENV ?? "production") === "production";
export const indexable = isProductionBuild;

function formatPhone(digits: string) {
  return `+${digits.slice(0, 2)} ${digits.slice(2, 5)} ${digits.slice(5, 8)} ${digits.slice(8)}`;
}

export const site = {
  name: "Hospedaje ZD",
  phoneDigits: "573214329863",
  get phone() { return formatPhone(this.phoneDigits); },
  get telephone() { return `tel:+${this.phoneDigits}`; },
  whatsappDigits: "573216704861",
  get whatsappPhone() { return formatPhone(this.whatsappDigits); },
  maps: httpsUrl(process.env.NEXT_PUBLIC_GOOGLE_MAPS_URL)?.href ?? "https://maps.app.goo.gl/ZB8d3oVMNxid4fW67",
  mapsEmbed: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3932.247288907135!2d-75.52217292497232!3d9.745108590347431!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8e58e51de2df8703%3A0xc9a286bb53c6e7a6!2sHospedaje%20ZD!5e0!3m2!1ses-419!2sco!4v1797462920998!5m2!1ses-419!2sco",
  googleReviewUrl: httpsUrl(process.env.NEXT_PUBLIC_GOOGLE_REVIEW_URL)?.href ?? "https://g.page/r/CabnxlO7hqLJEAE/review",
  address: { neighborhood: "Manga", locality: "San Onofre", region: "Sucre", country: "CO", landmark: "Terpel", direction: "Cartagena" },
  restaurant: "Restaurante y Asadero Mi Llanerita",
  capacity: 6,
  roomCount: 3,
  commercial: { rnt: "" },
};

export function whatsapp(message: string) {
  return `https://wa.me/${site.whatsappDigits}?text=${encodeURIComponent(message)}`;
}

export function canonicalLanguages(origin: string) {
  return { "es-CO": `${origin}/es`, en: `${origin}/en`, "x-default": `${origin}/es` };
}
