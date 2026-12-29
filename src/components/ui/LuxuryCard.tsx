"use client";

import { useRef, type HTMLAttributes, type MouseEvent } from "react";
import { cn } from "@/lib/utils";
import { useMotionStore } from "@/three/clock";

interface LuxuryCardProps extends HTMLAttributes<HTMLDivElement> {
  tilt?: boolean;
  reveal?: boolean;
}

export function LuxuryCard({
  className,
  children,
  tilt = true,
  reveal = false,
  ...props
}: LuxuryCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const motionEnabled = useMotionStore((s) => s.motionEnabled);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    el.style.setProperty("--card-mx", `${x}px`);
    el.style.setProperty("--card-my", `${y}px`);

    if (tilt && motionEnabled) {
      const rx = ((y / rect.height) - 0.5) * -7;
      const ry = ((x / rect.width) - 0.5) * 7;
      el.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-3px)`;
    }
  };

  const handleMouseLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.transform = "";
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={cn(
        "glass-card rounded-2xl p-6",
        reveal && "reveal-block",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
