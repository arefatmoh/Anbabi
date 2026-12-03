import Link from "next/link";

import {
  ProductCards,
  ShopNavigation,
} from "@/components/shop/shop-catalog-ui";
import { ProductImage } from "@/components/shop/shop-media";
import { ArrowIcon, LinkButton } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import type { ReadingCycle } from "@/lib/content-types";
import { shopPhotos } from "@/lib/content/shop-preview";
import type { ShopImage, Storefront } from "@/lib/content/shop-types";
import { siteConfig } from "@/lib/site";

const categoryPhotos: Readonly<Record<string, ShopImage>> = {
  books: shopPhotos.thoughtful,
  "reading-essentials": shopPhotos.journal,
  merchandise: shopPhotos.tote,
  digital: shopPhotos.digital,
  bundles: shopPhotos.starter,
};

export function ShopPage({
  catalog,
  currentCycle,
  newsletterUrl,
}: {
  catalog: Storefront;
  currentCycle: ReadingCycle;
  newsletterUrl?: string;
}) {
  const featured = catalog.products.filter((item) => item.featured).slice(0, 6);
  const collections = catalog.collections
    .filter(
      (collection) =>
        collection.featured &&
        collection.product_slugs.some((slug) =>
          catalog.products.some((product) => product.slug === slug),
        ),
    )
    .slice(0, 5);
  const recent = [...catalog.products]
    .filter((item) => item.published_at)
    .sort((a, b) => (b.published_at ?? "").localeCompare(a.published_at ?? ""))
    .slice(0, 8);
  const bundles = catalog.products
    .filter((item) => item.type === "bundle")
    .slice(0, 4);
  const names = Object.fromEntries(
    catalog.categories.map(({ slug, title }) => [slug, title]),
  );
  const hero = collections[0];
  const heroProduct =
    hero &&
    catalog.products.find((item) => item.slug === hero.product_slugs[0]);
  const preview = catalog.products.some((item) => item.is_mock);

  return (
    <>
      <ShopNavigation
        current="/shop"
        products={catalog.products}
        unavailable={catalog.unavailable}
      />

      <section className="bg-[#f1e6d8]">
        <Container className="grid items-stretch lg:grid-cols-[0.85fr_1.15fr]">
          <header className="flex flex-col justify-center gap-4 py-8 lg:py-14 lg:pr-10">
            <p className="font-note text-brand-orange-deep text-3xl">
              The Anbabi Shop
            </p>
            <h1 className="font-display max-w-[13ch] text-[clamp(3rem,5.8vw,5.5rem)] leading-[0.96] tracking-[-0.045em]">
              Good things for curious minds.
            </h1>
            <p className="text-ink/80 max-w-md text-lg leading-7">
              Books, tools, and thoughtful products for those who love to read,
              learn, and grow.
            </p>
            <div className="mt-1 flex flex-wrap gap-3">
              <LinkButton
                href={hero ? `/shop/collections/${hero.slug}` : "/shop/catalog"}
              >
                {hero ? "Shop the collection" : "Shop the catalog"}{" "}
                <ArrowIcon />
              </LinkButton>
              <LinkButton
                href={hero ? "/shop/catalog" : "#shop-categories"}
                variant="ghost"
              >
                {hero ? "Discover all products" : "Explore by category"}
              </LinkButton>
            </div>
            {preview && (
              <p className="text-ink/75 text-sm">
                Demo catalog · Prices are illustrative and product concepts are
                marked.
              </p>
            )}
          </header>
          <div className="relative -mx-5 aspect-[4/3] overflow-hidden bg-[#d9b79a] sm:mx-0 lg:aspect-auto lg:min-h-[27rem]">
            <ProductImage
              image={
                preview
                  ? shopPhotos.hero
                  : (hero?.image ?? heroProduct?.images[0] ?? shopPhotos.hero)
              }
              eager
              sizes="(min-width:1024px) 57vw, 100vw"
            />
            {hero && (
              <Link
                href={`/shop/collections/${hero.slug}`}
                className="bg-cream hover:bg-peach absolute bottom-4 left-4 flex max-w-[calc(100%-2rem)] items-center gap-4 px-4 py-3 text-sm font-bold"
              >
                {hero.title}
                <ArrowIcon />
              </Link>
            )}
          </div>
        </Container>
      </section>

      <section className="py-7 sm:py-10" aria-labelledby="shop-categories">
        <Container>
          <h2 id="shop-categories" className="font-display text-4xl">
            Shop by category
          </h2>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {catalog.categories
              .filter(
                (category) =>
                  category.slug !== "experiences" ||
                  catalog.products.some(
                    (product) => product.category_slug === category.slug,
                  ),
              )
              .map((category) => {
                const image = preview
                  ? categoryPhotos[category.slug]
                  : catalog.products.find(
                      (item) => item.category_slug === category.slug,
                    )?.images[0];
                return (
                  <li key={category.slug} className="min-w-0">
                    <Link
                      href={`/shop/catalog?category=${category.slug}`}
                      className="group bg-paper border-ink/10 block h-full overflow-hidden rounded-xl border"
                    >
                      {image && (
                        <div className="relative aspect-[5/4] overflow-hidden bg-[#eee0d1]">
                          <ProductImage
                            image={image}
                            sizes="(min-width:1024px) 20vw, 50vw"
                          />
                        </div>
                      )}
                      <span className="font-display flex min-h-14 items-center justify-between gap-2 px-3 py-2 text-lg leading-tight group-hover:underline sm:text-xl">
                        {category.title}
                        <span aria-hidden className="shrink-0 text-sm">
                          ↗
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
          </ul>
        </Container>
      </section>

      <section
        id="shop-items"
        className="bg-cream border-ink/10 scroll-mt-24 border-y py-8 sm:py-11"
      >
        <Container>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <h2 className="font-display text-4xl sm:text-5xl">On the shelf</h2>
            <LinkButton href="/shop/catalog" variant="ghost">
              Browse all products <ArrowIcon />
            </LinkButton>
          </div>
          {catalog.unavailable ? (
            <p>The catalog is temporarily unavailable.</p>
          ) : catalog.products.length ? (
            <ProductCards
              layout="featured"
              products={
                featured.length ? featured : catalog.products.slice(0, 6)
              }
              categoryNames={names}
            />
          ) : (
            <p>
              The next selection is being prepared. Ask the Anbabi team about
              the current reading-cycle book.
            </p>
          )}
        </Container>
      </section>

      {collections.length > 0 && (
        <section className="bg-[#eae0d3] py-8 sm:py-12">
          <Container>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 className="font-display text-4xl sm:text-5xl">
                Curated collections
              </h2>
              <LinkButton href="/shop/collections" variant="ghost">
                See all collections <ArrowIcon />
              </LinkButton>
            </div>
            <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
              {collections.map((collection, index) => {
                const image =
                  collection.image ??
                  catalog.products.find((item) =>
                    collection.product_slugs.includes(item.slug),
                  )?.images[0];
                return (
                  <li
                    key={collection.slug}
                    className={`border-ink/12 bg-cream overflow-hidden rounded-xl border ${index < 2 ? "lg:col-span-3" : "lg:col-span-2"}`}
                  >
                    <Link
                      href={`/shop/collections/${collection.slug}`}
                      className="group block h-full"
                    >
                      <div
                        className={`relative overflow-hidden bg-[#e4d1bd] ${index < 2 ? "aspect-[16/9]" : "aspect-[3/2]"}`}
                      >
                        <ProductImage
                          image={image}
                          sizes="(min-width:1024px) 50vw, 100vw"
                        />
                      </div>
                      <div className="p-5">
                        <h3 className="font-display flex items-center justify-between gap-3 text-3xl group-hover:underline">
                          {collection.title}
                          <ArrowIcon />
                        </h3>
                        <p className="text-ink/75 mt-2 leading-7">
                          {collection.description}
                        </p>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Container>
        </section>
      )}

      {bundles.length > 0 && (
        <section className="border-ink/10 border-t py-8 sm:py-11">
          <Container>
            <h2 className="font-display mb-5 text-4xl sm:text-5xl">
              Anbabi bundles
            </h2>
            <ProductCards
              layout="bundle"
              products={bundles}
              categoryNames={names}
            />
          </Container>
        </section>
      )}
      {recent.length > 0 && (
        <section className="border-ink/10 bg-paper border-y py-8 sm:py-11">
          <Container>
            <h2 className="font-display mb-4 text-4xl sm:text-5xl">
              New arrivals
            </h2>
            <ProductCards
              layout="compact"
              products={recent}
              categoryNames={names}
            />
          </Container>
        </section>
      )}

      <section className="bg-[#e8dbca] py-8">
        <Container className="grid items-center gap-6 md:grid-cols-2">
          <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-[#d9b79a]">
            <ProductImage
              image={shopPhotos.story}
              sizes="(min-width:768px) 50vw, 100vw"
            />
          </div>
          <div className="py-3 md:pl-5">
            <p className="font-note text-brand-orange-deep text-2xl">
              The Anbabi story
            </p>
            <h2 className="font-display mt-1 text-4xl sm:text-5xl">
              A shop that keeps the circle reading.
            </h2>
            <p className="text-ink/80 mt-3 max-w-md leading-7">
              Purchases help sustain Anbabi’s reading circles and learning
              initiatives. The team confirms each order, including price and
              delivery, through Telegram.
            </p>
            <LinkButton
              href={`/cycles/${currentCycle.slug}`}
              variant="ghost"
              className="mt-2"
            >
              See the Current Cycle <ArrowIcon />
            </LinkButton>
          </div>
        </Container>
      </section>

      <section className="bg-ink text-cream py-8 sm:py-10">
        <Container className="flex flex-wrap items-center justify-between gap-5">
          <div>
            <h2 className="font-display text-4xl">News from the shelf</h2>
            <p className="mt-2 text-sm">
              New books, collections, and reading recommendations from Anbabi.
            </p>
          </div>
          <LinkButton
            href={newsletterUrl ?? siteConfig.telegramUrl}
            external
            variant="inverse"
          >
            {newsletterUrl
              ? "Subscribe by email"
              : "Follow updates on Telegram"}{" "}
            <ArrowIcon />
          </LinkButton>
        </Container>
      </section>
    </>
  );
}
