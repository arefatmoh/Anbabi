import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import type { Testimonial } from "@/lib/content-types";
import { cn } from "@/lib/utils";

function QuoteMark({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 32 24"
      className={className}
      fill="currentColor"
    >
      <path d="M0 24V14.4C0 6.6 4.2 1.8 12 0l1.6 3.4C9.4 4.8 7.3 7.4 7 11h6v13H0Zm18.4 0V14.4C18.4 6.6 22.6 1.8 30.4 0L32 3.4c-4.2 1.4-6.3 4-6.6 7.6h6v13H18.4Z" />
    </svg>
  );
}

function StarIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={className}
      fill="currentColor"
    >
      <path d="m12 3 2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6-4.5-4.2 6.1-.7L12 3Z" />
    </svg>
  );
}

export function TestimonialCard({
  testimonial,
  widthClass = "w-[18.5rem] sm:w-[22rem]",
}: {
  testimonial: Testimonial;
  widthClass?: string;
}) {
  return (
    <figure
      className={cn(
        "border-ink/10 bg-paper flex h-full flex-col rounded-2xl border p-6 text-left",
        widthClass,
      )}
    >
      <QuoteMark className="text-brand-orange h-5 w-7" />
      <blockquote className="text-ink/80 mt-4 text-[0.95rem] leading-7">
        {testimonial.quote}
      </blockquote>
      {/* Name and role only, no avatar. */}
      <figcaption className="mt-auto pt-6">
        <span className="block text-sm font-semibold">{testimonial.name}</span>
        <span className="text-ink/55 block text-xs">{testimonial.role}</span>
      </figcaption>
    </figure>
  );
}

/**
 * One endlessly scrolling row. The cards are repeated three times so the row
 * always fills even very wide screens; the animation slides exactly one copy
 * across and loops seamlessly. The repeats are hidden from screen readers.
 */
function MarqueeRow({
  items,
  reverse = false,
}: {
  items: readonly Testimonial[];
  reverse?: boolean;
}) {
  const copies = [0, 1, 2];

  return (
    <div className="testimonial-row">
      <ul
        className={cn(
          "testimonial-track",
          reverse && "testimonial-track-reverse",
        )}
      >
        {copies.map((copy) =>
          items.map((item) => (
            <li
              key={`${copy}-${item.id}`}
              aria-hidden={copy > 0 ? true : undefined}
              className="flex pr-5"
            >
              <TestimonialCard testimonial={item} />
            </li>
          )),
        )}
      </ul>
    </div>
  );
}

/** "What readers say": two rows of quote cards gliding in opposite directions. */
export function HomeTestimonials({
  testimonials,
}: {
  testimonials: readonly Testimonial[];
}) {
  if (testimonials.length === 0) return null;

  const half = Math.ceil(testimonials.length / 2);
  const rows = [testimonials.slice(0, half), testimonials.slice(half)].filter(
    (row) => row.length > 0,
  );
  return (
    <Section
      aria-labelledby="testimonials-title"
      className="bg-cream overflow-hidden pt-10 pb-10 sm:pt-12 sm:pb-12 lg:pt-12 lg:pb-12"
    >
      <Container className="text-center">
        <p className="bg-ink inline-flex items-center gap-2 rounded-full py-1.5 pr-4 pl-1.5 text-xs font-medium text-white">
          <span className="bg-brand-orange inline-flex size-6 items-center justify-center rounded-full">
            <StarIcon className="size-3.5" />
          </span>
          Voices from the circle
        </p>
        <h2
          id="testimonials-title"
          className="font-display mx-auto mt-4 max-w-2xl text-4xl leading-[1.05] font-semibold tracking-[-0.03em] text-balance sm:text-5xl"
        >
          What readers say
        </h2>
      </Container>

      <div className="mt-8 grid gap-5 sm:mt-10">
        {rows.map((row, index) => (
          <MarqueeRow key={index} items={row} reverse={index % 2 === 1} />
        ))}
      </div>
    </Section>
  );
}
