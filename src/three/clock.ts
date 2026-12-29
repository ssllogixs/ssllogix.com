"use client";

import { create } from "zustand";

export type SceneName = "rocket" | "neural" | "growth" | "shield" | "prism";

interface MotionState {
  activeScene: SceneName;
  heroScene: SceneName;
  routeOverride: SceneName | null;
  motionEnabled: boolean;
  warpPulse: number; // timestamp of last route warp
  rocketLaunchPulse: number; // timestamp of last form submit success
  setHeroScene: (scene: SceneName) => void;
  setRouteScene: (pathname: string) => void;
  setMotionEnabled: (enabled: boolean) => void;
  toggleMotion: () => void;
  triggerWarp: () => void;
  triggerRocketLaunch: () => void;
}

export function resolveSceneFromRoute(pathname: string, heroScene: SceneName): SceneName {
  if (pathname === "/" || pathname === "") return heroScene;
  if (pathname.startsWith("/services/ai") || pathname.startsWith("/services/data") || pathname.startsWith("/fyp-assistance")) {
    return "neural";
  }
  if (
    pathname.startsWith("/services/seo") ||
    pathname.startsWith("/services/digital") ||
    pathname.startsWith("/services/social") ||
    pathname.startsWith("/services/paid") ||
    pathname.startsWith("/portfolio") ||
    pathname.startsWith("/free-audit") ||
    pathname.startsWith("/pricing")
  ) {
    return "growth";
  }
  if (
    pathname.startsWith("/services/maintenance") ||
    pathname.startsWith("/services/quality") ||
    pathname.startsWith("/services/customer") ||
    pathname.startsWith("/support") ||
    pathname.startsWith("/privacy") ||
    pathname.startsWith("/terms") ||
    pathname.startsWith("/cookies")
  ) {
    return "shield";
  }
  if (
    pathname.startsWith("/about") ||
    pathname.startsWith("/blog") ||
    pathname.startsWith("/clients") ||
    pathname.startsWith("/careers") ||
    pathname.startsWith("/services/graphic") ||
    pathname.startsWith("/services/content") ||
    pathname.startsWith("/services/blogging")
  ) {
    return "prism";
  }
  return "rocket";
}

export const useMotionStore = create<MotionState>((set, get) => ({
  activeScene: "rocket",
  heroScene: "rocket",
  routeOverride: null,
  motionEnabled: true,
  warpPulse: 0,
  rocketLaunchPulse: 0,

  setHeroScene: (scene) => {
    set((state) => ({
      heroScene: scene,
      activeScene: state.routeOverride ? state.routeOverride : scene,
    }));
  },

  setRouteScene: (pathname) => {
    const heroScene = get().heroScene;
    const isHome = pathname === "/" || pathname === "";
    const resolved = resolveSceneFromRoute(pathname, heroScene);
    set({
      routeOverride: isHome ? null : resolved,
      activeScene: resolved,
    });
  },

  setMotionEnabled: (enabled) => {
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem("ssl-motion-enabled", enabled ? "1" : "0");
      } catch {
        // ignore
      }
      document.documentElement.dataset.motion = enabled ? "on" : "off";
    }
    set({ motionEnabled: enabled });
  },

  toggleMotion: () => {
    const next = !get().motionEnabled;
    get().setMotionEnabled(next);
  },

  triggerWarp: () => set({ warpPulse: Date.now() }),
  triggerRocketLaunch: () => set({ rocketLaunchPulse: Date.now() }),
}));

/**
 * Shared mutable clock state written inside R3F's single useFrame loop
 * to keep 3D transforms, Lenis scroll, pointer parallax, and CSS variables in sync.
 */
export const motionClock = {
  scrollY: 0,
  scrollProgress: 0,
  pointerX: 0,
  pointerY: 0,
  targetPointerX: 0,
  targetPointerY: 0,
  warpIntensity: 0,
  rocketBoost: 0,
  elapsed: 0,
};
