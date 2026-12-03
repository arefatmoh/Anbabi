import Image from "next/image";

import { ArrowIcon, LinkButton } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export function HomeShop() {
  return (
    <section
      id="anbabi-shop"
      aria-labelledby="home-shop-title"
      className="scroll-mt-24 py-8 sm:py-10"
    >
      <Container>
        <div className="border-ink/10 grid overflow-hidden rounded-2xl border bg-[#f1e6d8] md:grid-cols-[0.9fr_1.1fr]">
          <div className="flex flex-col items-start justify-center p-6 sm:p-9">
            <p className="font-note text-brand-orange-deep text-2xl">
              The Anbabi Shop
            </p>
            <h2
              id="home-shop-title"
              className="font-display mt-2 max-w-[15ch] text-4xl leading-none tracking-tight sm:text-5xl"
            >
              Good things for curious minds.
            </h2>
            <p className="text-ink/80 mt-3 max-w-sm leading-7">
              Explore books, journals, and thoughtful tools for your next read.
            </p>
            <LinkButton href="/shop" className="mt-5">
              Explore the Shop <ArrowIcon />
            </LinkButton>
          </div>
          <div className="relative aspect-[16/10] overflow-hidden md:aspect-auto md:min-h-72">
            <Image
              src="/assets/shop/editorial-shelf.webp"
              alt=""
              fill
              sizes="(min-width: 768px) 55vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
