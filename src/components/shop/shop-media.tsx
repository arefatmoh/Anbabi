import Image from "next/image";
import { assets } from "@/lib/assets";
import type { ShopImage } from "@/lib/content/shop-types";

export function ProductImage({
  image,
  eager = false,
  inset = false,
  sizes,
}: {
  image?: ShopImage;
  eager?: boolean;
  inset?: boolean;
  sizes: string;
}) {
  const src = image?.src;
  const valid =
    typeof src === "string" &&
    ((src.startsWith("/") && !src.startsWith("//") && !src.includes("\\")) ||
      src.startsWith("https://"));
  return (
    <Image
      src={valid ? src : assets.illustrations.bookStackGrowth}
      alt={valid ? (image?.alt ?? "") : ""}
      fill
      sizes={sizes}
      loading={eager ? "eager" : "lazy"}
      unoptimized={valid && src.startsWith("https://")}
      className={`motion-safe:transition-transform motion-safe:group-hover:scale-[1.025] ${src?.startsWith("/assets/shop/") && src.endsWith(".webp") ? "object-cover" : inset ? "object-contain p-1" : "object-contain p-5 sm:p-6"}`}
    />
  );
}
