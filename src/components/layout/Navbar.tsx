"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  Menu,
  X,
  Sparkles,
  Search,
  ArrowRight,
  Pause,
  Play,
} from "lucide-react";
import { cn, SERVICE_CATEGORY_LABELS, sanitizeHref } from "@/lib/utils";
import { useMotionStore } from "@/three/clock";
import { ServiceIcon } from "@/components/ui/ServiceIcon";

export interface NavServiceSummary {
  slug: string;
  name: string;
  category: string;
  icon: string;
}

interface NavbarProps {
  brandName: string;
  logoLightUrl: string;
  ctaLabel: string;
  ctaHref: string;
  links: Array<{ label: string; href: string; megaMenu?: boolean }>;
  services: NavServiceSummary[];
  counts: {
    caseStudies: number;
    posts: number;
    testimonials: number;
    clients: number;
    careers: number;
  };
}

interface SearchResults {
  services: Array<{ slug: string; name: string; category: string }>;
  posts: Array<{ slug: string; title: string; category: string }>;
  caseStudies: Array<{ slug: string; title: string; headlineMetric: string }>;
  faqs: Array<{ id: string; question: string }>;
  careers: Array<{ slug: string; title: string; location: string }>;
}

export function Navbar({
  brandName,
  logoLightUrl,
  ctaLabel,
  ctaHref,
  links,
  services,
  counts,
}: NavbarProps) {
  const pathname = usePathname();
  const motionEnabled = useMotionStore((s) => s.motionEnabled);
  const toggleMotion = useMotionStore((s) => s.toggleMotion);

  const [scrolled, setScrolled] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResults | null>(null);
  const [searching, setSearching] = useState(false);

  // Filter links for empty published sections (Section 4)
  const visibleLinks = links.filter((link) => {
    if (link.href === "/portfolio" && counts.caseStudies === 0) return false;
    if (link.href === "/blog" && counts.posts === 0) return false;
    if (link.href === "/clients" && counts.testimonials === 0 && counts.clients === 0) return false;
    if (link.href === "/careers" && counts.careers === 0) return false;
    return true;
  });

  // Group services by category for mega-menu
  const groupedServices = Object.keys(SERVICE_CATEGORY_LABELS).map((cat) => ({
    category: cat,
    label: SERVICE_CATEGORY_LABELS[cat],
    items: services.filter((s) => s.category === cat),
  })).filter((g) => g.items.length > 0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMegaOpen(false);
    setDrawerOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setMegaOpen(false);
        setSearchOpen(false);
        setDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults(null);
      return;
    }
    const ctrl = new AbortController();
    const timer = window.setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query.trim())}`, {
          signal: ctrl.signal,
        });
        const json = await res.json();
        if (json.ok) setResults(json.data);
      } catch {
        // ignore abort
      } finally {
        setSearching(false);
      }
    }, 220);

    return () => {
      window.clearTimeout(timer);
      ctrl.abort();
    };
  }, [query]);

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-40 transition-all duration-300",
          scrolled
            ? "border-b border-white/10 bg-[#050D26]/85 py-3 shadow-2xl backdrop-blur-2xl"
            : "bg-gradient-to-b from-[#050D26]/85 to-transparent py-5"
        )}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5 focus:outline-none">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={logoLightUrl || "/brand/ssl-logics-light.svg"}
              alt={brandName}
              className="h-9 w-auto sm:h-10"
            />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
            {visibleLinks.map((link) => {
              const isActive =
                pathname === link.href ||
                (link.href !== "/" && pathname.startsWith(link.href));

              if (link.megaMenu) {
                return (
                  <div
                    key={link.href}
                    className="relative"
                    onMouseEnter={() => setMegaOpen(true)}
                    onMouseLeave={() => setMegaOpen(false)}
                  >
                    <button
                      type="button"
                      onClick={() => setMegaOpen((o) => !o)}
                      aria-expanded={megaOpen}
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-sm font-medium transition",
                        isActive || megaOpen
                          ? "bg-white/10 text-[#00D4FF]"
                          : "text-[#F4F7FC]/80 hover:bg-white/5 hover:text-white"
                      )}
                    >
                      <span>{link.label}</span>
                      <ChevronDown
                        className={cn(
                          "h-3.5 w-3.5 transition-transform duration-200",
                          megaOpen && "rotate-180"
                        )}
                      />
                    </button>

                    {megaOpen && (
                      <div className="absolute left-1/2 top-full w-[min(92vw,920px)] -translate-x-1/2 pt-3">
                        <div className="glass-panel rounded-3xl p-6">
                          <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
                            <div>
                              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#00D4FF]">
                                20 Specialized Capabilities
                              </p>
                              <p className="text-sm text-[#F4F7FC]/70">
                                Full-stack engineering, AI intelligence, growth &amp; academic mentorship
                              </p>
                            </div>
                            <Link
                              href="/services"
                              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#006BFF]"
                            >
                              <span>All Services</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                          </div>

                          <div className="grid grid-cols-3 gap-5">
                            {groupedServices.map((group) => (
                              <div key={group.category} className="space-y-2">
                                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#FFA800]">
                                  {group.label}
                                </p>
                                <ul className="space-y-1">
                                  {group.items.map((svc) => (
                                    <li key={svc.slug}>
                                      <Link
                                        href={`/services/${svc.slug}`}
                                        className="group flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs text-[#F4F7FC]/80 transition hover:bg-white/8 hover:text-white"
                                      >
                                        <ServiceIcon
                                          name={svc.icon}
                                          className="h-3.5 w-3.5 text-[#00D4FF] transition group-hover:text-[#FFA800]"
                                        />
                                        <span>{svc.name}</span>
                                      </Link>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <Link
                  key={link.href}
                  href={sanitizeHref(link.href)}
                  className={cn(
                    "rounded-full px-3.5 py-2 text-sm font-medium transition",
                    isActive
                      ? "bg-white/10 text-[#00D4FF]"
                      : "text-[#F4F7FC]/80 hover:bg-white/5 hover:text-white"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search site"
              title="Search (Ctrl+K)"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-[#F4F7FC]/80 transition hover:border-[#00D4FF]/50 hover:text-[#00D4FF]"
            >
              <Search className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={toggleMotion}
              aria-label={motionEnabled ? "Disable 3D motion" : "Enable 3D motion"}
              title={motionEnabled ? "Motion: On (click to pause 3D)" : "Motion: Off (click to enable 3D)"}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 text-xs font-medium text-[#F4F7FC]/80 transition hover:border-[#00D4FF]/50 hover:text-white"
            >
              {motionEnabled ? (
                <>
                  <Pause className="h-3.5 w-3.5 text-[#00D4FF]" />
                  <span className="hidden sm:inline">3D On</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 text-[#FFA800]" />
                  <span className="hidden sm:inline">3D Off</span>
                </>
              )}
            </button>

            <Link
              href={sanitizeHref(ctaHref)}
              className="btn-luxury hidden px-5 py-2 text-sm sm:inline-flex"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{ctaLabel}</span>
            </Link>

            <button
              type="button"
              onClick={() => setDrawerOpen((o) => !o)}
              aria-label="Toggle navigation menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white lg:hidden"
            >
              {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-[#050D26]/80 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="absolute inset-y-0 right-0 flex w-[min(86vw,360px)] flex-col border-l border-white/10 bg-[#0B1A42]/95 p-6 shadow-2xl backdrop-blur-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <span className="font-display text-lg font-bold text-white">{brandName}</span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded-full bg-white/10 p-2 text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <nav className="mt-6 flex flex-1 flex-col gap-1.5 overflow-y-auto">
              {visibleLinks.map((link) => (
                <Link
                  key={link.href}
                  href={sanitizeHref(link.href)}
                  onClick={() => setDrawerOpen(false)}
                  className="rounded-xl px-4 py-3 text-base font-medium text-[#F4F7FC]/90 transition hover:bg-white/10 hover:text-[#00D4FF]"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/free-audit"
                onClick={() => setDrawerOpen(false)}
                className="rounded-xl px-4 py-3 text-base font-medium text-[#F4F7FC]/90 transition hover:bg-white/10 hover:text-[#00D4FF]"
              >
                Free Website Audit
              </Link>
              <Link
                href="/support"
                onClick={() => setDrawerOpen(false)}
                className="rounded-xl px-4 py-3 text-base font-medium text-[#F4F7FC]/90 transition hover:bg-white/10 hover:text-[#00D4FF]"
              >
                Support Tickets
              </Link>
              <Link
                href="/faq"
                onClick={() => setDrawerOpen(false)}
                className="rounded-xl px-4 py-3 text-base font-medium text-[#F4F7FC]/90 transition hover:bg-white/10 hover:text-[#00D4FF]"
              >
                FAQ
              </Link>
              <Link
                href="/contact"
                onClick={() => setDrawerOpen(false)}
                className="rounded-xl px-4 py-3 text-base font-medium text-[#F4F7FC]/90 transition hover:bg-white/10 hover:text-[#00D4FF]"
              >
                Contact
              </Link>
            </nav>

            <div className="border-t border-white/10 pt-4">
              <Link
                href={sanitizeHref(ctaHref)}
                onClick={() => setDrawerOpen(false)}
                className="btn-luxury w-full py-3 text-sm"
              >
                {ctaLabel}
              </Link>
            </div>
          </aside>
        </div>
      )}

      {/* Global Search Modal (Module 23) */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-[#050D26]/80 px-4 pt-24 backdrop-blur-md">
          <div className="glass-panel w-full max-w-xl overflow-hidden rounded-3xl">
            <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4">
              <Search className="h-5 w-5 text-[#00D4FF]" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search services, FAQs, case studies, posts..."
                className="w-full bg-transparent text-sm text-white placeholder:text-white/40 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="rounded-full bg-white/10 p-1.5 text-white/70 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-96 overflow-y-auto p-4">
              {query.trim().length < 2 ? (
                <div className="space-y-2 p-2 text-xs text-white/50">
                  <p>Try searching for &ldquo;ERP&rdquo;, &ldquo;AI Chatbot&rdquo;, &ldquo;SEO&rdquo;, or &ldquo;FYP&rdquo;.</p>
                  <div className="flex flex-wrap gap-2 pt-2">
                    {["Web Development", "AI Automation", "SEO", "FYP"].map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => setQuery(chip)}
                        className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-white/80 hover:border-[#00D4FF]/50 hover:text-[#00D4FF]"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                </div>
              ) : searching ? (
                <p className="p-4 text-center text-xs text-white/60">Searching...</p>
              ) : results ? (
                <div className="space-y-4">
                  {results.services.length > 0 && (
                    <div>
                      <p className="mb-1.5 px-2 text-[11px] font-semibold uppercase tracking-wider text-[#00D4FF]">
                        Services
                      </p>
                      {results.services.map((s) => (
                        <Link
                          key={s.slug}
                          href={`/services/${s.slug}`}
                          onClick={() => setSearchOpen(false)}
                          className="flex items-center justify-between rounded-xl px-3 py-2 text-sm text-white hover:bg-white/10"
                        >
                          <span>{s.name}</span>
                          <span className="text-xs text-white/50">
                            {SERVICE_CATEGORY_LABELS[s.category] || s.category}
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}

                  {results.caseStudies.length > 0 && (
                    <div>
                      <p className="mb-1.5 px-2 text-[11px] font-semibold uppercase tracking-wider text-[#FFA800]">
                        Case Studies
                      </p>
                      {results.caseStudies.map((c) => (
                        <Link
                          key={c.slug}
                          href={`/portfolio/${c.slug}`}
                          onClick={() => setSearchOpen(false)}
                          className="flex items-center justify-between rounded-xl px-3 py-2 text-sm text-white hover:bg-white/10"
                        >
                          <span>{c.title}</span>
                          <span className="text-xs text-[#00D4FF]">{c.headlineMetric}</span>
                        </Link>
                      ))}
                    </div>
                  )}

                  {results.posts.length > 0 && (
                    <div>
                      <p className="mb-1.5 px-2 text-[11px] font-semibold uppercase tracking-wider text-[#00D4FF]">
                        Blog Posts
                      </p>
                      {results.posts.map((p) => (
                        <Link
                          key={p.slug}
                          href={`/blog/${p.slug}`}
                          onClick={() => setSearchOpen(false)}
                          className="block rounded-xl px-3 py-2 text-sm text-white hover:bg-white/10"
                        >
                          {p.title}
                        </Link>
                      ))}
                    </div>
                  )}

                  {results.faqs.length > 0 && (
                    <div>
                      <p className="mb-1.5 px-2 text-[11px] font-semibold uppercase tracking-wider text-[#00D4FF]">
                        FAQs
                      </p>
                      {results.faqs.map((f) => (
                        <Link
                          key={f.id}
                          href="/faq"
                          onClick={() => setSearchOpen(false)}
                          className="block rounded-xl px-3 py-2 text-sm text-white/90 hover:bg-white/10"
                        >
                          {f.question}
                        </Link>
                      ))}
                    </div>
                  )}

                  {results.careers.length > 0 && (
                    <div>
                      <p className="mb-1.5 px-2 text-[11px] font-semibold uppercase tracking-wider text-[#FFA800]">
                        Careers
                      </p>
                      {results.careers.map((c) => (
                        <Link
                          key={c.slug}
                          href={`/careers/${c.slug}`}
                          onClick={() => setSearchOpen(false)}
                          className="flex items-center justify-between rounded-xl px-3 py-2 text-sm text-white hover:bg-white/10"
                        >
                          <span>{c.title}</span>
                          <span className="text-xs text-white/50">{c.location}</span>
                        </Link>
                      ))}
                    </div>
                  )}

                  {results.services.length === 0 &&
                    results.caseStudies.length === 0 &&
                    results.posts.length === 0 &&
                    results.faqs.length === 0 &&
                    results.careers.length === 0 && (
                      <p className="p-4 text-center text-sm text-white/60">
                        No published matches found for &ldquo;{query}&rdquo;.
                      </p>
                    )}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
