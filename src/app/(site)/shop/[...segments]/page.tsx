import {
  ProductGallery,
  WishlistButton,
} from "@/components/shop/shop-interactions";
import { ProductImage } from "@/components/shop/shop-media";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import {
  ProductCards,
  Wishlist,
  ShopNavigation,
} from "@/components/shop/shop-catalog-ui";
import { ProductPurchase, ShopCart } from "@/components/shop/shop-cart";
import { Button, LinkButton } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { getStorefront } from "@/lib/content/shop-repository";
import {
  availabilityLabel,
  productPrice,
  type ShopProduct,
  type Storefront,
} from "@/lib/content/shop-types";

type Query = Record<string, string | string[] | undefined>;
type RouteProps = {
  params: Promise<{ segments: string[] }>;
  searchParams: Promise<Query>;
};
const pageSize = 12;

const types = {
  physical: "Physical",
  digital: "Digital",
  experience: "Experience",
  bundle: "Bundle",
};
const catalogControls = [
  ["type", "Type", Object.entries(types)],
  [
    "availability",
    "Availability",
    [
      ["In stock", "In stock"],
      ["Confirm availability", "Confirm availability"],
      ["Out of stock", "Out of stock"],
    ],
  ],
  [
    "sort",
    "Sort by",
    [
      ["", "Featured first"],
      ["newest", "Newest"],
      ["low", "Price low to high"],
      ["high", "Price high to low"],
    ],
  ],
] as const;

function read(query: Query, key: string) {
  const value = query[key];
  return typeof value === "string" ? value.trim() : "";
}

function linksFor(query: Query, page: number) {
  const params = new URLSearchParams();
  for (const key of [
    "q",
    "category",
    "collection",
    "type",
    "availability",
    "min",
    "max",
    "sort",
  ]) {
    const value = read(query, key);
    if (value) params.set(key, value);
  }
  if (page > 1) params.set("page", String(page));
  const filter = params.toString();
  return filter ? `/shop/catalog?${filter}` : "/shop/catalog";
}

