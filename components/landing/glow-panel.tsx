"use client";

import { useShouldReduceMotion } from "@animate-ui/react/utils/motion";
import { useInView } from "motion/react";
import { type ReactNode, useRef } from "react";
import { GlowBorderCard } from "@/components/ui/glow-border-card";

// Mostly the panel tone with one safety-orange arc (theme tokens, so it follows light and dark), so the glow reads as a slow sweep, not a rainbow.
const ORANGE_ARC = [
  "var(--color-paper-3)",
  "var(--color-paper-3)",
  "var(--color-paper-3)",
  "var(--color-accent)",
  "var(--color-accent-text)",
  "var(--color-accent)",
  "var(--color-paper-3)",
  "var(--color-paper-3)",
  "var(--color-paper-3)",
  "var(--color-paper-3)",
];

/** Vengeance UI Glow Border Card, paused off screen and under reduced motion. */
export function GlowPanel({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const reduce = useShouldReduceMotion();

  return (
    <GlowBorderCard
      ref={ref}
      width="100%"
      height="auto"
      borderRadius="28px"
      animationDuration={8}
      gradientColors={ORANGE_ARC}
      paused={!inView || reduce}
    >
      <div className="w-full">{children}</div>
    </GlowBorderCard>
  );
}
