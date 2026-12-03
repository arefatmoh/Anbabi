import {
  shopCategories,
  type ShopCollection,
  type ShopProduct,
  type Storefront,
} from "@/lib/content/shop-types";
import {
  previewCollections,
  previewProducts,
} from "@/lib/content/shop-preview";
export async function getStorefront(): Promise<Storefront> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !key) {
    return {
      categories: shopCategories,
      products: process.env.NODE_ENV === "development" ? previewProducts : [],
      collections:
        process.env.NODE_ENV === "development" ? previewCollections : [],
    };
  }

  async function list<T>(table: string, query: string): Promise<T[]> {
    // Page explicitly because Supabase's REST API limits rows per response.
    const pageSize = 100;
    const rows: T[] = [];
    for (let offset = 0; ; offset += pageSize) {
      const response = await fetch(
        `${url!.replace(/\/$/, "")}/rest/v1/${table}?${query}&limit=${pageSize}&offset=${offset}`,
        {
          headers: { apikey: key! },
          cache: "no-store",
          signal: AbortSignal.timeout(8_000),
        },
      );
      if (!response.ok)
        throw new Error(`Shop catalog response ${response.status}`);
      const page = (await response.json()) as T[];
      rows.push(...page);
      if (page.length < pageSize) return rows;
    }
  }

  try {
    const [categories, products, collections] = await Promise.all([
      list<Storefront["categories"][number]>(
        "shop_categories",
        "select=slug,title&order=display_order.asc,slug.asc",
      ),
      list<ShopProduct>(
        "shop_products",
        "select=slug,title,category_slug,type,description,specifications,images,variants:shop_product_variants(sku,name,price_minor,compare_at_minor,stock),featured,published_at,is_mock&status=eq.published&is_mock=eq.false&order=published_at.desc.nullslast,slug.asc",
      ),
      list<ShopCollection>(
        "shop_collections",
        "select=slug,title,description,product_slugs,featured&order=display_order.asc,slug.asc",
      ),
    ]);
    return { categories, products, collections };
  } catch {
    console.error("Unable to load the public Shop catalog.");
    return {
      categories: shopCategories,
      products: [],
      collections: [],
      unavailable: true,
    };
  }
}
