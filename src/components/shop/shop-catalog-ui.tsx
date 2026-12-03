"use client";

import { useRef } from "react";
import Link from "next/link";

import { CartLink } from "@/components/shop/shop-cart";
import {
  ProductQuickActions,
  useWishlist,
} from "@/components/shop/shop-interactions";
import { ProductImage } from "@/components/shop/shop-media";
import { Container } from "@/components/ui/container";
import {
  availabilityLabel,
  priceLabel,
  productPrice,
  type ShopProduct,
} from "@/lib/content/shop-types";

type CardsProps = {
  products: readonly ShopProduct[];
  categoryNames: Readonly<Record<string, string>>;
  layout?: "standard" | "featured" | "bundle" | "compact";
};

export function ShopNavigation({
  current,
  products,
  unavailable,
}: {
  current: string;
  products: readonly ShopProduct[];
  unavailable?: boolean;
}) {
  return (
    <nav aria-label="Shop" className="border-ink/10 bg-cream border-b">
      <Container className="flex flex-wrap items-center justify-between gap-x-4">
        <ul className="flex flex-wrap gap-x-4 sm:gap-x-6">
          {[
            ["Shop", "/shop"],
            ["Catalog", "/shop/catalog"],
            ["Collections", "/shop/collections"],
            ["Wishlist", "/shop/wishlist"],
          ].map(([label, href]) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={current === href ? "page" : undefined}
                className="aria-[current=page]:text-brand-orange-deep inline-flex min-h-12 items-center py-2 text-sm font-bold underline-offset-8 hover:underline aria-[current=page]:underline"
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
        <CartLink products={products} unavailable={unavailable} />
      </Container>
    </nav>
  );
}

function ProductTile({
  product,
  category,
  layout,
}: {
  product: ShopProduct;
  category: string;
  layout: CardsProps["layout"];
}) {
  const price = productPrice(product);
  const variant = product.variants.find(
    (entry) => entry.price_minor === price && entry.compare_at_minor !== null,
  );
  const aspect =
    layout === "bundle"
      ? "aspect-[6/5]"
      : layout === "compact"
        ? "aspect-[5/4]"
        : "aspect-[4/4.5]";
  return (
    <li
      data-product-slug={product.slug}
      className="border-ink/12 bg-cream flex min-w-0 scroll-mt-24 flex-col overflow-hidden rounded-xl border hover:shadow-md motion-safe:transition-shadow"
    >
      <Link
        href={`/shop/products/${product.slug}`}
        className="group block flex-1 focus-visible:outline-offset-[-3px]"
      >
        <div className={`relative overflow-hidden bg-[#eee0d1] ${aspect}`}>
          <ProductImage
            image={product.images[0]}
            sizes="(min-width:1280px) 26vw, (min-width:640px) 50vw, 90vw"
          />
          {product.images[1] && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[#eee0d1] opacity-0 motion-safe:transition-opacity [@media(hover:hover)]:group-hover:opacity-100"
            >
              <ProductImage
                image={{ ...product.images[1], alt: "" }}
                sizes="(min-width:1280px) 26vw, (min-width:640px) 50vw, 90vw"
              />
            </div>
          )}
          {product.is_mock && (
            <span className="bg-cream text-ink absolute top-3 left-3 rounded-full px-2.5 py-1 text-xs font-bold">
              {product.category_slug === "books"
                ? "Demo listing"
                : "Product concept"}
            </span>
          )}
        </div>
        <div className="space-y-1.5 px-4 pt-4 pb-3">
          <p className="text-brand-orange-deep text-xs font-bold">
            {category}
            {product.type === "digital" && " · PDF download"}
          </p>
          <h3 className="font-display text-2xl leading-tight group-hover:underline">
            {product.title}
          </h3>
          <p className="text-ink/75 text-sm">
            {product.specifications.Author ??
              product.specifications.Brand ??
              (product.is_mock ? "Anbabi" : "")}
          </p>
          {layout === "bundle" && (
            <p className="text-ink/75 text-sm leading-6">
              {product.specifications.Includes ?? product.description}
            </p>
          )}
          <div className="flex flex-wrap items-baseline gap-x-2 text-sm">
            <strong>{priceLabel(price)}</strong>
            {!product.is_mock && variant?.compare_at_minor != null && (
              <del className="text-ink/65">
                {priceLabel(variant.compare_at_minor)}
              </del>
            )}
            <span className="text-ink/70">
              {product.is_mock
                ? "Illustrative price · Availability unconfirmed"
                : availabilityLabel(product)}
            </span>
          </div>
        </div>
      </Link>
      <div className="px-4 pb-4">
        <ProductQuickActions product={product} />
      </div>
    </li>
  );
}

export function ProductCards({
  products,
  categoryNames,
  layout = "standard",
}: CardsProps) {
  const track = useRef<HTMLUListElement>(null);
  function step(direction: number) {
    const list = track.current;
    const first = list?.firstElementChild;
    if (!list || !first) return;
    const delta =
      first.getBoundingClientRect().width +
      parseFloat(getComputedStyle(list).columnGap);
    const end = list.scrollWidth - list.clientWidth;
    const left =
      direction > 0 && list.scrollLeft >= end - 1
        ? 0
        : direction < 0 && list.scrollLeft <= 1
          ? end
          : list.scrollLeft + delta * direction;
    list.scrollTo({
      left,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  const gridClass = {
    standard:
      "grid grid-cols-1 min-[480px]:grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
    featured: "grid grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-3",
    bundle: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
    compact:
      "grid grid-flow-col auto-cols-[83%] snap-x snap-mandatory overflow-x-auto pb-2 sm:auto-cols-[42%] lg:auto-cols-[29%] [&>li]:snap-start",
  }[layout];
  return (
    <>
      {layout === "compact" && products.length > 1 && (
        <div className="mb-3 flex justify-end gap-2">
          <button
            type="button"
            aria-label="Previous new arrival"
            className="border-ink/20 hover:bg-peach size-11 rounded-full border"
            onClick={() => step(-1)}
          >
            ←
          </button>
          <button
            type="button"
            aria-label="Next new arrival"
            className="border-ink/20 hover:bg-peach size-11 rounded-full border"
            onClick={() => step(1)}
          >
            →
          </button>
        </div>
      )}
      <ul
        ref={track}
        className={`${gridClass} gap-4`}
        aria-label={layout === "compact" ? "New arrivals" : undefined}
        tabIndex={layout === "compact" ? 0 : undefined}
      >
        {products.map((product) => (
          <ProductTile
            key={product.slug}
            product={product}
            category={categoryNames[product.category_slug]}
            layout={layout}
          />
        ))}
      </ul>
    </>
  );
}

export function Wishlist({
  products,
  categoryNames,
}: Pick<CardsProps, "products" | "categoryNames">) {
  const saved = useWishlist();
  const items = products.filter((product) => saved.includes(product.slug));
  return items.length ? (
    <ProductCards products={items} categoryNames={categoryNames} />
  ) : (
    <div>
      <p className="text-ink/75">
        Save products using the heart beside each item.
      </p>
      <Link
        href="/shop/catalog"
        className="text-brand-orange-deep mt-4 inline-block font-bold underline underline-offset-4"
      >
        Browse the catalog
      </Link>
    </div>
  );
}
