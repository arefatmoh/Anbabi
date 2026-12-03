"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { TelegramJoinButton } from "@/components/layout/telegram-join-dialog";
import { ProgramCard } from "@/components/programs/program-card";
import { Container } from "@/components/ui/container";
import { SectionHeader } from "@/components/ui/section-header";
import type { HomeImpactStat, HomeProgram } from "@/lib/content-types";
import { cn } from "@/lib/utils";

function AnimatedMetric({ value, suffix }: { value: number; suffix: string }) {
  const [count, setCount] = useState(0);
  const counterRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = counterRef.current;
    if (!node) return;

    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let started = false;
    let observer: IntersectionObserver | undefined;

    const animate = () => {
      if (started) return;
      started = true;
      if (motionPreference.matches) {
        setCount(value);
        return;
      }

      const duration = 1100;
      const start = performance.now();
      const tick = (now: number) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - (1 - progress) ** 3;
        setCount(Math.round(value * eased));
        if (progress < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };

    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            animate();
            observer?.disconnect();
          }
        },
        { threshold: 0.35 },
      );
      observer.observe(node);
    } else {
      animate();
    }

    return () => {
      observer?.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);

  return (
    <span ref={counterRef} className="font-display text-4xl font-semibold tabular-nums sm:text-5xl" aria-label={`${value}${suffix}`}>
      <span aria-hidden="true">{count}{suffix}</span>
    </span>
  );
}

function PencilDoodle() {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className="text-brand-orange h-11 w-11 sm:h-14 sm:w-14">
      <path d="m9 29 16-19 5 4-16 19-7 2 2-6Z" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="m22 13 5 4M8 30l5 4" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

const DRAW_MS = 2600;
const PAUSE_MS = 350;
const RETURN_MS = 1500;

/**
 * The pencil writes the trail: when the strip scrolls into view, the pencil tip
 * travels along the path while the line is drawn behind it, then rests at the end.
 */
function PencilTrail() {
  const layerRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const pencilRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<"waiting" | "drawing" | "returning" | "done">("waiting");

  useEffect(() => {
    const layer = layerRef.current;
    const path = pathRef.current;
    const pencil = pencilRef.current;
    if (!layer || !path || !pencil) return;

    const total = path.getTotalLength();
    let progress = 0;
    let frame = 0;
    let pause = 0;

    // Draw the first `t` of the line and put the pencil tip at that point.
    let drawn = 0;
    const drawnSoFar = () => drawn;
    const place = (t: number, line = t) => {
      progress = t;
      drawn = line;
      path.style.strokeDashoffset = String(1 - line);
      const matrix = path.getScreenCTM();
      if (!matrix) return;
      const point = path.getPointAtLength(total * t);
      const onScreen = new DOMPoint(point.x, point.y).matrixTransform(matrix);
      const box = layer.getBoundingClientRect();
      pencil.style.left = `${onScreen.x - box.left}px`;
      pencil.style.top = `${onScreen.y - box.top}px`;
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      place(0, 1);
      const onResize = () => place(0, 1);
      window.addEventListener("resize", onResize);
      return () => window.removeEventListener("resize", onResize);
    }

    place(0);

    const easeInOut = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);

    // Lift off and glide back along the finished line to where it started.
    const returnHome = () => {
      setPhase("returning");
      const start = performance.now();
      const tick = (now: number) => {
        const linear = Math.min((now - start) / RETURN_MS, 1);
        place(1 - easeInOut(linear), 1);
        if (linear < 1) frame = requestAnimationFrame(tick);
        else setPhase("done");
      };
      frame = requestAnimationFrame(tick);
    };

    const draw = () => {
      setPhase("drawing");
      const start = performance.now();
      const tick = (now: number) => {
        const linear = Math.min((now - start) / DRAW_MS, 1);
        place(easeInOut(linear));
        if (linear < 1) frame = requestAnimationFrame(tick);
        else pause = window.setTimeout(returnHome, PAUSE_MS);
      };
      frame = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          observer.disconnect();
          draw();
        }
      },
      { threshold: 0.4 },
    );
    observer.observe(layer);

    const onResize = () => place(progress, drawnSoFar());
    window.addEventListener("resize", onResize);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.clearTimeout(pause);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <div ref={layerRef} className="pointer-events-none absolute inset-0" aria-hidden="true">
      <svg className="home-impact-thread" viewBox="0 0 1200 120" preserveAspectRatio="none" fill="none">
        <path
          ref={pathRef}
          d="M8 75C150 30 248 2 385 20c110 15-36 58 64 75 114 20 212-23 342-32 139-10 244 10 401 20"
          stroke="currentColor"
          strokeWidth="7"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          pathLength={1}
          strokeDasharray="1 3"
          style={{ strokeDashoffset: 1 }}
        />
      </svg>
      <div
        ref={pencilRef}
        className={cn(
          "home-impact-pencil",
          phase === "drawing" && "is-drawing",
          phase === "returning" && "is-returning",
          phase === "done" && "is-resting",
        )}
      >
        <PencilDoodle />
      </div>
    </div>
  );
}

export function HomeImpactStats({ stats }: { stats: readonly HomeImpactStat[] }) {
  return (
    <section className="home-impact relative overflow-hidden bg-white px-4 py-8 sm:px-6 lg:py-10" aria-label="Read and Revive at a glance">
      <Container className="relative">
        <PencilTrail />
        <div className="relative z-10 grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-4 sm:gap-5">
          {stats.map((stat) => (
            <div key={stat.label} className="home-impact-stat flex flex-col items-center text-center">
              <AnimatedMetric value={stat.value} suffix={stat.suffix} />
              <span className="mt-2 max-w-40 font-note text-xl leading-tight text-brand-orange-deep sm:text-2xl">{stat.label}</span>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

export function HomePrograms({ programs }: { programs: readonly HomeProgram[] }) {
  return (
      <section className="home-programs bg-[#fff0e8] pt-10 sm:pt-12">
        <Container>
          <SectionHeader
            eyebrow="Get involved"
            title="Programs and Workshops"
          />
          <div className="mt-8 grid gap-4 md:grid-cols-3 md:gap-6">
            {programs.map((program, index) => (
              <ProgramCard key={program.title} program={program} tone={index} />
            ))}
          </div>
        </Container>
        <div className="home-program-cta relative isolate mt-10 overflow-hidden bg-brand-orange px-5 py-10 text-center text-white sm:mt-12 sm:py-12">
          {/* Decorative circles drifting on both sides. */}
          <span aria-hidden="true" className="cta-orb cta-orb-left" />
          <span aria-hidden="true" className="cta-orb cta-orb-right" />

          <h2 className="font-display text-4xl font-semibold sm:text-5xl">Ready to Start Reading?</h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-white/90 sm:text-base">
            Find your next book, meet thoughtful readers, and bring one good idea into the circle — one book at a time.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3 sm:gap-5">
            <TelegramJoinButton label="Join the circle" className="home-cta-pill" />
            <Link href="/programs" className="home-cta-pill">Browse Programs</Link>
          </div>
        </div>
      </section>
  );
}
