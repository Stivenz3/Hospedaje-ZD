import { notFound } from "next/navigation";
import { Packages } from "@/components/booking/packages";
import { Quote } from "@/components/booking/quote";
import { RoomSelectionProvider } from "@/components/booking/room-selection";
import { Footer } from "@/components/footer";
import { About, Hero } from "@/components/intro";
import { Navigation } from "@/components/navigation";
import { Comparison, Rooms } from "@/components/rooms";
import { Contact, Corporate, Faq, Location, Restaurant, Reviews, Services } from "@/components/visit";
import { isLocale } from "@/config/site";
import { lodgingJson, metadataFor } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return metadataFor(locale);
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: lodgingJson(locale) }} />
    <Navigation locale={locale} />
    <main id="contenido" tabIndex={-1}>
      <Hero locale={locale} />
      <About locale={locale} />
      <RoomSelectionProvider>
        <Rooms locale={locale} />
        <Comparison locale={locale} />
        <Packages locale={locale} />
        <Quote locale={locale} />
      </RoomSelectionProvider>
      <Restaurant locale={locale} />
      <Services locale={locale} />
      <Location locale={locale} />
      <Corporate locale={locale} />
      <Faq locale={locale} />
      <Reviews locale={locale} />
      <Contact locale={locale} />
    </main>
    <Footer locale={locale} />
  </>;
}
