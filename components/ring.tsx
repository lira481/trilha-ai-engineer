"use client";

import { motion } from "motion/react";

/** Anel de progresso, de 0 a 1. */
export function Ring({ value, size = 44, width = 4 }: { value: number; size?: number; width?: number }) {
  const r = (size - width) / 2;
  const c = { cx: size / 2, cy: size / 2, r, fill: "none", strokeWidth: width };
  return (
    <svg width={size} height={size} className="-rotate-90" aria-hidden>
      <circle {...c} stroke="var(--line)" opacity={0.6} />
      {value > 0 && (
        <motion.circle
          {...c}
          stroke="var(--c, var(--accent))"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: value }}
          transition={{ type: "spring", stiffness: 60, damping: 18 }}
        />
      )}
    </svg>
  );
}
