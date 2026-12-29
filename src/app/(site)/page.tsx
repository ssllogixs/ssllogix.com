import Link from "next/link";
import { ArrowRight, Star, Sparkles, CheckCircle2 } from "lucide-react";
import {
  getPublishedHeroSlides,
  getPublishedServices,
  getPublishedCaseStudies,
  getPublishedTestimonials,
  getPublishedPosts,
} from "@/server/catalog";
import { getSiteSettings } from "@/server/site-data";
import { HeroCarousel, type HeroSlideItem } from "@/components/home/HeroCarousel";
import { LuxuryCard } from "@/components/ui/LuxuryCard";
import { ServiceIcon } from "@/components/ui/ServiceIcon";
import {
  formatDate,
  formatUsd,
  SERVICE_CATEGORY_LABELS,
  SERVICE_CATEGORY_PILLARS,
} from "@/lib/utils";

export const dynamic = "force-dynamic";

const FALLBACK_SLIDES: HeroSlideItem[] = [
  {
    id: "fallback-1",
    eyebrow: "SIGNATURE SOFTWARE & DIGITAL ENGINEERING",
    headline: "Architecting Digital Systems Built to Outlast Markets",
    subline:
      "Custom web platforms, enterprise ERPs, and luxury brand experiences engineered with surgical precision and cinematic motion.",
    ctaLabel: "Estimate Your Project",
    ctaHref: "/pricing",
    scene: "rocket",
  },
];

