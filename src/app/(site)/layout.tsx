import { getPublishedCounts, getSiteSettings } from "@/server/site-data";
import { getPublishedServices } from "@/server/catalog";
import { PersistentCanvas } from "@/three/Canvas";
import { Navbar, type NavServiceSummary } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CookieConsent } from "@/components/widgets/CookieConsent";
import { ChatbotWidget } from "@/components/widgets/ChatbotWidget";
import { JsonLd } from "@/components/ui/JsonLd";

export const dynamic = "force-dynamic";

export default async function SiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [settings, counts, rawServices] = await Promise.all([
    getSiteSettings(),
    getPublishedCounts(),
    getPublishedServices(),
  ]);
  const services: NavServiceSummary[] = rawServices.map((s) => ({
    slug: s.slug,
    name: s.name,
    category: s.category,
    icon: s.icon,
  }));

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: settings.brand.name,
    url: siteUrl,
    logo: `${siteUrl}${settings.brand.logoLightUrl}`,
    description: settings.seo.defaultDescription,
    contactPoint: {
      "@type": "ContactPoint",
      email: settings.contact.email,
      contactType: "customer service",
    },
  };

  return (
    <>
      <JsonLd data={orgJsonLd} />
      <PersistentCanvas
        serverMotionEnabled={settings.motion.enabled}
        bloomDesktop={settings.motion.bloomDesktop}
      />
      <Navbar
        brandName={settings.brand.name}
        logoLightUrl={settings.brand.logoLightUrl}
        ctaLabel={settings.nav.ctaLabel}
        ctaHref={settings.nav.ctaHref}
        links={settings.nav.links}
        services={services}
        counts={counts}
      />
      <main className="relative z-10 min-h-screen pt-20">{children}</main>
      <Footer settings={settings} counts={counts} />
      <ChatbotWidget enabled={settings.home.chatbotEnabled} />
      <CookieConsent />
    </>
  );
}
