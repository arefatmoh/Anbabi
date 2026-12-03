"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";

import { Button, LinkButton } from "@/components/ui/button";
import {
  allowedQuantity,
  priceLabel,
  type ShopProduct,
} from "@/lib/content/shop-types";
import { siteConfig } from "@/lib/site";

type CartLine = { product: string; sku: string; quantity: number };
const key = "anbabi-shop-cart-v1";
const event = "anbabi-cart-change";
const empty: readonly CartLine[] = [];
let snapshot: readonly CartLine[] = empty;
let cached: string | null | undefined;

function read() {
  try {
    const raw = localStorage.getItem(key);
    if (raw === cached) return snapshot;
    const data: unknown = raw ? JSON.parse(raw) : [];
    cached = raw;
    snapshot = Array.isArray(data)
      ? data.filter(
          (line): line is CartLine =>
            line &&
            typeof line.product === "string" &&
            typeof line.sku === "string" &&
            Number.isSafeInteger(line.quantity) &&
            line.quantity > 0,
        )
      : empty;
  } catch {}
  return snapshot;
}

function subscribe(listener: () => void) {
  window.addEventListener(event, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(event, listener);
    window.removeEventListener("storage", listener);
  };
}

function update(product: string, sku: string, quantity: number) {
  const next = [...read()];
  const index = next.findIndex(
    (line) => line.product === product && line.sku === sku,
  );
  if (index >= 0)
    next.splice(index, 1, ...(quantity ? [{ product, sku, quantity }] : []));
  else if (quantity) next.push({ product, sku, quantity });
  snapshot = next;
  try {
    const raw = JSON.stringify(snapshot);
    localStorage.setItem(key, raw);
    cached = raw;
  } catch {}
  window.dispatchEvent(new Event(event));
}

function useCart() {
  return useSyncExternalStore(subscribe, read, () => empty);
}

export function CartLink({
  products,
  unavailable,
}: {
  products: readonly ShopProduct[];
  unavailable?: boolean;
}) {
  const count = useCart().reduce((total, line) => total + line.quantity, 0);
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        aria-haspopup="dialog"
        className="hover:text-brand-orange-deep inline-flex min-h-11 items-center gap-2 text-sm font-bold"
      >
        Cart
        {count > 0 && (
          <span className="bg-peach rounded-full px-2 py-1">{count}</span>
        )}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="shop-cart-drawer"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className="bg-cream text-ink fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-lg overflow-y-auto p-0 backdrop:bg-black/55"
      >
        <div className="p-5">
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 id="shop-cart-drawer" className="font-display text-4xl">
              Your cart
            </h2>
            <form method="dialog">
              <button
                className="border-ink/20 hover:bg-peach size-11 rounded-full border text-xl"
                aria-label="Close cart"
              >
                ×
              </button>
            </form>
          </div>
          <ShopCart products={products} unavailable={unavailable} compact />
          <Link
            href="/shop/cart"
            onClick={() => dialog.current?.close()}
            className="text-brand-orange-deep mt-4 inline-block font-bold underline underline-offset-4"
          >
            Open full cart
          </Link>
        </div>
      </dialog>
    </>
  );
}

export function QuickAdd({
  product,
  onChooseOptions,
}: {
  product: ShopProduct;
  onChooseOptions: () => void;
}) {
  const cart = useCart();
  const [status, setStatus] = useState("");
  const variant = product.variants[0];
  if (!product.variants.some((entry) => allowedQuantity(entry) > 0))
    return null;

  const quantity =
    cart.find(
      (line) => line.product === product.slug && line.sku === variant.sku,
    )?.quantity ?? 0;
  return (
    <>
      <button
        type="button"
        className="bg-ink text-cream hover:bg-brand-orange-deep min-h-11 rounded-full px-3 text-xs font-bold"
        onClick={() => {
          if (product.variants.length > 1) {
            onChooseOptions();
            return;
          }
          if (quantity >= allowedQuantity(variant)) {
            setStatus("Cart quantity limit reached.");
            return;
          }
          update(product.slug, variant.sku, quantity + 1);
          setStatus("Added to cart.");
        }}
      >
        {product.variants.length > 1
          ? "Choose options"
          : status === "Added to cart."
            ? "Add another"
            : "Quick add"}
      </button>
      {status && (
        <span className="text-ink/75 text-xs" role="status">
          {status}
        </span>
      )}
    </>
  );
}
function inquiryLink(message: string) {
  const href = new URL(siteConfig.telegramUrl);
  href.searchParams.set("text", message);
  return href.toString();
}

