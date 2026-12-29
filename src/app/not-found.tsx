import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#050D26] px-4 text-center">
      <div className="glass-panel max-w-lg rounded-3xl p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0033A8]/50 text-[#00D4FF]">
          <Compass className="h-7 w-7" />
        </div>
        <p className="mt-6 text-xs font-bold uppercase tracking-[0.24em] text-[#FFA800]">
          Error 404
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold text-white">
          Coordinates Not Found
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#F4F7FC]/75">
          The page you requested has moved, been archived, or does not exist in this universe.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-luxury px-6 py-3 text-sm">
            <ArrowLeft className="h-4 w-4" />
            <span>Return Home</span>
          </Link>
          <Link href="/services" className="btn-ghost px-6 py-3 text-sm">
            Browse Services
          </Link>
        </div>
      </div>
    </div>
  );
}