function Catalog({
  data,
  query,
  names,
}: {
  data: Storefront;
  query: Query;
  names: Readonly<Record<string, string>>;
}) {
  const category = read(query, "category");
  const type = read(query, "type");
  const availability = read(query, "availability");
  const sort = read(query, "sort");
  const collection = data.collections.find(
    (entry) => entry.slug === read(query, "collection"),
  );
  const keywords = read(query, "q").toLowerCase().split(/\s+/).filter(Boolean);
  const priceLimit = (key: "min" | "max") => {
    const value = read(query, key);
    const amount = Number(value);
    return value && Number.isFinite(amount) && amount >= 0
      ? Math.round(amount * 100)
      : null;
  };
  const minimum = priceLimit("min");
  const maximum = priceLimit("max");
  const matches = data.products
    .filter((item) => {
      const haystack = [
        item.title,
        item.description,
        names[item.category_slug],
        item.specifications.Author,
        ...item.variants.map((variant) => variant.sku),
      ]
        .join(" ")
        .toLowerCase();
      return (
        (!category || category === item.category_slug) &&
        (!type || type === item.type) &&
        (!availability || availability === availabilityLabel(item)) &&
        (!collection || collection.product_slugs.includes(item.slug)) &&
        ((minimum === null && maximum === null) ||
          item.variants.some(
            (variant) =>
              variant.price_minor !== null &&
              (minimum === null || variant.price_minor >= minimum) &&
              (maximum === null || variant.price_minor <= maximum),
          )) &&
        keywords.every((word) => haystack.includes(word))
      );
    })
    .sort((first, second) => {
      if (sort === "low" || sort === "high") {
        const a = productPrice(first),
          b = productPrice(second);
        if (a === null) return b === null ? 0 : 1;
        if (b === null) return -1;
        return sort === "low" ? a - b : b - a;
      }
      if (sort === "newest")
        return (
          Date.parse(second.published_at ?? "1970-01-01") -
          Date.parse(first.published_at ?? "1970-01-01")
        );
      return Number(second.featured) - Number(first.featured);
    });

  const pageCount = Math.max(1, Math.ceil(matches.length / pageSize));
  const requested = Number(read(query, "page"));
  const page = Number.isSafeInteger(requested)
    ? Math.min(Math.max(1, requested), pageCount)
    : 1;
  const controls = [
    [
      "category",
      "Category",
      data.categories.map(({ slug, title }) => [slug, title]),
    ],
    ...(data.collections.length
      ? [
          [
            "collection",
            "Collection",
            data.collections.map(({ slug, title }) => [slug, title]),
          ] as const,
        ]
      : []),
    ...catalogControls,
  ] as const;
  const input =
    "border-ink/15 bg-white min-h-11 w-full rounded-lg border px-3 py-2 font-normal";

  return (
    <>
      <form
        action="/shop/catalog"
        role="search"
        aria-label="Search shop products"
        className="border-ink/15 bg-paper grid gap-3 rounded-2xl border p-4"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <label className="grid min-w-0 flex-1 gap-1 text-sm font-bold">
            Search products
            <input
              name="q"
              type="search"
              className={input}
              defaultValue={read(query, "q")}
              placeholder="Title, author, or SKU"
              list="shop-search-suggestions"
            />
          </label>
          <datalist id="shop-search-suggestions">
            {data.products.slice(0, 50).map((item) => (
              <option key={item.slug} value={item.title}>
                {item.specifications.Author}
              </option>
            ))}
          </datalist>
          <Button type="submit" className="w-full sm:w-auto">
            Search
          </Button>
        </div>
        <details className="border-ink/10 border-t pt-2">
          <summary className="cursor-pointer py-2 text-sm font-bold">
            Filters and sorting
          </summary>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {controls.map(([key, label, options]) => (
              <label className="grid gap-1 text-sm font-bold" key={key}>
                {label}
                <select
                  name={key}
                  defaultValue={read(query, key)}
                  className={input}
                >
                  {key !== "sort" && <option value="">All</option>}
                  {options.map(([value, title]) => (
                    <option key={value} value={value}>
                      {title}
                    </option>
                  ))}
                </select>
              </label>
            ))}
            <label className="grid gap-1 text-sm font-bold">
              Minimum price (ETB)
              <input
                type="number"
                name="min"
                min="0"
                step="0.01"
                className={input}
                defaultValue={read(query, "min")}
              />
            </label>
            <label className="grid gap-1 text-sm font-bold">
              Maximum price (ETB)
              <input
                type="number"
                name="max"
                min="0"
                step="0.01"
                className={input}
                defaultValue={read(query, "max")}
              />
            </label>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-4">
            <Button type="submit">Apply filters</Button>
            <Link
              href="/shop/catalog"
              className="text-brand-orange-deep text-sm font-bold underline underline-offset-4"
            >
              Clear filters
            </Link>
          </div>
        </details>
      </form>
      <h2 className="font-display mt-7 mb-4 text-3xl">
        Products ({matches.length})
      </h2>
      {data.unavailable ? (
        <p>The catalog is temporarily unavailable. Please try again shortly.</p>
      ) : matches.length ? (
        <ProductCards
          products={matches.slice((page - 1) * pageSize, page * pageSize)}
          categoryNames={names}
        />
      ) : (
        <p>
          {data.products.length
            ? "No products match these filters."
            : "There are no products listed yet."}
        </p>
      )}
      {pageCount > 1 && (
        <nav
          aria-label="Catalog pages"
          className="mt-5 flex items-center gap-4"
        >
          {page > 1 && (
            <LinkButton href={linksFor(query, page - 1)} variant="ghost">
              Previous
            </LinkButton>
          )}
          <span className="text-sm">
            Page {page} of {pageCount}
          </span>
          {page < pageCount && (
            <LinkButton href={linksFor(query, page + 1)} variant="ghost">
              Next
            </LinkButton>
          )}
        </nav>
      )}
    </>
  );
}

