export const shopCategories = [
  { slug: "books", title: "Books" },
  { slug: "reading-essentials", title: "Reading Essentials" },
  { slug: "merchandise", title: "Anbabi Merchandise" },
  { slug: "digital", title: "Digital Products" },
  { slug: "bundles", title: "Bundles and Gifts" },
  { slug: "experiences", title: "Programs and Experiences" },
] as const;

export type ShopCategory = { slug: string; title: string };
export type ShopProductType = "physical" | "digital" | "experience" | "bundle";
export type ShopImage = { src: string; alt: string };
export type ShopVariant = {
  sku: string;
  name: string;
  price_minor: number | null;
  compare_at_minor: number | null;
  stock: number | null;
};
export type ShopProduct = {
  slug: string;
  title: string;
  category_slug: string;
  type: ShopProductType;
  description: string;
  specifications: Readonly<Record<string, string>>;
  images: readonly ShopImage[];
  variants: readonly ShopVariant[];
  featured: boolean;
  published_at: string | null;
  is_mock: boolean;
};
export type ShopCollection = {
  slug: string;
  title: string;
  description: string;
  product_slugs: readonly string[];
  image?: ShopImage;
  featured: boolean;
};
export type Storefront = {
  categories: readonly ShopCategory[];
  products: readonly ShopProduct[];
  collections: readonly ShopCollection[];
  unavailable?: boolean;
};

export const maxCartQuantity = 20;

export function allowedQuantity(variant: ShopVariant) {
  return Math.min(variant.stock ?? maxCartQuantity, maxCartQuantity);
}

export function priceLabel(minor: number | null) {
  return minor === null
    ? "Ask for price"
    : `${new Intl.NumberFormat("en-ET", { maximumFractionDigits: 2 }).format(minor / 100)} ETB`;
}

export function productPrice(product: ShopProduct) {
  const prices = product.variants.flatMap((variant) =>
    variant.price_minor === null ? [] : [variant.price_minor],
  );
  if (!prices.length) return null;
  return Math.min(...prices);
}

export function availabilityLabel(product: ShopProduct) {
  if (
    product.variants.some(
      (variant) => variant.stock !== null && variant.stock > 0,
    )
  )
    return "In stock";
  return product.variants.some((variant) => variant.stock === null)
    ? "Confirm availability"
    : "Out of stock";
}
