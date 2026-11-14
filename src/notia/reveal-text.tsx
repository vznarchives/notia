"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The template's scroll-reveal sentence with Notia's words. Same markup as the template
 * (paragraph → one span per word → one span per character, coloured with the template's two tokens);
 * characters turn from the faint token to the dark one as the paragraph scrolls through the view.
 * With reduced motion (or Notia's Focus Override) the sentence is simply shown fully read.
 */
const DARK = "var(--token-2ddcea38-bb42-4986-8e36-4a45eb0c9596, rgb(31, 31, 31))";
const FAINT = "var(--token-4a25c684-3670-4b2a-bae7-5c23bcc7c2d3, rgba(31, 31, 31, 0.1))";

/** `lit` / `faint` default to the template's statement tokens; dark sections pass their own (read from the template markup). */
export function RevealText({ text, pStyle, lit: LIT = DARK, faint: DIM = FAINT }: { text: string; pStyle: React.CSSProperties; lit?: string; faint?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const total = text.replace(/\s/g, "").length;
  const [lit, setLit] = useState(total);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const html = document.documentElement;
    const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches || html.getAttribute("data-reduced-motion") === "true";
    let raf = 0;
    const update = () => {
      raf = 0;
      if (still()) return setLit(total);
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 when the paragraph's top enters the lower part of the screen, 1 when its bottom reaches the middle.
      const p = Math.min(1, Math.max(0, (vh * 0.9 - r.top) / (r.height + vh * 0.4)));
      setLit(Math.round(p * total));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [total]);

  let i = 0;
  const words = text.split(" ");
  return (
    <p ref={ref} style={pStyle} aria-label={text}>
      {words.map((w, wi) => (
        <span key={wi} aria-hidden="true">
          {[...w].map((ch, ci) => {
            const on = i++ < lit;
            return (
              <span key={ci} style={{ color: on ? LIT : DIM }}>
                {ch}
              </span>
            );
          })}
          {wi < words.length - 1 ? "\u00a0" : null}
        </span>
      ))}
    </p>
  );
}
