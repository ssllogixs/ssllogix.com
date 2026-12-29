"use client";

import { useEffect, useRef } from "react";

declare global {
  interface Window {
    turnstile?: {
      render: (
        el: HTMLElement,
        opts: {
          sitekey: string;
          theme?: "dark" | "light" | "auto";
          callback: (token: string) => void;
          "expired-callback"?: () => void;
        }
      ) => string;
      remove?: (id: string) => void;
    };
  }
}

const TEST_SITE_KEY = "1x00000000000000000000AA";

export function TurnstileField({
  onToken,
}: {
  onToken: (token: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || TEST_SITE_KEY;

  useEffect(() => {
    // In local dev with Cloudflare dummy key, emit a dev pass token immediately while optionally loading widget
    if (siteKey === TEST_SITE_KEY && process.env.NODE_ENV !== "production") {
      onToken("dev-turnstile-pass");
      return;
    }

    let widgetId: string | null = null;
    const renderWidget = () => {
      if (!containerRef.current || !window.turnstile) return;
      widgetId = window.turnstile.render(containerRef.current, {
        sitekey: siteKey,
        theme: "dark",
        callback: (token) => onToken(token),
        "expired-callback": () => onToken(""),
      });
    };

    if (window.turnstile) {
      renderWidget();
    } else {
      const script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.defer = true;
      script.onload = renderWidget;
      document.head.appendChild(script);
    }

    return () => {
      if (widgetId && window.turnstile?.remove) {
        window.turnstile.remove(widgetId);
      }
    };
  }, [siteKey, onToken]);

  if (siteKey === TEST_SITE_KEY && process.env.NODE_ENV !== "production") {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-[#00D4FF]/20 bg-[#0B1A42]/50 px-3 py-2 text-xs text-[#F4F7FC]/70">
        <span className="h-2 w-2 rounded-full bg-emerald-400" />
        <span>Cloudflare Turnstile protection active (dev mode)</span>
      </div>
    );
  }

  return <div ref={containerRef} className="min-h-[65px]" />;
}
