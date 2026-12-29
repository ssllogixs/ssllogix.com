"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[App Error]", error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#050D26] px-4 text-center">
      <div className="glass-panel max-w-lg rounded-3xl p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FF5A00]/20 text-[#FFA800]">
          <AlertTriangle className="h-7 w-7" />
        </div>
        <h1 className="mt-6 font-display text-3xl font-bold text-white">
          Something Interrupted the Stream
        </h1>
        <p className="mt-3 text-sm text-[#F4F7FC]/75">
          An unexpected error occurred while rendering this view. You can retry immediately or return home.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={reset} className="btn-luxury px-6 py-3 text-sm">
            <RotateCcw className="h-4 w-4" />
            <span>Retry View</span>
          </button>
          <Link href="/" className="btn-ghost px-6 py-3 text-sm">
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
}
