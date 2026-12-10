"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import type { ProductCardDTO } from "@/lib/types";
import { useStorefront } from "./StorefrontProvider";

interface ProductCardProps {
  product: ProductCardDTO;
  priority?: boolean;
}

export function ProductCard({ product }: ProductCardProps) {
  const { formatMoney, isWishlisted, toggleWishlist, openQuickView } =
    useStorefront();

  const [selectedColor, setSelectedColor] = useState<string>(
    product.colors[0]?.name ?? ""
  );
  const [hovered, setHovered] = useState(false);

  const saved = isWishlisted(product.id);
  const activeSwatch = product.colors.find((c) => c.name === selectedColor);

  const baseImage = activeSwatch?.imageUrl ?? product.primaryImage;
  const hoverImage =
    product.images.find(
      (img) =>
        img.url !== baseImage &&
        (!selectedColor || !img.colorName || img.colorName === selectedColor)
    )?.url ?? product.secondaryImage;

  const displayedImage = hovered && hoverImage ? hoverImage : baseImage;

  return (
    <article
      className="group flex flex-col bg-white"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Portrait image frame — strict 0px border-radius */}
      <div className="relative w-full aspect-[2/3] bg-[#F6F6F4] overflow-hidden">
        <Link
          href={`/products/${product.handle}`}
          className="block w-full h-full"
          aria-label={product.title}
        >
          <img
            src={displayedImage}
            alt={product.title}
            loading="lazy"
            className={`w-full h-full object-cover ${
              product.category === "shoes" || product.category === "bags"
                ? "object-center"
                : "object-top"
            } transition-transform duration-700 ease-out group-hover:scale-[1.03] ${
              product.isSoldOut ? "opacity-85" : ""
            }`}
          />
        </Link>

        {/* Subtle Sold Out badge */}
        {product.isSoldOut && (
          <span className="pointer-events-none absolute top-3 left-3 bg-white/95 text-[#111111] border border-[#E8E8E1] px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.16em]">
            Sold Out
          </span>
        )}

        {/* Wishlist Heart icon */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            void toggleWishlist(product.id);
          }}
          aria-label={
            saved
              ? `Remove ${product.title} from wishlist`
              : `Save ${product.title} to wishlist`
          }
          className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center bg-white/80 hover:bg-white transition-colors cursor-pointer"
        >
          <Heart
            className="w-[15px] h-[15px] text-black transition-transform duration-150"
            strokeWidth={1.35}
            fill={saved ? "#000000" : "none"}
          />
        </button>

        {/* Quick View overlay button on hover (accessible on focus too) */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            openQuickView(product);
          }}
          className="absolute inset-x-0 bottom-0 bg-white/95 hover:bg-[#111111] hover:text-white text-[#111111] border-t border-[#E8E8E1] py-2.5 text-[11px] font-medium uppercase tracking-[0.18em] opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 focus:opacity-100 focus:translate-y-0 transition-all duration-200 cursor-pointer"
        >
          Quick View
        </button>
      </div>

      {/* Product meta below image */}
      <div className="pt-3 flex flex-col items-start gap-1.5">
        {/* Sharp square color swatches */}
        {product.colors.length > 0 && (
          <div className="flex items-center gap-1.5 mb-0.5">
            {product.colors.map((swatch) => {
              const isSelected = swatch.name === selectedColor;
              return (
                <button
                  key={swatch.name}
                  type="button"
                  title={swatch.name}
                  aria-label={`Color ${swatch.name}`}
                  onClick={() => setSelectedColor(swatch.name)}
                  className={`w-3.5 h-3.5 p-[1.5px] border transition-colors cursor-pointer ${
                    isSelected
                      ? "border-black"
                      : "border-[#D6D6CE] hover:border-black/60"
                  }`}
                >
                  <span
                    className="block w-full h-full"
                    style={{ backgroundColor: swatch.hex }}
                  />
                </button>
              );
            })}
          </div>
        )}

        <Link
          href={`/products/${product.handle}`}
          className="text-[13.5px] md:text-[14px] font-normal text-black leading-snug tracking-[0.02em] hover:underline underline-offset-4 line-clamp-1"
        >
          {product.title}
        </Link>

        <div className="flex items-center gap-2 text-[13px] font-light text-[#111111] tracking-[0.03em]">
          <span>{formatMoney(product.priceCents)}</span>
          {product.compareAtCents && product.compareAtCents > product.priceCents && (
            <span className="line-through text-[#888882] text-[12px]">
              {formatMoney(product.compareAtCents)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
