"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Heart, X } from "lucide-react";
import { useStorefront } from "./StorefrontProvider";

export function QuickViewModal() {
  const {
    quickViewProduct: product,
    closeQuickView,
    formatMoney,
    addToCart,
    isWishlisted,
    toggleWishlist,
    isCartLoading,
  } = useStorefront();

  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!product) return;
    const firstColor = product.colors[0]?.name ?? "";
    setSelectedColor(firstColor);
    const firstInStock = product.variants.find(
      (v) => v.colorName === firstColor && v.stockQty > 0
    );
    setSelectedSize(
      firstInStock?.size ??
        product.variants.find((v) => v.colorName === firstColor)?.size ??
        ""
    );
    setError(null);
  }, [product]);

  const colorVariants = useMemo(() => {
    if (!product) return [];
    return product.variants.filter((v) => v.colorName === selectedColor);
  }, [product, selectedColor]);

  if (!product) return null;

  const activeVariant = colorVariants.find((v) => v.size === selectedSize);
  const activeSwatch = product.colors.find((c) => c.name === selectedColor);
  const displayImg = activeSwatch?.imageUrl ?? product.primaryImage;
  const saved = isWishlisted(product.id);

  const handleColorChange = (colorName: string) => {
    setSelectedColor(colorName);
    const vars = product.variants.filter((v) => v.colorName === colorName);
    const sameSize = vars.find((v) => v.size === selectedSize && v.stockQty > 0);
    const firstAvail = vars.find((v) => v.stockQty > 0);
    setSelectedSize(sameSize?.size ?? firstAvail?.size ?? vars[0]?.size ?? "");
    setError(null);
  };

  const handleAdd = async () => {
    if (!activeVariant || activeVariant.stockQty <= 0) {
      setError("Please select an available size.");
      return;
    }
    const res = await addToCart(activeVariant.id, 1, true);
    if (res.ok) {
      closeQuickView();
    } else if (res.error) {
      setError(res.error);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Quick view: ${product.title}`}
      className="fixed inset-0 z-[80] flex items-center justify-center p-4"
    >
      <div
        className="fixed inset-0 bg-black/50 animate-fade-in"
        onClick={closeQuickView}
      />

      <div className="relative z-10 w-full max-w-[820px] bg-white border border-[#E8E8E1] grid grid-cols-1 md:grid-cols-2 max-h-[90vh] overflow-y-auto animate-fade-in">
        <button
          type="button"
          onClick={closeQuickView}
          aria-label="Close quick view"
          className="absolute top-3.5 right-3.5 z-10 w-9 h-9 bg-white/90 flex items-center justify-center text-black hover:opacity-60 cursor-pointer"
        >
          <X className="w-5 h-5" strokeWidth={1.3} />
        </button>

        {/* Image */}
        <div className="relative bg-[#F6F6F4] aspect-[3/4] md:aspect-auto md:min-h-[480px] overflow-hidden">
          <img
            src={displayImg}
            alt={product.title}
            className="w-full h-full object-cover object-top"
          />
          {product.isSoldOut && (
            <span className="absolute top-4 left-4 bg-white/95 border border-[#E8E8E1] px-2.5 py-1 text-[10px] uppercase tracking-[0.16em]">
              Sold Out
            </span>
          )}
        </div>

        {/* Info */}
        <div className="p-6 md:p-9 flex flex-col justify-between">
          <div>
            <p className="text-[10.5px] uppercase tracking-[0.18em] text-[#595955] mb-1.5">
              {product.sku}
            </p>
            <h2 className="font-editorial text-[24px] md:text-[26px] text-black leading-tight">
              {product.title}
            </h2>
            <p className="text-[16px] font-light text-black mt-2.5">
              {formatMoney(product.priceCents)}
            </p>

            <p className="text-[13px] font-light text-[#595955] leading-relaxed mt-4 line-clamp-3">
              {product.description}
            </p>

            {/* Color Swatches */}
            {product.colors.length > 0 && (
              <div className="mt-6">
                <p className="text-[11px] uppercase tracking-[0.16em] text-black mb-2.5">
                  Color:{" "}
                  <span className="font-light text-[#595955]">
                    {selectedColor}
                  </span>
                </p>
                <div className="flex items-center gap-2">
                  {product.colors.map((c) => {
                    const isActive = c.name === selectedColor;
                    return (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() => handleColorChange(c.name)}
                        aria-label={`Select color ${c.name}`}
                        className={`w-7 h-7 p-[2px] border cursor-pointer ${
                          isActive ? "border-black" : "border-[#D6D6CE]"
                        }`}
                      >
                        <span
                          className="block w-full h-full"
                          style={{ backgroundColor: c.hex }}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Sizes */}
            <div className="mt-6">
              <p className="text-[11px] uppercase tracking-[0.16em] text-black mb-2.5">
                Size:{" "}
                <span className="font-light text-[#595955]">
                  {selectedSize || "—"}
                </span>
              </p>
              <div className="flex flex-wrap gap-2">
                {colorVariants.map((v) => {
                  const unavailable = v.stockQty <= 0;
                  const active = v.size === selectedSize && !unavailable;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      disabled={unavailable}
                      onClick={() => {
                        setSelectedSize(v.size);
                        setError(null);
                      }}
                      className={`min-w-[44px] h-[38px] px-3 text-[12px] uppercase tracking-[0.08em] border transition-colors ${
                        unavailable
                          ? "size-unavailable"
                          : active
                          ? "bg-[#111111] text-white border-[#111111] cursor-pointer"
                          : "bg-white text-black border-[#E8E8E1] hover:border-black cursor-pointer"
                      }`}
                    >
                      {v.size}
                    </button>
                  );
                })}
              </div>
            </div>

            {error && (
              <p className="text-[12px] text-red-700 mt-3">{error}</p>
            )}
          </div>

          <div className="mt-8 space-y-3">
            <div className="flex items-stretch gap-2.5">
              <button
                type="button"
                disabled={
                  product.isSoldOut ||
                  !activeVariant ||
                  activeVariant.stockQty <= 0 ||
                  isCartLoading
                }
                onClick={() => void handleAdd()}
                className="btn-solid flex-1"
              >
                {product.isSoldOut ? "Sold Out" : "Add to Cart"}
              </button>
              <button
                type="button"
                onClick={() => void toggleWishlist(product.id)}
                aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
                className="w-[46px] border border-[#111111] flex items-center justify-center hover:bg-[#F6F6F4] transition-colors cursor-pointer"
              >
                <Heart
                  className="w-4 h-4 text-black"
                  strokeWidth={1.35}
                  fill={saved ? "#000000" : "none"}
                />
              </button>
            </div>

            <Link
              href={`/products/${product.handle}`}
              onClick={closeQuickView}
              className="block text-center text-[11px] uppercase tracking-[0.18em] text-black underline underline-offset-4 py-1.5 hover:opacity-65"
            >
              View Full Product Details
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