function ProductDetail({
  product,
  data,
  names,
}: {
  product: ShopProduct;
  data: Storefront;
  names: Readonly<Record<string, string>>;
}) {
  const related = data.products
    .filter(
      (item) =>
        item.slug !== product.slug &&
        item.category_slug === product.category_slug,
    )
    .slice(0, 4);
  const collections = data.collections.filter((collection) =>
    collection.product_slugs.includes(product.slug),
  );
  return (
    <>
      <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] lg:gap-12">
        <ProductGallery images={product.images} eager />
        <div className="space-y-5">
          <Link
            href="/shop/catalog"
            className="text-brand-orange-deep text-sm font-bold underline underline-offset-4"
          >
            Back to catalog
          </Link>
          <header>
            <p className="text-brand-orange-deep text-sm font-bold">
              {names[product.category_slug]}
            </p>
            <h1 className="font-display mt-1 text-5xl leading-tight tracking-tight">
              {product.title}
            </h1>
          </header>
          {product.is_mock && (
            <p className="text-brand-orange-deep text-sm font-bold">
              Demo product · Illustrative price · Availability unconfirmed
            </p>
          )}
          <ProductPurchase key={product.slug} product={product} />
          <div className="flex items-center gap-2 text-sm">
            <WishlistButton product={product} /> Save to wishlist
          </div>
          <p className="text-ink/80 leading-7">{product.description}</p>
          {Object.keys(product.specifications).length > 0 && (
            <section className="border-ink/10 border-t pt-4">
              <h2 className="font-display text-2xl">Product details</h2>
              <dl className="mt-2 grid gap-2 text-sm">
                {Object.entries(product.specifications).map(
                  ([label, value]) => (
                    <div key={label} className="flex flex-wrap gap-x-3">
                      <dt
                        className={
                          label.startsWith("Detail") ? "sr-only" : "font-bold"
                        }
                      >
                        {label}
                      </dt>
                      <dd>{value}</dd>
                    </div>
                  ),
                )}
              </dl>
            </section>
          )}
          <section className="border-ink/10 border-t pt-4">
            <h2 className="font-display text-2xl">
              {product.type === "digital"
                ? "Digital delivery"
                : product.type === "experience"
                  ? "Booking"
                  : "Delivery and pickup"}
            </h2>
            <p className="text-ink/75 mt-1 text-sm leading-6">
              The Anbabi team confirms fulfillment options and any fees during
              the order conversation.
            </p>
          </section>
        </div>
      </div>
      {related.length > 0 && (
        <section className="mt-10">
          <h2 className="font-display mb-4 text-3xl">Related products</h2>
          <ProductCards products={related} categoryNames={names} />
        </section>
      )}
      {collections.length > 0 && (
        <section className="mt-8">
          <h2 className="font-display text-3xl">Explore the collection</h2>
          <ul className="mt-2 flex flex-wrap gap-x-5">
            {collections.map((collection) => (
              <li key={collection.slug}>
                <LinkButton
                  href={`/shop/collections/${collection.slug}`}
                  variant="ghost"
                >
                  {collection.title}
                </LinkButton>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

export async function generateMetadata({
  params,
}: RouteProps): Promise<Metadata> {
  const [section, slug] = (await params).segments;
  const data = slug ? await getStorefront() : undefined;
  const title =
    section === "products"
      ? data?.products.find((product) => product.slug === slug)?.title
      : section === "collections"
        ? slug
          ? data?.collections.find((collection) => collection.slug === slug)
              ?.title
          : "Shop collections"
        : section === "cart"
          ? "Shopping cart"
          : section === "wishlist"
            ? "Shop wishlist"
            : "Shop catalog";
  return {
    title,
    alternates: { canonical: `/shop/${section}${slug ? `/${slug}` : ""}` },
    ...(section === "cart" || section === "wishlist"
      ? { robots: { index: false } }
      : {}),
  };
}

export default async function ShopDetailRoute({
  params,
  searchParams,
}: RouteProps) {
  const segments = (await params).segments;
  const [section, slug] = segments;
  if (
    segments.length > 2 ||
    !["catalog", "cart", "wishlist", "collections", "products"].includes(
      section,
    ) ||
    ((section === "catalog" || section === "cart" || section === "wishlist") &&
      slug) ||
    (section === "products" && !slug)
  )
    notFound();

  const data = await getStorefront();
  const names = Object.fromEntries(
    data.categories.map(({ slug, title }) => [slug, title]),
  );
  const product =
    section === "products"
      ? data.products.find((entry) => entry.slug === slug)
      : undefined;
  const collection =
    section === "collections"
      ? data.collections.find((entry) => entry.slug === slug)
      : undefined;
  if (slug && !product && !collection && !data.unavailable) notFound();

  const title =
    collection?.title ??
    {
      cart: "Your cart",
      wishlist: "Your wishlist",
      collections: "Shop collections",
    }[section] ??
    "Shop catalog";
  const collectionProducts =
    collection?.product_slugs.flatMap((item) =>
      data.products.filter((product) => product.slug === item),
    ) ?? [];
  return (
    <>
      <ShopNavigation
        current={`/shop/${section}`}
        products={data.products}
        unavailable={data.unavailable}
      />
      <Container className="py-8 sm:py-11">
        {product ? (
          <ProductDetail product={product} data={data} names={names} />
        ) : (
          <>
            <header className="mb-6">
              <h1 className="font-display text-5xl tracking-tight">{title}</h1>
              {collection && (
                <p className="text-ink/75 mt-3 max-w-2xl leading-7">
                  {collection.description}
                </p>
              )}
            </header>
            {section === "catalog" ? (
              <Catalog data={data} query={await searchParams} names={names} />
            ) : section === "cart" ? (
              <ShopCart
                products={data.products}
                unavailable={data.unavailable}
              />
            ) : section === "wishlist" ? (
              <Wishlist products={data.products} categoryNames={names} />
            ) : data.unavailable ? (
              <p>The catalog is temporarily unavailable.</p>
            ) : collection ? (
              collectionProducts.length ? (
                <>
                  {collection.image && (
                    <div className="bg-paper relative mb-6 aspect-[2.4/1] overflow-hidden rounded-xl">
                      <ProductImage
                        image={collection.image}
                        sizes="100vw"
                        eager
                      />
                    </div>
                  )}
                  <ProductCards
                    products={collectionProducts}
                    categoryNames={names}
                  />
                </>
              ) : (
                <p>There are no products listed in this collection yet.</p>
              )
            ) : data.collections.length ? (
              <ul className="grid gap-4 sm:grid-cols-2">
                {data.collections.map((entry) => (
                  <li
                    key={entry.slug}
                    className="border-ink/15 bg-paper overflow-hidden rounded-xl border"
                  >
                    <Link
                      href={`/shop/collections/${entry.slug}`}
                      className="group block h-full"
                    >
                      <div className="relative aspect-[16/9] overflow-hidden bg-[#eee0d1]">
                        <ProductImage
                          image={
                            entry.image ??
                            data.products.find((product) =>
                              entry.product_slugs.includes(product.slug),
                            )?.images[0]
                          }
                          sizes="(min-width:640px) 50vw, 100vw"
                        />
                      </div>
                      <div className="p-5">
                        <h2 className="font-display text-3xl group-hover:underline">
                          {entry.title}
                        </h2>
                        <p className="text-ink/75 mt-2">{entry.description}</p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p>There are no collections listed yet.</p>
            )}
          </>
        )}
      </Container>
    </>
  );
}
