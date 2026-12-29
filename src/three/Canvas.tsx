"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Canvas } from "@react-three/fiber";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import Lenis from "lenis";
import { Rocket } from "lucide-react";
import { motionClock, useMotionStore } from "./clock";
import { SceneDirector } from "./SceneDirector";

function supportsWebGL(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

interface PersistentCanvasProps {
  serverMotionEnabled?: boolean;
  bloomDesktop?: boolean;
}

export function PersistentCanvas({
  serverMotionEnabled = true,
  bloomDesktop = true,
}: PersistentCanvasProps) {
  const pathname = usePathname();
  const motionEnabled = useMotionStore((s) => s.motionEnabled);
  const setMotionEnabled = useMotionStore((s) => s.setMotionEnabled);
  const setRouteScene = useMotionStore((s) => s.setRouteScene);
  const triggerWarp = useMotionStore((s) => s.triggerWarp);
  const rocketLaunchPulse = useMotionStore((s) => s.rocketLaunchPulse);

  const [mountedAfterPaint, setMountedAfterPaint] = useState(false);
  const [hasWebGL, setHasWebGL] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const [showRocketToast, setShowRocketToast] = useState(false);

  // Sync route -> scene + trigger starfield warp on navigation
  useEffect(() => {
    setRouteScene(pathname);
    triggerWarp();
  }, [pathname, setRouteScene, triggerWarp]);

  // Show subtle rocket launch celebration badge on form submit success
  useEffect(() => {
    if (!rocketLaunchPulse) return;
    setShowRocketToast(true);
    const id = window.setTimeout(() => setShowRocketToast(false), 2400);
    return () => window.clearTimeout(id);
  }, [rocketLaunchPulse]);

  // Defer Canvas mount until after first paint + detect WebGL / reduced-motion / viewport
  useEffect(() => {
    const reducedMedia = window.matchMedia("(prefers-reduced-motion: reduce)");
    let storedPref: string | null = null;
    try {
      storedPref = window.localStorage.getItem("ssl-motion-enabled");
    } catch {
      // ignore
    }

    const initialMotion =
      storedPref !== null
        ? storedPref === "1"
        : serverMotionEnabled && !reducedMedia.matches;

    setMotionEnabled(initialMotion);
    setHasWebGL(supportsWebGL());

    const checkViewport = () => setIsMobile(window.innerWidth < 1024);
    checkViewport();
    window.addEventListener("resize", checkViewport);

    const onVisibility = () => setTabHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);

    // Mount WebGL after first paint for optimal LCP
    const rafId = window.requestAnimationFrame(() => {
      window.setTimeout(() => setMountedAfterPaint(true), 60);
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", checkViewport);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [serverMotionEnabled, setMotionEnabled]);

  // Lenis smooth scroll + pointer listener feeding motionClock
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      motionClock.targetPointerX = (e.clientX / window.innerWidth) * 2 - 1;
      motionClock.targetPointerY = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    let lenis: Lenis | null = null;
    let rafId = 0;

    if (motionEnabled) {
      lenis = new Lenis({
        duration: 1.05,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });

      const onScrollUpdate = () => {
        const scrollY = lenis ? lenis.scroll : window.scrollY;
        const maxScroll = Math.max(
          1,
          document.documentElement.scrollHeight - window.innerHeight
        );
        motionClock.scrollY = scrollY;
        motionClock.scrollProgress = Math.min(1, Math.max(0, scrollY / maxScroll));
      };

      lenis.on("scroll", onScrollUpdate);

      const raf = (time: number) => {
        lenis?.raf(time);
        rafId = window.requestAnimationFrame(raf);
      };
      rafId = window.requestAnimationFrame(raf);
    }

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      if (rafId) window.cancelAnimationFrame(rafId);
      lenis?.destroy();
    };
  }, [motionEnabled]);

  // IntersectionObserver driving CSS reveal-block animations across all public routes
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>(".reveal-block"));
    if (!nodes.length) return;
    if (!motionEnabled || typeof IntersectionObserver === "undefined") {
      nodes.forEach((n) => (n.dataset.revealed = "true"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            (entry.target as HTMLElement).dataset.revealed = "true";
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    nodes.forEach((n) => observer.observe(n));
    return () => observer.disconnect();
  }, [pathname, motionEnabled]);

  const renderWebGL = mountedAfterPaint && motionEnabled && hasWebGL;

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#050D26]"
      >
        {/* Static luxury fallback shown before WebGL mounts or when reduced-motion / no-WebGL */}
        <div
          className="absolute inset-0 bg-cover bg-center transition-opacity duration-700"
          style={{
            backgroundImage: "url('/brand/hero-fallback.svg')",
            opacity: renderWebGL ? 0.18 : 1,
          }}
        />

        {renderWebGL && (
          <Canvas
            dpr={[1, 1.5]}
            frameloop={tabHidden ? "never" : "always"}
            camera={{ position: [0, 0, 6.2], fov: 46, near: 0.1, far: 100 }}
            gl={{
              antialias: !isMobile,
              powerPreference: "high-performance",
              alpha: true,
            }}
          >
            <SceneDirector isMobile={isMobile} />
            {bloomDesktop && !isMobile && (
              <EffectComposer multisampling={0}>
                <Bloom
                  intensity={0.55}
                  luminanceThreshold={0.72}
                  luminanceSmoothing={0.35}
                  mipmapBlur
                />
              </EffectComposer>
            )}
          </Canvas>
        )}

        {/* Route transition starfield warp veil */}
        <div className="warp-veil absolute inset-0" />

        {/* Luxury vignette for crisp text readability */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 25% 25%, rgba(5,13,38,0.18) 0%, rgba(5,13,38,0.68) 65%, rgba(5,13,38,0.92) 100%)",
          }}
        />
      </div>

      {/* Form submission rocket launch feedback */}
      {showRocketToast && (
        <div
          aria-live="polite"
          className="animate-rocket-launch pointer-events-none fixed bottom-24 right-6 z-50 flex items-center gap-2.5 rounded-full border border-[#00D4FF]/40 bg-[#0B1A42]/90 px-4 py-2.5 text-sm font-semibold text-[#F4F7FC] shadow-2xl backdrop-blur-xl"
        >
          <Rocket className="h-4 w-4 text-[#FFA800]" />
          <span>Transmission Launched</span>
        </div>
      )}
    </>
  );
}
