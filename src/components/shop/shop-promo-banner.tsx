import Link from "next/link";

import { PromoCountdown } from "@/components/shop/promo-countdown";
import { ArrowIcon } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { LineIcon } from "@/components/ui/line-icon";
import { Section } from "@/components/ui/section";
import type { ShopItem, ShopPromo } from "@/lib/content-types";

function Sparkle({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path
        d="M12 1.5c.8 5 2.5 7.7 9 10.5-6.5 2.8-8.2 5.5-9 10.5-.8-5-2.5-7.7-9-10.5 6.5-2.8 8.2-5.5 9-10.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

/**
 * Promo banner for one shop item: an animated product scene (the item drawn in
 * code with a pen, a swaying discount sticker and twinkling sparkles), the
 * offer as a tear-off coupon, a live countdown and links to the item and shop.
 */
export function ShopPromoBanner({
  promo,
  item,
}: {
  promo: ShopPromo;
  item: ShopItem;
}) {
  // The highlighted word gets a cream marker stroke behind it.
  const highlight =
    promo.titleHighlight && promo.title.includes(promo.titleHighlight)
      ? promo.titleHighlight
      : null;
  const [before, after] = highlight
    ? [
        promo.title.slice(0, promo.title.indexOf(highlight)),
        promo.title.slice(promo.title.indexOf(highlight) + highlight.length),
      ]
    : [promo.title, ""];
  const itemShortName = item.name.split(" ").pop()?.toLowerCase();

  return (
    <Section
      aria-labelledby="shop-promo-title"
      className="bg-brand-orange text-ink relative isolate overflow-hidden pt-10 pb-10 sm:pt-12 sm:pb-12 lg:pt-12 lg:pb-12"
    >
      {/* Big faint offer behind everything */}
      <p
        aria-hidden="true"
        className="shop-promo-watermark font-display pointer-events-none absolute -right-6 -bottom-10 -z-10 leading-none font-bold whitespace-nowrap select-none"
      >
        {promo.discountLabel} OFF
      </p>

      <Container className="relative grid items-center gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-12">
        {/* The offer */}
        <div className="order-2 lg:order-1">
          <p className="bg-ink inline-flex items-center gap-2 rounded-full py-1 pr-3 pl-1.5 text-xs font-semibold text-white">
            <span className="bg-brand-orange inline-flex size-5 items-center justify-center rounded-full">
              <Sparkle className="shop-promo-twinkle size-3 text-white" />
            </span>
            {promo.eyebrow}
          </p>
          <h2
            id="shop-promo-title"
            className="font-display mt-4 max-w-2xl text-4xl leading-[1.04] font-semibold tracking-tight text-balance sm:text-5xl lg:text-[3.4rem]"
          >
            {before}
            {highlight ? (
              <span className="shop-promo-highlight">{highlight}</span>
            ) : null}
            {after}
          </h2>
          <p className="text-ink/80 mt-3 max-w-xl leading-7">
            {promo.description}
          </p>

          {/* The coupon */}
          <div className="shop-promo-coupon mt-6 grid max-w-xl grid-cols-[minmax(0,1fr)_auto]">
            <div className="px-5 py-4">
              <p className="text-ink/55 text-xs font-bold tracking-[0.12em] uppercase">
                Readers pay
              </p>
              <p className="mt-1 flex flex-wrap items-baseline gap-x-3">
                <span className="font-display text-4xl leading-none font-semibold">
                  {promo.priceLabel}
                </span>
                <span className="text-ink/50 text-lg line-through">
                  <span className="sr-only">instead of </span>
                  {promo.originalPriceLabel}
                </span>
              </p>
              <p className="text-brand-orange-deep mt-1 text-sm font-bold">
                {promo.savingLabel}
              </p>
            </div>
            <div className="shop-promo-coupon-stub flex flex-col items-center justify-center px-5 py-4 text-center">
              <p className="text-ink/55 text-[0.65rem] font-bold tracking-[0.12em] uppercase">
                {promo.code ? "Use code" : "Offer"}
              </p>
              <p className="font-display text-brand-orange-deep mt-1 text-xl font-semibold tracking-wide">
                {promo.code ?? promo.discountLabel}
              </p>
            </div>
          </div>

          <div className="mt-5">
            <PromoCountdown endsAt={promo.endsAt} endsLabel={promo.endsLabel} />
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link
              href={`/shop/products/${item.id}`}
              className="shop-promo-cta bg-ink hover:bg-charcoal focus-visible:outline-ink inline-flex min-h-13 items-center gap-2 rounded-xl px-7 text-base font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-4"
            >
              Get the {itemShortName} <ArrowIcon />
            </Link>
            <Link
              href="/shop"
              className="decoration-ink/40 hover:decoration-ink focus-visible:outline-ink rounded font-semibold underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4"
            >
              See the whole shop
            </Link>
          </div>

          <ul className="text-ink/80 mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {promo.perks.map((perk) => (
              <li key={perk} className="flex items-center gap-1.5">
                <LineIcon name="check" float={false} className="size-5" />
                {perk}
              </li>
            ))}
          </ul>
        </div>

        {/* The product scene */}
        <div
          className="shop-promo-stage relative order-1 mx-auto aspect-square w-full max-w-[22rem] lg:order-2"
          aria-hidden="true"
        >
          <span className="shop-promo-glow" />
          <span className="shop-promo-ring" />
          <Sparkle className="shop-promo-twinkle absolute top-[8%] left-[10%] size-7 text-white" />
          <Sparkle className="shop-promo-twinkle shop-promo-twinkle-late absolute right-[6%] bottom-[18%] size-5 text-white" />
          <Sparkle className="shop-promo-twinkle shop-promo-twinkle-later text-ink/70 absolute top-[30%] right-[2%] size-4" />

          <div className="shop-promo-book">
            <span className="shop-promo-pages" />
            <span className="shop-promo-cover">
              <span className="shop-promo-ribbon" />
              <span className="shop-promo-band" />
              <span className="text-brand-orange text-[0.6rem] font-bold tracking-[0.2em] uppercase">
                Anbabi
              </span>
              <span className="font-display mt-2 text-[1.55rem] leading-[1.02] font-semibold">
                {item.name.split(" ").map((word) => (
                  <span key={word} className="block">
                    {word}
                  </span>
                ))}
              </span>
              <span className="text-peach mt-3 text-[0.7rem]">
                {promo.productNote}
              </span>
            </span>
          </div>
          <span className="shop-promo-pen" />

          <span className="shop-promo-sticker">
            <span className="font-display text-[1.7rem] leading-none font-semibold">
              {promo.discountLabel}
            </span>
            <span className="text-[0.7rem] font-bold tracking-wide uppercase">
              off
            </span>
          </span>
          <span className="shop-promo-chip">
            <LineIcon name="ticket" float={false} className="size-4" />
            {promo.endsLabel}
          </span>
        </div>
      </Container>
    </Section>
  );
}
