import { About } from "@/components/site/about";
import { Calculator } from "@/components/site/calculator";
import { Coaches } from "@/components/site/coaches";
import { Contact } from "@/components/site/contact";
import { Faq } from "@/components/site/faq";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { Hero } from "@/components/site/hero";
import { InfoStrip } from "@/components/site/info-strip";
import { Plans } from "@/components/site/plans";
import { Services } from "@/components/site/services";
import { Testimonials } from "@/components/site/testimonials";
import { WhatsAppFloat } from "@/components/site/whatsapp-float";
import { Why } from "@/components/site/why";
import { SmoothScroll } from "@/components/ui/smooth-scroll";
import { getSiteData } from "@/lib/data";
import { phoneToTel } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await getSiteData();
  const { settings } = data;
  const { club, branding } = settings;
  const minPrice = data.plans.length ? Math.min(...data.plans.map((p) => p.price)) : 500;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SportsActivityLocation",
    name: club.nameEn,
    alternateName: club.nameAr,
    telephone: club.phone,
    address: { "@type": "PostalAddress", addressLocality: "صنعاء", addressCountry: "YE", streetAddress: club.address },
    openingHours: "Mo-Su 08:00-24:00",
    ...(club.instagramUrl ? { sameAs: [club.instagramUrl] } : {}),
  };

  return (
    <>
      <SmoothScroll />
      <Header
        logoUrl={branding.logoUrl}
        plate={branding.logoPlate}
        name={club.nameEn}
        phone={club.phone}
        phoneHref={phoneToTel(club.phone)}
      />
      <main>
        <Hero settings={settings} />
        <InfoStrip club={club} minPrice={minPrice} />
        <About settings={settings} />
        <Why features={data.features} />
        <Services services={data.services} whatsappUrl={club.whatsappUrl} />
        <Plans plans={data.plans} whatsappUrl={club.whatsappUrl} />
        <Coaches coaches={data.coaches} whatsappUrl={club.whatsappUrl} />
        <Calculator whatsappUrl={club.whatsappUrl} />
        <Testimonials items={data.testimonials} whatsappUrl={club.whatsappUrl} />
        <Faq items={data.faqs} />
        <Contact club={club} />
      </main>
      <Footer settings={settings} />
      <WhatsAppFloat href={club.whatsappUrl} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