export function ProductPurchase({ product }: { product: ShopProduct }) {
  const cart = useCart();
  const [sku, setSku] = useState(
    product.variants.find((variant) => allowedQuantity(variant) > 0)?.sku ??
      product.variants[0]?.sku ??
      "",
  );
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");
  const variant = product.variants.find((entry) => entry.sku === sku);
  if (!variant) return <p>Ordering details are being confirmed.</p>;

  const limit = allowedQuantity(variant);
  const existing =
    cart.find((line) => line.product === product.slug && line.sku === sku)
      ?.quantity ?? 0;
  const totalQuantity = Math.min(quantity, limit);
  const request = `Hello Anbabi, I’d like to ask about ${totalQuantity} × ${product.title} (${variant.name}, ${variant.sku}). Please confirm the price, availability and delivery options.`;
  return (
    <div className="space-y-4">
      <p className="flex flex-wrap items-baseline gap-3">
        <span className="font-display text-3xl">
          {priceLabel(variant.price_minor)}
        </span>
        {variant.compare_at_minor !== null && (
          <del className="text-ink/65">
            {priceLabel(variant.compare_at_minor)}
          </del>
        )}
      </p>
      <p className="text-ink/75 text-sm">
        {product.is_mock
          ? "Illustrative price · Availability unconfirmed"
          : variant.stock === null
            ? "Confirm availability on Telegram"
            : variant.stock > 0
              ? "In stock"
              : "Out of stock"}{" "}
        · {variant.sku}
      </p>
      <div className="flex flex-wrap gap-3">
        {product.variants.length > 1 && (
          <label className="grid gap-1 text-sm font-bold">
            Option
            <select
              value={sku}
              onChange={(e) => {
                setSku(e.target.value);
                setQuantity(1);
                setMessage("");
              }}
              className="border-ink/20 min-h-11 rounded-lg border bg-white px-2 font-normal"
            >
              {product.variants.map((entry) => (
                <option key={entry.sku} value={entry.sku}>
                  {entry.name}
                </option>
              ))}
            </select>
          </label>
        )}
        {limit > 0 && (
          <label className="grid gap-1 text-sm font-bold">
            Quantity
            <select
              value={totalQuantity}
              onChange={(e) => {
                setQuantity(Number(e.target.value));
                setMessage("");
              }}
              className="border-ink/20 min-h-11 rounded-lg border bg-white px-2 font-normal"
            >
              {Array.from({ length: limit }, (_, index) => (
                <option key={index + 1}>{index + 1}</option>
              ))}
            </select>
          </label>
        )}
      </div>
      {limit > 0 && (
        <div className="flex flex-wrap gap-3">
          <Button
            disabled={existing + totalQuantity > limit}
            onClick={() => {
              update(product.slug, sku, existing + totalQuantity);
              setMessage("Added to cart.");
            }}
          >
            Add to cart
          </Button>
          {product.is_mock ? (
            <LinkButton href="/shop/cart" variant="secondary">
              View cart
            </LinkButton>
          ) : (
            <LinkButton
              href={inquiryLink(request)}
              external
              variant="secondary"
            >
              Ask on Telegram
            </LinkButton>
          )}
        </div>
      )}
      <p aria-live="polite" className="text-ink/75 text-sm">
        {existing + totalQuantity > limit && limit > 0
          ? "Adjust your quantity in the cart."
          : message}
      </p>
    </div>
  );
}

