"use client";

import type { Entity } from "@/lib/types";
import { cx } from "./ui";

const SIZE = { xs: 28, sm: 32, md: 40, lg: 64 } as const;

/** Logo produk. Memakai logo mock per merek (bukan logo resmi); inisial sebagai cadangan. */
export function BrandLogo({ e, size = "md", className }: { e: Entity; size?: keyof typeof SIZE; className?: string }) {
  const px = SIZE[size];
  if (e.card?.brand)
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={`/brand/products/${e.card.brand}.svg`} alt="" aria-hidden width={px} height={px} className={cx("shrink-0", className)} style={{ width: px, height: px }} data-brand={e.card.brand} />
    );
  return (
    <span
      className={cx("grid shrink-0 place-items-center font-bold text-white", size === "lg" ? "rounded-2xl text-lg" : "rounded-xl text-xs", className)}
      style={{ background: e.card?.color ?? e.color, width: px, height: px }}
      aria-hidden
    >
      {e.card?.initials ?? e.name.slice(0, 2).toUpperCase()}
    </span>
  );
}
