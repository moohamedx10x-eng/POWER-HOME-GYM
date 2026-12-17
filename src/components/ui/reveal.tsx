"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { motionTiming } from "@/lib/design/tokens";

export type RevealVariant = "up" | "fade" | "fromStart" | "fromEnd" | "scale" | "mask";

const variants: Record<RevealVariant, Variants> = {
  up: { hidden: { opacity: 0, y: 36 }, show: { opacity: 1, y: 0 } },
  fade: { hidden: { opacity: 0 }, show: { opacity: 1 } },
  // RTL: "start" is the right-hand side
  fromStart: { hidden: { opacity: 0, x: 64 }, show: { opacity: 1, x: 0 } },
  fromEnd: { hidden: { opacity: 0, x: -64 }, show: { opacity: 1, x: 0 } },
  scale: { hidden: { opacity: 0, scale: 0.94 }, show: { opacity: 1, scale: 1 } },
  mask: {
    hidden: { clipPath: "inset(0 0 100% 0)", opacity: 0.4 },
    show: { clipPath: "inset(0 0 0% 0)", opacity: 1 },
  },
};

export function Reveal({
  children,
  variant = "up",
  delay = 0,
  className,
  duration = motionTiming.reveal,
}: {
  children: ReactNode;
  variant?: RevealVariant;
  delay?: number;
  className?: string;
  duration?: number;
}) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      variants={variants[variant]}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "0px 0px -80px 0px", amount: 0.15 }}
      transition={{ duration, delay, ease: motionTiming.ease }}
    >
      {children}
    </motion.div>
  );
}
