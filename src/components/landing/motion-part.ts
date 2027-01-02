import type { CSSProperties } from "react";

export type Motion = "rise" | "slide" | "pop" | "grow" | "fade";

// Marks one moving part. The narrow delay is for parts that are stacked on small screens.
export function motionPart(motion: Motion, delay = 0, narrowDelay = delay) {
  return {
    "data-motion": motion,
    style: { "--delay": `${delay}s`, "--delay-narrow": `${narrowDelay}s` } as CSSProperties,
  };
}