export default async function HomePage() {
  const [settings, slides, featuredServices, featuredCases, testimonials, posts] =
    await Promise.all([
      getSiteSettings(),
      getPublishedHeroSlides(),
      getPublishedServices({ featured: true }).then((list) => list.slice(0, 6)),
      getPublishedCaseStudies(2),
      getPublishedTestimonials(3),
      getPublishedPosts(3),
    ]);

  const activeSlides = slides.length > 0 ? slides : FALLBACK_SLIDES;

  return (
    <div className="space-y-24 pb-12">
      {/* 1. Hero: 5 slides with 3D scenes */}
      <HeroCarousel slides={activeSlides} />

      {/* 2. What We Do: 5 pillar titles linking to /what-we-do#pillar */}
      {settings.home.showWhatWeDo && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#00D4FF]">
                What We Do
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
                Five Disciplines. One Studio Standard.
              </h2>
            </div>
            <Link
              href="/what-we-do"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#00D4FF] hover:text-[#FFA800]"
            >
              <span>Explore All Pillars</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {SERVICE_CATEGORY_PILLARS.map((pillar, idx) => (
              <Link key={pillar.anchor} href={`/what-we-do#${pillar.anchor}`}>
                <LuxuryCard reveal className="flex h-full flex-col justify-between p-5">
                  <div>
                    <span className="font-display text-xs font-bold tracking-widest text-[#FFA800]">
                      0{idx + 1}
                    </span>
                    <h3 className="mt-3 font-display text-base font-bold text-white">
                      {pillar.title}
                    </h3>
                  </div>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#00D4FF]">
                    <span>Inspect Pillar</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </LuxuryCard>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 3. Services: 6 featured cards */}
      {settings.home.showServices && featuredServices.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#FFA800]">
                Featured Capabilities
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
                Engineered for Luxury Performance
              </h2>
            </div>
            <Link
              href="/services"
              className="btn-ghost px-5 py-2.5 text-sm"
            >
              <span>View All 20 Services</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredServices.map((svc) => (
              <Link key={svc.id} href={`/services/${svc.slug}`} className="group block">
                <LuxuryCard reveal className="flex h-full flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#00D4FF]/25 bg-[#0033A8]/40 text-[#00D4FF] transition group-hover:bg-[#006BFF] group-hover:text-white">
                        <ServiceIcon name={svc.icon} className="h-5 w-5" />
                      </div>
                      <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-medium text-white/70">
                        {SERVICE_CATEGORY_LABELS[svc.category] || svc.category}
                      </span>
                    </div>
                    <h3 className="mt-5 font-display text-xl font-bold text-white transition group-hover:text-[#00D4FF]">
                      {svc.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#F4F7FC]/75">
                      {svc.shortPitch}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
                    <span className="text-xs text-white/60">
                      From{" "}
                      <strong className="text-sm font-semibold text-[#FFA800]">
                        {formatUsd(svc.basePriceUsd)}
                      </strong>
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#00D4FF]">
                      <span>Details</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </LuxuryCard>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 4. Growth: 3 metrics + 2 published case studies (if any published) */}
      {settings.home.showGrowth && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="glass-panel rounded-3xl p-8 sm:p-10">
            <div className="grid gap-6 md:grid-cols-3">
              {settings.home.metrics.slice(0, 3).map((m) => (
                <div
                  key={m.label}
                  className="rounded-2xl border border-white/10 bg-[#050D26]/60 p-6 text-center"
                >
                  <p className="font-display text-4xl font-extrabold text-gradient-luxury">
                    {m.value}
                  </p>
                  <p className="mt-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#F4F7FC]/70">
                    {m.label}
                  </p>
                </div>
              ))}
            </div>

            {featuredCases.length > 0 && (
              <div className="mt-10 space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-2xl font-bold text-white">
                    Verified Outcomes
                  </h3>
                  <Link
                    href="/portfolio"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#00D4FF] hover:text-[#FFA800]"
                  >
                    <span>All Case Studies</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                  {featuredCases.map((c) => (
                    <Link key={c.id} href={`/portfolio/${c.slug}`} className="group block">
                      <LuxuryCard reveal className="h-full">
                        <span className="inline-flex rounded-full bg-[#FF5A00]/15 px-3 py-1 text-xs font-semibold text-[#FFA800]">
                          {c.headlineMetric}
                        </span>
                        <h4 className="mt-3 font-display text-xl font-bold text-white group-hover:text-[#00D4FF]">
                          {c.title}
                        </h4>
                        <p className="mt-2 text-sm text-[#F4F7FC]/75">{c.summary}</p>
                        <p className="mt-4 text-xs font-medium text-white/50">{c.clientName}</p>
                      </LuxuryCard>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* 5. Clients: 3 published reviews (hidden if 0 published) */}
      {settings.home.showClients && testimonials.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#00D4FF]">
                Client Endorsements
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold text-white">
                Trusted by Ambitious Teams
              </h2>
            </div>
            <Link href="/clients" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#00D4FF]">
              <span>View All Reviews</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <LuxuryCard key={t.id} reveal className="flex flex-col justify-between">
                <div>
                  <div className="flex gap-1 text-[#FFA800]">
                    {Array.from({ length: t.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-[#F4F7FC]/85">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>
                <div className="mt-6 border-t border-white/10 pt-4">
                  <p className="font-display text-sm font-bold text-white">{t.clientName}</p>
                  <p className="text-xs text-white/60">
                    {t.role}, {t.company}
                  </p>
                </div>
              </LuxuryCard>
            ))}
          </div>
        </section>
      )}

      {/* 6. About: concise 2-line teaser linking to /about */}
      {settings.home.showAbout && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <LuxuryCard reveal tilt={false} className="flex flex-col items-start justify-between gap-6 p-8 sm:flex-row sm:items-center sm:p-10">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#FFA800]">
                About SSL Logics
              </p>
              <p className="font-display text-2xl font-bold leading-snug text-white sm:text-3xl">
                Senior TypeScript architects, AI engineers, and growth strategists united in one studio.
              </p>
              <p className="text-sm text-[#F4F7FC]/75">
                Zero handoff friction, 100% IP ownership, and cinematic software engineered to perform at scale.
              </p>
            </div>
            <Link href="/about" className="btn-electric shrink-0 px-6 py-3 text-sm">
              <span>Meet the Studio</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </LuxuryCard>
        </section>
      )}

      {/* 7. Insights: 3 published posts (hidden if 0 published) */}
      {settings.home.showInsights && posts.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#00D4FF]">
                Insights &amp; Architecture Notes
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold text-white">
                Latest From Our Engineers
              </h2>
            </div>
            <Link href="/blog" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#00D4FF]">
              <span>Read All Articles</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {posts.map((post) => (
              <Link key={post.id} href={`/blog/${post.slug}`} className="group block">
                <LuxuryCard reveal className="flex h-full flex-col justify-between">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#FFA800]">
                      {post.category}
                    </span>
                    <h3 className="mt-2 font-display text-lg font-bold text-white group-hover:text-[#00D4FF]">
                      {post.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#F4F7FC]/75">{post.excerpt}</p>
                  </div>
                  <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3 text-xs text-white/55">
                    <span>{post.authorName}</span>
                    <span>{formatDate(post.publishedAt || post.createdAt)}</span>
                  </div>
                </LuxuryCard>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 8. CTA Band */}
      {settings.home.showCta && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl border border-[#00D4FF]/30 bg-gradient-to-br from-[#0B1A42] via-[#0033A8]/55 to-[#050D26] p-8 sm:p-14">
            <div className="relative z-10 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-2xl space-y-3">
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#FFA800]">
                  <Sparkles className="h-4 w-4" />
                  <span>Ready for Liftoff</span>
                </div>
                <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">
                  Turn Your Next System Into an Unfair Advantage
                </h2>
                <div className="flex flex-wrap gap-x-5 gap-y-2 pt-1 text-xs text-[#F4F7FC]/80">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#00D4FF]" /> Instant Quote Range
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#00D4FF]" /> Free Website Audit
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#00D4FF]" /> Senior-Led Delivery
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link href="/pricing" className="btn-luxury px-7 py-3.5 text-sm sm:text-base">
                  <span>Estimate Quote</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/contact" className="btn-ghost px-7 py-3.5 text-sm sm:text-base">
                  Book a Call
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
