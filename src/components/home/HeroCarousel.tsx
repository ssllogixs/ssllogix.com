"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import useEmblaCarousel from "embla-carousel-react";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import { cn, sanitizeHref } from "@/lib/utils";
import { useMotionStore, type SceneName } from "@/three/clock";

export interface HeroSlideItem {
  id: string;
  eyebrow: string;
  headline: string;
  subline: string;
  ctaLabel: string;
  ctaHref: string;
  scene: string;
}

const VALID_SCENES = new Set<SceneName>(["rocket", "neural", "growth", "shield", "prism"]);

export function HeroCarousel({ slides }: { slides: HeroSlideItem[] }) {
  const setHeroScene = useMotionStore((s) => s.setHeroScene);
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, duration: 28 });
  const [selectedIndex, setSelectedIndex] = useState(0);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    const idx = emblaApi.selectedScrollSnap();
    setSelectedIndex(idx);
    const sceneName = slides[idx]?.scene as SceneName | undefined;
    if (sceneName && VALID_SCENES.has(sceneName)) {
      setHeroScene(sceneName);
    }
  }, [emblaApi, slides, setHeroScene]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on("select", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi, onSelect]);

  // Subtle luxury autoplay every 7s
  useEffect(() => {
    if (!emblaApi || slides.length <= 1) return;
    const id = window.setInterval(() => {
      emblaApi.scrollNext();
    }, 7000);
    return () => window.clearInterval(id);
  }, [emblaApi, slides.length]);

  if (!slides.length) return null;

  return (
    <section className="relative flex min-h-[calc(100vh-5rem)] items-center overflow-hidden py-12 lg:py-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <div className="overflow-hidden" ref={emblaRef}>
            <div className="flex">
              {slides.map((slide) => (
                <div key={slide.id} className="min-w-0 flex-[0_0_100%] pr-4">
                  <div className="motion-parallax space-y-6">
                    <div className="inline-flex items-center gap-2 rounded-full border border-[#00D4FF]/30 bg-[#0B1A42]/70 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#00D4FF] backdrop-blur-md">
                      <Sparkles className="h-3.5 w-3.5 text-[#FFA800]" />
                      <span>{slide.eyebrow}</span>
                    </div>

                    <h1 className="font-display text-4xl font-bold leading-[1.06] tracking-tight text-white sm:text-5xl lg:text-6xl">
                      <span className="text-gradient-luxury">{slide.headline}</span>
                    </h1>

                    <p className="max-w-2xl text-base leading-relaxed text-[#F4F7FC]/80 sm:text-lg">
                      {slide.subline}
                    </p>

                    <div className="flex flex-wrap items-center gap-4 pt-2">
                      <Link
                        href={sanitizeHref(slide.ctaHref)}
                        className="btn-luxury px-7 py-3.5 text-sm sm:text-base"
                      >
                        <span>{slide.ctaLabel}</span>
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                      <Link
                        href="/services"
                        className="btn-ghost px-6 py-3.5 text-sm sm:text-base"
                      >
                        Explore 20 Services
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Luxury Slide Controls & Scene Indicator */}
          {slides.length > 1 && (
            <div className="mt-10 flex flex-wrap items-center gap-5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => emblaApi?.scrollPrev()}
                  aria-label="Previous slide"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition hover:border-[#00D4FF] hover:bg-[#00D4FF]/15"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => emblaApi?.scrollNext()}
                  aria-label="Next slide"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition hover:border-[#00D4FF] hover:bg-[#00D4FF]/15"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                {slides.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => emblaApi?.scrollTo(idx)}
                    aria-label={`Go to slide ${idx + 1}: ${s.scene}`}
                    className={cn(
                      "h-2 rounded-full transition-all duration-300",
                      selectedIndex === idx
                        ? "w-10 bg-gradient-to-r from-[#00D4FF] to-[#FFA800]"
                        : "w-2.5 bg-white/25 hover:bg-white/50"
                    )}
                  />
                ))}
              </div>

              <span className="text-xs font-medium uppercase tracking-[0.2em] text-white/50">
                0{selectedIndex + 1} / 0{slides.length} · Scene: {slides[selectedIndex]?.scene}
              </span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
