"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { cn } from "@/lib/utils";

gsap.registerPlugin(SplitText, useGSAP);

/**
 * Heading that assembles itself character by character (GSAP SplitText).
 * Screen readers get the plain text: SplitText keeps an aria-label on the
 * parent and hides the split pieces. Hidden only once scripting is known to
 * run (html.js, set in the root layout), so it reads fine with JS off.
 */
export default function SplitReveal({
  as: Tag = "h1",
  className,
  children,
  delay = 0,
  stagger = 0.035,
}: {
  as?: ElementType;
  className?: string;
  children: ReactNode;
  delay?: number;
  stagger?: number;
}) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.set(el, { autoAlpha: 1 });
        return;
      }
      const split = SplitText.create(el, { type: "chars,words", charsClass: "split-char", aria: "auto" });
      gsap.set(el, { autoAlpha: 1 });
      gsap.from(split.chars, {
        yPercent: 110,
        rotate: 8,
        autoAlpha: 0,
        filter: "blur(8px)",
        duration: 0.9,
        ease: "expo.out",
        stagger,
        delay,
      });
      return () => split.revert();
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} data-split="" className={cn(className)}>
      {children}
    </Tag>
  );
}
