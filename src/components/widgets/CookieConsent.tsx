"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";

const STORAGE_KEY = "ssl-cookie-consent-v1";

export function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (!window.localStorage.getItem(STORAGE_KEY)) {
        const id = window.setTimeout(() => setVisible(true), 1200);
        return () => window.clearTimeout(id);
      }
    } catch {
      // ignore
    }
  }, []);

  const choose = (choice: "essential" | "accepted") => {
    try {
      window.localStorage.setItem(STORAGE_KEY, choice);
    } catch {
      // ignore
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie preferences"
      className="fixed bottom-4 left-4 right-4 z-40 mx-auto max-w-2xl rounded-2xl border border-[#00D4FF]/25 bg-[#0B1A42]/95 p-4 shadow-2xl backdrop-blur-2xl sm:left-6 sm:right-auto"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#00D4FF]" />
          <p className="text-xs leading-relaxed text-[#F4F7FC]/80">
            We use minimal essential cookies for security, motion preferences, and form protection. Read our{" "}
            <Link href="/cookies" className="text-[#00D4FF] underline">
              Cookie Policy
            </Link>
            .
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => choose("essential")}
            className="btn-ghost px-3.5 py-1.5 text-xs"
          >
            Essential Only
          </button>
          <button
            type="button"
            onClick={() => choose("accepted")}
            className="btn-luxury px-4 py-1.5 text-xs"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
