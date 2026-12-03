"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * The dark footer strip. From tablet width up it is pinned to the bottom of the
 * screen *behind* the closing section, so scrolling to the end slides the page
 * away like a curtain and uncovers it. While it is uncovered its content fades
 * in and grows from 95% to full size.
 */
export function FooterReveal({ children, className }: { children: ReactNode; className?: string }) {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pinned = window.matchMedia("(min-width: 768px)");
    let frame = 0;

    function update() {
      frame = 0;
      if (!outer || !inner) return;
      if (reduceMotion.matches) {
        inner.style.opacity = "";
        inner.style.transform = "";
        return;
      }
      // Where the strip starts being visible: under the closing section when pinned, otherwise its own top.
      const cover = pinned.matches ? outer.previousElementSibling : null;
      const visibleFrom = cover ? cover.getBoundingClientRect().bottom : outer.getBoundingClientRect().top;
      const distance = Math.min(outer.offsetHeight, window.innerHeight * 0.6);
      const progress = Math.min(1, Math.max(0, (window.innerHeight - visibleFrom) / distance));
      if (progress > 0.99) {
        // Fully uncovered: drop the transform so the text renders crisp.
        inner.style.opacity = "";
        inner.style.transform = "";
        return;
      }
      inner.style.opacity = String(progress);
      inner.style.transform = `scale(${0.95 + 0.05 * progress})`;
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    reduceMotion.addEventListener("change", schedule);
    pinned.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reduceMotion.removeEventListener("change", schedule);
      pinned.removeEventListener("change", schedule);
    };
  }, []);

  return (
    <div ref={outerRef} className={cn("z-0 md:sticky md:bottom-0", className)}>
      <div ref={innerRef} className="origin-bottom will-change-transform">
        {children}
      </div>
    </div>
  );
}

/** Lines that rise into place, one after another, the first time they scroll into view. */
export function RiseOnView({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        // Show once enough of it is on screen, or straight away if the page is already scrolled past it.
        if (entry && ((entry.isIntersecting && entry.intersectionRatio >= 0.35) || entry.boundingClientRect.bottom < 0)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: [0, 0.35] },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} data-visible={visible || undefined} className={cn("rise-on-view", className)}>
      {children}
    </div>
  );
}