export function ShopCart({
  products,
  unavailable,
  compact = false,
}: {
  products: readonly ShopProduct[];
  unavailable?: boolean;
  compact?: boolean;
}) {
  const cart = useCart();
  const [message, setMessage] = useState("");
  const [code, setCode] = useState("");
  const [validatedCode, setValidatedCode] = useState("");
  const [codeStatus, setCodeStatus] = useState("");
  const lines = cart.map((line) => {
    const product = products.find((entry) => entry.slug === line.product);
    const variant = product?.variants.find((entry) => entry.sku === line.sku);
    const quantity = variant
      ? Math.min(line.quantity, allowedQuantity(variant))
      : 0;
    return { ...line, item: product, variant, usableQuantity: quantity };
  });
  const active = lines.filter((line) => line.usableQuantity > 0);
  const subtotal = active.reduce(
    (total, line) =>
      total + (line.variant?.price_minor ?? 0) * line.usableQuantity,
    0,
  );
  const hasUnpriced = active.some((line) => line.variant?.price_minor === null);
  const containsMock = active.some((line) => line.item?.is_mock);
  const demoCodeApplies =
    active.length > 0 &&
    !hasUnpriced &&
    active.every((line) => line.item?.is_mock);
  const demoDiscount =
    demoCodeApplies && validatedCode === "READDEMO"
      ? Math.round(subtotal * 0.1)
      : 0;
  const order = [
    "Hello Anbabi, I’d like to ask about these items:",
    ...active.map(
      (line) =>
        `• ${line.usableQuantity} × ${line.item?.title} (${line.variant?.name}, ${line.sku})`,
    ),
    "Please confirm availability, the order total, and pickup or delivery options.",
  ].join("\n");

  if (unavailable)
    return (
      <p>
        The catalog is temporarily unavailable. Your cart is saved on this
        device.
      </p>
    );
  if (!lines.length)
    return (
      <div>
        <p className="text-ink/75">Your cart is empty.</p>
        <LinkButton href="/shop/catalog" className="mt-5">
          Browse the catalog
        </LinkButton>
      </div>
    );

  return (
    <div
      className={
        compact
          ? "grid gap-5"
          : "grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]"
      }
    >
      <ul className="border-ink/15 divide-ink/10 divide-y rounded-2xl border">
        {lines.map((line) => (
          <li
            className="flex flex-wrap items-start justify-between gap-4 p-4 sm:p-5"
            key={JSON.stringify([line.product, line.sku])}
          >
            <div>
              {line.item ? (
                <Link
                  href={`/shop/products/${line.product}`}
                  className="font-display text-2xl underline-offset-4 hover:underline"
                >
                  {line.item.title}
                </Link>
              ) : (
                <p className="font-bold">Product unavailable</p>
              )}
              <p className="text-ink/70 text-sm">
                {line.variant?.name ?? line.sku} ·{" "}
                {line.variant
                  ? priceLabel(line.variant.price_minor)
                  : "Removed from catalog"}
              </p>
              {line.usableQuantity !== line.quantity && (
                <p
                  className="text-brand-orange-deep mt-1 text-sm"
                  role="status"
                >
                  {line.usableQuantity
                    ? `Only ${line.usableQuantity} currently available`
                    : "Unavailable for this inquiry"}
                </p>
              )}
            </div>
            <div className="flex items-end gap-3">
              {line.variant && line.usableQuantity > 0 && (
                <label className="grid gap-1 text-sm">
                  Quantity{" "}
                  <span className="sr-only">for {line.item?.title}</span>
                  <select
                    value={line.usableQuantity}
                    onChange={(e) =>
                      update(line.product, line.sku, Number(e.target.value))
                    }
                    className="border-ink/20 min-h-11 rounded-lg border bg-white px-2"
                  >
                    {Array.from(
                      { length: allowedQuantity(line.variant) },
                      (_, index) => (
                        <option key={index + 1}>{index + 1}</option>
                      ),
                    )}
                  </select>
                </label>
              )}
              <Button
                variant="ghost"
                onClick={() => update(line.product, line.sku, 0)}
                aria-label={`Remove ${line.item?.title ?? line.sku}`}
              >
                Remove
              </Button>
            </div>
          </li>
        ))}
      </ul>
      <aside className="border-ink/15 bg-paper rounded-2xl border p-5">
        <h2 className="font-display text-3xl">Order summary</h2>
        <p className="mt-3 flex justify-between gap-2">
          <span>{hasUnpriced ? "Priced items subtotal" : "Subtotal"}</span>
          <strong>{priceLabel(subtotal)}</strong>
        </p>
        <p className="text-ink/75 mt-2 text-sm">
          Anbabi confirms prices, availability, and pickup or delivery before
          payment.
        </p>
        {demoCodeApplies && (
          <form
            className="border-ink/10 mt-4 border-t pt-3"
            onSubmit={(event) => {
              event.preventDefault();
              const entered = code.trim().toUpperCase();
              setValidatedCode(entered);
              setCodeStatus(
                entered === "READDEMO"
                  ? "Sample discount applied."
                  : "That preview code is invalid.",
              );
            }}
          >
            <label className="grid gap-1 text-sm font-bold">
              Preview discount code
              <input
                value={code}
                onChange={(event) => {
                  setCode(event.target.value);
                  setValidatedCode("");
                  setCodeStatus("");
                }}
                className="border-ink/20 min-h-11 min-w-0 rounded-lg border bg-white px-3 font-normal"
              />
            </label>
            <div className="mt-1 flex flex-wrap items-center gap-x-3">
              <Button type="submit" variant="ghost">
                Apply code
              </Button>
              <p className="text-ink/75 text-sm">Try READDEMO.</p>
            </div>
            <p aria-live="polite" className="text-sm">
              {codeStatus}
            </p>
            {demoDiscount > 0 && (
              <dl className="mt-2 grid grid-cols-2 gap-1 text-sm">
                <dt>Sample discount</dt>
                <dd className="text-right">−{priceLabel(demoDiscount)}</dd>
                <dt>Illustrative total</dt>
                <dd className="text-right font-bold">
                  {priceLabel(subtotal - demoDiscount)}
                </dd>
              </dl>
            )}
          </form>
        )}
        {active.length > 0 && !containsMock && (
          <div className="mt-4 grid gap-2">
            <LinkButton href={inquiryLink(order)} external>
              Continue on Telegram
            </LinkButton>
            <Button
              variant="ghost"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(order);
                  setMessage("Order inquiry copied.");
                } catch {
                  setMessage("Couldn’t copy. Open Telegram to view the draft.");
                }
              }}
            >
              Copy inquiry
            </Button>
            <p aria-live="polite" className="text-sm">
              {message}
            </p>
          </div>
        )}
        {containsMock && (
          <p className="text-ink/75 mt-3 text-sm">
            Ordering is unavailable for this preview catalog.
          </p>
        )}
        <LinkButton href="/shop/catalog" variant="ghost" className="mt-2">
          Continue shopping
        </LinkButton>
      </aside>
    </div>
  );
}
