"use client";

import { useId, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";

import { ProductPurchase, QuickAdd } from "@/components/shop/shop-cart";
import { ProductImage } from "@/components/shop/shop-media";
import type { ShopImage, ShopProduct } from "@/lib/content/shop-types";

const key = "anbabi-shop-saved-v1";
const change = "anbabi-shop-saved";
const empty: readonly string[] = [];
let saved: readonly string[] = empty;
let raw: string | null | undefined;

function read() {
  try {
    const next = localStorage.getItem(key);
    if (next !== raw) {
      const data: unknown = next ? JSON.parse(next) : [];
      saved = Array.isArray(data)
        ? data.filter((item): item is string => typeof item === "string")
        : empty;
      raw = next;
    }
  } catch {}
  return saved;
}

function subscribe(listener: () => void) {
  window.addEventListener(change, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(change, listener);
    window.removeEventListener("storage", listener);
  };
}

export function useWishlist() {
  return useSyncExternalStore(subscribe, read, () => empty);
}

export function WishlistButton({ product }: { product: ShopProduct }) {
  const selected = useWishlist().includes(product.slug);
  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={`Wishlist: ${product.title}`}
      title={selected ? "Remove from wishlist" : "Save to wishlist"}
      className="border-ink/20 bg-cream hover:bg-peach aria-pressed:bg-peach grid size-11 shrink-0 place-items-center rounded-full border text-xl"
      onClick={() => {
        const current = read();
        saved = current.includes(product.slug)
          ? current.filter((slug) => slug !== product.slug)
          : [...current, product.slug];
        try {
          const value = JSON.stringify(saved);
          localStorage.setItem(key, value);
          raw = value;
        } catch {}
        window.dispatchEvent(new Event(change));
      }}
    >
      <span aria-hidden="true">{selected ? "♥" : "♡"}</span>
    </button>
  );
}

export function ProductGallery({
  images,
  eager = false,
}: {
  images: readonly ShopImage[];
  eager?: boolean;
}) {
  const [index, setIndex] = useState(0);
  return (
    <div className="min-w-0">
      <div className="border-ink/10 relative aspect-[5/4] overflow-hidden rounded-2xl border bg-[#eee2d4]">
        <ProductImage
          image={images[index]}
          eager={eager}
          sizes="(min-width:1024px) 50vw, 100vw"
        />
        {images.length > 1 && (
          <div className="absolute right-3 bottom-3 flex gap-2">
            <button
              type="button"
              aria-label="Previous image"
              onClick={() =>
                setIndex((index + images.length - 1) % images.length)
              }
              className="bg-cream border-ink/15 size-11 rounded-full border"
            >
              ←
            </button>
            <button
              type="button"
              aria-label="Next image"
              onClick={() => setIndex((index + 1) % images.length)}
              className="bg-cream border-ink/15 size-11 rounded-full border"
            >
              →
            </button>
          </div>
        )}
      </div>
      {images.length > 1 && (
        <div
          className="mt-3 flex gap-2 overflow-x-auto"
          aria-label="Product gallery"
        >
          {images.map((image, position) => (
            <button
              key={`${image.src}-${position}`}
              type="button"
              aria-label={`Show image ${position + 1}`}
              aria-pressed={index === position}
              onClick={() => setIndex(position)}
              className="bg-paper border-ink/10 aria-pressed:border-ink relative size-17 shrink-0 overflow-hidden rounded-lg border"
            >
              <ProductImage image={{ ...image, alt: "" }} sizes="68px" inset />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function ProductQuickActions({ product }: { product: ShopProduct }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();
  const [opened, setOpened] = useState(false);
  function open() {
    setOpened(true);
    dialog.current?.showModal();
  }
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <WishlistButton product={product} />
        <button
          onClick={open}
          type="button"
          className="border-ink/20 hover:bg-peach min-h-11 rounded-full border px-3 text-xs font-bold"
        >
          Quick view
        </button>
        <QuickAdd product={product} onChooseOptions={open} />
      </div>
      <dialog
        ref={dialog}
        onClose={() => setOpened(false)}
        aria-labelledby={title}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className="bg-cream text-ink m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-4xl overflow-y-auto rounded-2xl p-0 backdrop:bg-black/55"
      >
        <div className="p-4 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 id={title} className="font-display text-3xl">
              {product.title}
            </h2>
            <form method="dialog">
              <button
                className="border-ink/20 hover:bg-peach size-11 rounded-full border text-xl"
                aria-label="Close quick view"
              >
                ×
              </button>
            </form>
          </div>
          {opened && (
            <div className="grid gap-5 md:grid-cols-2">
              <ProductGallery images={product.images} eager />
              <div className="space-y-4">
                <p className="text-ink/75 leading-7">{product.description}</p>
                <ProductPurchase product={product} />
                <Link
                  href={`/shop/products/${product.slug}`}
                  onClick={() => dialog.current?.close()}
                  className="text-brand-orange-deep inline-block font-bold underline underline-offset-4"
                >
                  Full product details
                </Link>
              </div>
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}
