"use client";

import { useEffect, useRef, useState, type ReactNode, type Ref } from "react";
import type { Motion } from "@/components/landing/motion-part";
import "./motion.css";

type RevealProps = {
  as?: "div" | "ul" | "ol" | "li";
  // "wide" plays only when the parts are side by side, "narrow" only when they are stacked.
  on?: "all" | "wide" | "narrow";
  // Moves the whole element. Leave out when only the marked parts inside should move.
  motion?: Motion;
  // How much of the element must be visible before it plays.
  threshold?: number;
  className?: string;
  children: ReactNode;
};

const LONGEST_SEQUENCE_MS = 4500;

// Plays the marked parts once, when the visitor scrolls to this element.
export function Reveal({
  as: Tag = "div",
  on = "all",
  motion,
  threshold = 0.15,
  className,
  children,
}: RevealProps) {
  const ref = useRef<HTMLElement>(null);
  const [state, setState] = useState<"waiting" | "playing" | "done">("waiting");

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    let timer: ReturnType<typeof setTimeout>;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.intersectionRatio >= threshold)) return;
        observer.disconnect();
        setState("playing");
        timer = setTimeout(() => setState("done"), LONGEST_SEQUENCE_MS);
      },
      { threshold },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      clearTimeout(timer);
    };
  }, [threshold]);

  return (
    <Tag
      ref={ref as Ref<never>}
      data-reveal={on}
      data-state={state}
      data-motion={motion}
      className={className}
    >
      {children}
    </Tag>
  );
}
