import type { Metadata } from "next";
import { roomOrder, roomPhotos } from "@/config/editorial";
import { branding, photos } from "@/config/photos";
import { rates } from "@/config/rates";
import { canonicalLanguages, indexable, site, siteUrl, type Locale } from "@/config/site";
import { content } from "@/dictionaries/site";
import { formatCOP } from "@/lib/booking";

export function metadataFor(locale: Locale): Metadata {
  const { title, description, social } = content[locale].meta;
  const origin = indexable ? siteUrl : undefined;
  const url = origin ? `${origin}/${locale}` : undefined;
  const image = origin ? { url: `${origin}${branding.social}`, alt: social, width: 1200, height: 630 } : undefined;
  return {
    title, description,
    robots: { index: indexable, follow: indexable },
    ...(origin && { metadataBase: new URL(origin), alternates: { canonical: url, languages: canonicalLanguages(origin) } }),
    openGraph: {
      type: "website", siteName: site.name, title, description, url,
      locale: locale === "es" ? "es_CO" : "en_US", alternateLocale: locale === "es" ? "en_US" : "es_CO",
      ...(image && { images: [image] }),
    },
    twitter: { card: "summary_large_image", title, description, ...(image && { images: [image] }) },
    ...(origin && process.env.GOOGLE_SITE_VERIFICATION && { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } }),
  };
}

export function lodgingJson(locale: Locale) {
  const t = content[locale];
  const origin = indexable ? siteUrl : undefined;
  const amenity = (name: string) => ({ "@type": "LocationFeatureSpecification", name, value: true });
  const nightly = Object.values(rates.rooms).flatMap((room) => Object.values(room.nightly));
  const lodging = {
    "@context": "https://schema.org",
    "@type": "LodgingBusiness",
    name: site.name,
    description: t.meta.description,
    telephone: `+${site.phoneDigits}`,
    address: {
      "@type": "PostalAddress",
      streetAddress: t.location.street,
      addressLocality: site.address.locality,
      addressRegion: site.address.region,
      addressCountry: site.address.country,
    },
    ...(origin && {
      "@id": `${origin}/es#hospedaje-zd`,
      url: `${origin}/${locale}`, logo: `${origin}${branding.src}`,
      image: [photos.sign, photos.queen2, photos.hallway1].map((photo) => `${origin}${photo.src}`),
    }),
    ...(site.maps && { hasMap: site.maps }),
    ...(site.checkOut.confirmed && { checkoutTime: site.checkOut.time }),
    contactPoint: { "@type": "ContactPoint", telephone: `+${site.phoneDigits}` },
    petsAllowed: true,
    amenityFeature: t.benefits.filter((_, i) => [0, 2, 3, 4, 5].includes(i)).map(amenity),
    priceRange: `${formatCOP(Math.min(...nightly), locale)} – ${formatCOP(Math.max(...nightly), locale)} COP`,
    containsPlace: roomOrder.map((id) => ({
      "@type": "HotelRoom",
      name: rates.rooms[id].name[locale],
      description: t.rooms[id].body,
      bed: t.compare[id][0],
      occupancy: { "@type": "QuantitativeValue", maxValue: 2 },
      amenityFeature: [t.benefits[2], t.benefits[3]].map(amenity),
      ...(origin && { image: `${origin}${roomPhotos[id][0].src}` }),
    })),
  };
  return JSON.stringify(lodging).replace(/</g, "\\u003c");
}
