import Image from "next/image";

import { Chip } from "@/components/ui/chip";
import type { ScheduleStep, TimelineState } from "@/lib/content-types";
import { assets } from "@/lib/assets";
import { cn } from "@/lib/utils";

const stateStyles: Record<TimelineState, string> = {
  completed: "border-success bg-success/15",
  current: "border-brand-orange-deep bg-peach shadow-[4px_4px_0_#C2410C]",
  upcoming: "border-ink/35 bg-cream",
  missed: "border-danger bg-danger/10",
  closing: "border-ink bg-warm-yellow/45",
};

const stateLabels: Record<TimelineState, string> = {
  completed: "Completed",
  current: "This week",
  upcoming: "Upcoming",
  missed: "Missed",
  closing: "Closing step",
};

const timelineIcons = [
  assets.icons.calendar,
  assets.icons.notebook,
  assets.icons.discussion,
  assets.icons.trophy,
] as const;

// Compact week cards (no number row above them; the week label names each step).
function TimelineStep({ step, index }: { step: ScheduleStep; index: number }) {
  return (
    <li className="relative">
      <article
        className={cn(
          "relative h-full overflow-hidden rounded-[1.25rem] border-2 p-4",
          stateStyles[step.state],
        )}
      >
        <Image
          src={timelineIcons[index % timelineIcons.length]}
          alt=""
          aria-hidden="true"
          width={48}
          height={48}
          className="pointer-events-none absolute right-4 bottom-4 hidden size-9 object-contain opacity-25 sm:block"
        />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-extrabold tracking-[0.12em] uppercase">
            {step.label}
          </p>
          <Chip tone="paper" className="text-[0.65rem]">
            {stateLabels[step.state]}
          </Chip>
        </div>
        <h3 className="font-display mt-2 text-xl leading-snug font-semibold">
          {step.title}
        </h3>
        <p className="text-ink/70 mt-1 text-sm">{step.readingTarget}</p>
        <div className="border-ink/15 mt-3 border-t pt-3 pr-10">
          <p className="text-[0.7rem] font-extrabold tracking-wide uppercase">
            Reflection prompt
          </p>
          <p className="text-ink/70 mt-1 text-sm leading-6">{step.prompt}</p>
        </div>
      </article>
    </li>
  );
}

export function ReadingTimeline({ steps }: { steps: readonly ScheduleStep[] }) {
  return (
    <div className="relative">
      <ol
        className={cn(
          "relative grid gap-4 sm:grid-cols-2",
          // Keep every week, closing included, on one row on large screens.
          steps.length >= 5 ? "lg:grid-cols-5" : "lg:grid-cols-4",
        )}
      >
        {steps.map((step, index) => (
          <TimelineStep key={step.id} step={step} index={index} />
        ))}
      </ol>
    </div>
  );
}
