/**
 * Power Home — central design tokens (JS mirror of the CSS variables in globals.css).
 * Use these for values needed in TypeScript (motion timing, breakpoints, etc.).
 */
export const colors = {
  charcoal: "#0E0E0E",
  ink: "#111111",
  graphite: "#181818",
  orange: "#F97316",
  white: "#FFFFFF",
  soft: "#B8B8B8",
  bone: "#F4F2EE",
} as const;

export const typography = {
  heading: "Alexandria",
  body: "IBM Plex Sans Arabic",
  numeric: "Plus Jakarta Sans",
} as const;

export const spacing = { xs: 8, sm: 16, md: 24, lg: 40, xl: 64, "2xl": 96, "3xl": 144 } as const;
export const radius = { sm: 6, md: 12, lg: 20, xl: 28, pill: 999 } as const;

export const motionTiming = {
  fast: 0.18,
  base: 0.35,
  slow: 0.7,
  reveal: 0.85,
  stagger: 0.08,
  ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
} as const;

export const zIndex = { base: 1, raised: 10, header: 50, drawer: 60, float: 55, modal: 80, toast: 90 } as const;
export const breakpoints = { sm: 640, md: 768, lg: 1024, xl: 1280, "2xl": 1536 } as const;
export const containers = { content: 1320, narrow: 960, prose: 640 } as const;

export const buttonVariants = ["primary", "ghost", "dark", "light"] as const;
export type ButtonVariant = (typeof buttonVariants)[number];
