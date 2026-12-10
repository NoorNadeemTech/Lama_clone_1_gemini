"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  Heart,
  Minus,
  Plus,
  Ruler,
  Sparkles,
  X,
  ZoomIn,
} from "lucide-react";
import type { ProductCardDTO } from "@/lib/types";
import { getRegionConfig } from "@/lib/regions";
import { useStorefront } from "./StorefrontProvider";
import { ProductCard } from "./ProductCard";

interface ProductDetailViewProps {
  product: ProductCardDTO;
  related: ProductCardDTO[];
}

export function ProductDetailView({
  product,
  related,
}: ProductDetailViewProps) {
  const router = useRouter();
  const {
    formatMoney,
    region,
    addToCart,
    isCartLoading,
    isWishlisted,
    toggleWishlist,
  } = useStorefront();

  const regionCfg = getRegionConfig(region);
  const initialColor = product.colors[0]?.name ?? "";
  const [selectedColor, setSelectedColor] = useState(initialColor);

  const colorVariants = useMemo(
    () => product.variants.filter((v) => v.colorName === selectedColor),
    [product.variants, selectedColor]
  );

  const [selectedSize, setSelectedSize] = useState<string>(() => {
    const avail = product.variants.find(
      (v) => v.colorName === initialColor && v.stockQty > 0
    );
    return (
      avail?.size ??
      product.variants.find((v) => v.colorName === initialColor)?.size ??
      ""
    );
  });

  const [quantity, setQuantity] = useState(1);
  const [activeImageUrl, setActiveImageUrl] = useState(
    product.images[0]?.url ?? product.primaryImage
  );
  const [isZooming, setIsZooming] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  const [openAccordion, setOpenAccordion] = useState<string | null>(
    "description"
  );
  const [isSizeChartOpen, setIsSizeChartOpen] = useState(false);
  const [chartUnit, setChartUnit] = useState<"in" | "cm">("in");
  const [isSizeCalcOpen, setIsSizeCalcOpen] = useState(false);
  const [calcHeight, setCalcHeight] = useState("168");
  const [calcWeight, setCalcWeight] = useState("58");
  const [calcFit, setCalcFit] = useState<"fitted" | "regular" | "relaxed">(
    "regular"
  );
  const [recommendedSize, setRecommendedSize] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const activeVariant = colorVariants.find((v) => v.size === selectedSize);
  const saved = isWishlisted(product.id);
  const isShoe = product.category === "shoes";
  const isOneSize =
    colorVariants.length === 1 && colorVariants[0]?.size === "ONE SIZE";

  const handleSelectColor = (colorName: string) => {
    setSelectedColor(colorName);
    setActionError(null);
    const matchingImage =
      product.images.find((i) => i.colorName === colorName)?.url ??
      product.colors.find((c) => c.name === colorName)?.imageUrl;
    if (matchingImage) setActiveImageUrl(matchingImage);

    const nextVars = product.variants.filter((v) => v.colorName === colorName);
    const keep = nextVars.find((v) => v.size === selectedSize && v.stockQty > 0);
    const firstAvail = nextVars.find((v) => v.stockQty > 0);
    setSelectedSize(keep?.size ?? firstAvail?.size ?? nextVars[0]?.size ?? "");
    setQuantity(1);
  };

  const handleAddToCart = async () => {
    setActionError(null);
    if (!activeVariant || activeVariant.stockQty <= 0) {
      setActionError("Please select an available size.");
      return;
    }
    const res = await addToCart(activeVariant.id, quantity, true);
    if (!res.ok && res.error) setActionError(res.error);
  };

  const handleBuyNow = async () => {
    setActionError(null);
    if (!activeVariant || activeVariant.stockQty <= 0) {
      setActionError("Please select an available size.");
      return;
    }
    const res = await addToCart(activeVariant.id, quantity, false);
    if (res.ok) {
      router.push("/checkout");
    } else if (res.error) {
      setActionError(res.error);
    }
  };

  const computeRecommendedSize = (e: React.FormEvent) => {
    e.preventDefault();
    const h = Number(calcHeight) || 168;
    const w = Number(calcWeight) || 58;
    const score = (w - 45) * 0.9 + (h - 155) * 0.35 + (calcFit === "relaxed" ? 6 : calcFit === "fitted" ? -5 : 0);
    let rec = "M";
    if (score < 8) rec = "XS";
    else if (score < 18) rec = "S";
    else if (score < 29) rec = "M";
    else if (score < 40) rec = "L";
    else rec = "XL";
    setRecommendedSize(rec);
  };

  const parentCollectionHref =
    product.gender === "man"
      ? "/collections/man"
      : product.category === "shoes"
      ? "/collections/shoes"
      : product.category === "bags"
      ? "/collections/bags"
      : "/collections/woman-apparel-new-in";

  const parentLabel =
    product.gender === "man"
      ? "Man"
      : product.category === "shoes"
      ? "Shoes"
      : product.category === "bags"
      ? "Bags"
      : "Woman";

  const maxQty = Math.max(1, Math.min(10, activeVariant?.stockQty ?? 1));

  return (
    <div className="w-full bg-white">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 pt-6 pb-16 md:pt-10 md:pb-24">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="text-[11px] uppercase tracking-[0.16em] text-[#595955] mb-6 md:mb-8 flex items-center gap-2 overflow-x-auto no-scrollbar whitespace-nowrap"
        >
          <Link href="/" className="hover:text-black transition-colors">
            Home
          </Link>
          <span>/</span>
          <Link
            href={parentCollectionHref}
            className="hover:text-black transition-colors"
          >
            {parentLabel}
          </Link>
          <span>/</span>
          <span className="text-black">{product.title}</span>
        </nav>

        {/* Main Split Layout: Left Gallery + Right Buy Box */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
          {/* LEFT: Vertical Thumbnail Stack + Large Zoomable Main Image */}
          <div className="lg:col-span-7 flex flex-col-reverse md:flex-row gap-3.5 md:gap-4">
            {/* Thumbnails */}
            {product.images.length > 1 && (
              <div className="flex md:flex-col gap-2.5 overflow-x-auto md:overflow-y-auto no-scrollbar md:w-[82px] shrink-0">
                {product.images.map((img) => {
                  const isActive = img.url === activeImageUrl;
                  return (
                    <button
                      key={img.id}
                      type="button"
                      onClick={() => {
                        setActiveImageUrl(img.url);
                        if (img.colorName && img.colorName !== selectedColor) {
                          setSelectedColor(img.colorName);
                        }
                      }}
                      aria-label={`View ${img.alt}`}
                      className={`w-[68px] md:w-full aspect-[2/3] bg-[#F6F6F4] overflow-hidden border transition-colors shrink-0 cursor-pointer ${
                        isActive
                          ? "border-black"
                          : "border-transparent hover:border-[#C8C8C0]"
                      }`}
                    >
                      <img
                        src={img.url}
                        alt={img.alt}
                        className="w-full h-full object-cover object-top"
                      />
                    </button>
                  );
                })}
              </div>
            )}

            {/* Main Image (hover zoom + click lightbox) */}
            <div
              className="relative flex-1 aspect-[3/4] bg-[#F6F6F4] overflow-hidden cursor-zoom-in group"
              onMouseEnter={() => setIsZooming(true)}
              onMouseLeave={() => setIsZooming(false)}
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const x = ((e.clientX - rect.left) / rect.width) * 100;
                const y = ((e.clientY - rect.top) / rect.height) * 100;
                setZoomOrigin({ x, y });
              }}
              onClick={() => setIsLightboxOpen(true)}
            >
              <img
                src={activeImageUrl}
                alt={product.title}
                className="w-full h-full object-cover object-top transition-transform duration-200 ease-out"
                style={
                  isZooming
                    ? {
                        transform: "scale(1.65)",
                        transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                      }
                    : undefined
                }
              />

              {product.isSoldOut && (
                <span className="absolute top-4 left-4 bg-white/95 border border-[#E8E8E1] px-3 py-1 text-[10.5px] uppercase tracking-[0.18em] text-black">
                  Sold Out
                </span>
              )}

              <span
                aria-hidden="true"
                className="absolute bottom-4 right-4 w-9 h-9 bg-white/85 flex items-center justify-center text-black opacity-80 group-hover:opacity-100 transition-opacity"
              >
                <ZoomIn className="w-4 h-4" strokeWidth={1.3} />
              </span>
            </div>
          </div>

          {/* RIGHT: Buy Box */}
          <div className="lg:col-span-5 lg:sticky lg:top-[142px]">
            <h1 className="font-editorial text-[28px] sm:text-[30.6px] leading-[1.2] tracking-[0.04em] text-black">
              {product.title}
            </h1>

            <p className="text-[11px] uppercase tracking-[0.18em] text-[#595955] mt-2">
              SKU: {product.sku}
            </p>

            <div className="flex items-baseline gap-3 mt-4 pb-6 border-b border-[#E8E8E1]">
              <span className="text-[20px] font-light tracking-[0.03em] text-black">
                {formatMoney(product.priceCents)}
              </span>
              {product.compareAtCents &&
                product.compareAtCents > product.priceCents && (
                  <span className="text-[15px] font-light line-through text-[#888882]">
                    {formatMoney(product.compareAtCents)}
                  </span>
                )}
            </div>

            {/* Color Swatches (Sharp Squares) */}
            {product.colors.length > 0 && (
              <div className="mt-6">
                <p className="text-[11.5px] font-medium uppercase tracking-[0.18em] text-black mb-3">
                  COLOR:{" "}
                  <span className="font-light text-[#595955]">
                    {selectedColor}
                  </span>
                </p>
                <div className="flex items-center gap-2.5">
                  {product.colors.map((c) => {
                    const isSelected = c.name === selectedColor;
                    return (
                      <button
                        key={c.name}
                        type="button"
                        title={c.name}
                        aria-label={`Select color ${c.name}`}
                        onClick={() => handleSelectColor(c.name)}
                        className={`w-8 h-8 p-[2px] border transition-colors cursor-pointer ${
                          isSelected
                            ? "border-black"
                            : "border-[#D6D6CE] hover:border-black/60"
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

            {/* Size Selector + Size Chart / Calculate My Size */}
            <div className="mt-7">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <p className="text-[11.5px] font-medium uppercase tracking-[0.18em] text-black">
                  SIZE:{" "}
                  <span className="font-light text-[#595955]">
                    {selectedSize || "—"}
                  </span>
                </p>

                {!isOneSize && (
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => setIsSizeChartOpen(true)}
                      className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.12em] text-black underline underline-offset-4 hover:opacity-65 cursor-pointer"
                    >
                      <Ruler className="w-3.5 h-3.5" strokeWidth={1.3} />
                      <span>Size Chart</span>
                    </button>
                    {!isShoe && (
                      <button
                        type="button"
                        onClick={() => setIsSizeCalcOpen(true)}
                        className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.12em] text-[#595955] hover:text-black underline underline-offset-4 cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" strokeWidth={1.3} />
                        <span>Calculate My Size</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {colorVariants.map((v) => {
                  const unavailable = v.stockQty <= 0;
                  const isSelected = v.size === selectedSize && !unavailable;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      disabled={unavailable}
                      aria-label={
                        unavailable
                          ? `Size ${v.size} (sold out)`
                          : `Select size ${v.size}`
                      }
                      onClick={() => {
                        setSelectedSize(v.size);
                        setQuantity(1);
                        setActionError(null);
                      }}
                      className={`min-w-[48px] h-[42px] px-3.5 text-[12px] uppercase tracking-[0.1em] border transition-colors ${
                        unavailable
                          ? "size-unavailable"
                          : isSelected
                          ? "bg-[#111111] text-white border-[#111111] cursor-pointer"
                          : "bg-white text-black border-[#E8E8E1] hover:border-black cursor-pointer"
                      }`}
                    >
                      {v.size}
                    </button>
                  );
                })}
              </div>

              {activeVariant && activeVariant.stockQty > 0 && activeVariant.stockQty <= 4 && (
                <p className="text-[11.5px] font-light text-[#595955] mt-2">
                  Only {activeVariant.stockQty} left in stock.
                </p>
              )}
            </div>

            {/* Quantity Stepper */}
            {!product.isSoldOut && (
              <div className="mt-7">
                <p className="text-[11.5px] font-medium uppercase tracking-[0.18em] text-black mb-2.5">
                  QUANTITY
                </p>
                <div className="inline-flex items-center border border-[#E8E8E1] h-[42px]">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-11 h-full flex items-center justify-center text-black hover:bg-[#F6F6F4] transition-colors cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" strokeWidth={1.35} />
                  </button>
                  <span
                    aria-live="polite"
                    className="w-12 text-center text-[13.5px] font-normal text-black"
                  >
                    {quantity}
                  </span>
                  <button
                    type="button"
                    disabled={quantity >= maxQty}
                    onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                    aria-label="Increase quantity"
                    className="w-11 h-full flex items-center justify-center text-black hover:bg-[#F6F6F4] disabled:opacity-30 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" strokeWidth={1.35} />
                  </button>
                </div>
              </div>
            )}

            {actionError && (
              <p className="text-[12.5px] text-red-700 mt-4">{actionError}</p>
            )}

            {/* Dual CTAs: Outline ADD TO CART + Heart, Solid Black BUY IT NOW */}
            <div className="mt-7 space-y-3">
              <div className="flex items-stretch gap-2.5">
                <button
                  type="button"
                  disabled={
                    product.isSoldOut ||
                    !activeVariant ||
                    activeVariant.stockQty <= 0 ||
                    isCartLoading
                  }
                  onClick={() => void handleAddToCart()}
                  className="btn-outline flex-1 h-[48px]"
                >
                  {product.isSoldOut
                    ? "SOLD OUT"
                    : isCartLoading
                    ? "ADDING..."
                    : "ADD TO CART"}
                </button>
                <button
                  type="button"
                  onClick={() => void toggleWishlist(product.id)}
                  aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
                  className="w-[48px] h-[48px] border border-[#111111] flex items-center justify-center hover:bg-[#F6F6F4] transition-colors cursor-pointer shrink-0"
                >
                  <Heart
                    className="w-[18px] h-[18px] text-black"
                    strokeWidth={1.3}
                    fill={saved ? "#000000" : "none"}
                  />
                </button>
              </div>

              {!product.isSoldOut && (
                <button
                  type="button"
                  disabled={
                    !activeVariant || activeVariant.stockQty <= 0 || isCartLoading
                  }
                  onClick={() => void handleBuyNow()}
                  className="btn-solid w-full h-[48px]"
                >
                  BUY IT NOW
                </button>
              )}
            </div>

            <p className="text-[11.5px] font-light tracking-[0.06em] text-[#595955] mt-4">
              Complimentary shipping on orders above{" "}
              {formatMoney(regionCfg.freeShippingUsdCents)}. 14-day easy returns.
            </p>

            {/* Expandable Accordions: DESCRIPTION, CARE INSTRUCTIONS, SHIPPING */}
            <div className="mt-9 border-t border-[#E8E8E1] divide-y divide-[#E8E8E1]">
              {/* Description */}
              <div>
                <button
                  type="button"
                  onClick={() =>
                    setOpenAccordion(
                      openAccordion === "description" ? null : "description"
                    )
                  }
                  aria-expanded={openAccordion === "description"}
                  className="w-full py-4 flex items-center justify-between text-[12px] font-medium uppercase tracking-[0.18em] text-black cursor-pointer"
                >
                  <span>DESCRIPTION</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${
                      openAccordion === "description" ? "rotate-180" : ""
                    }`}
                    strokeWidth={1.3}
                  />
                </button>
                {openAccordion === "description" && (
                  <div className="pb-5 text-[13.5px] font-light text-[#333330] leading-relaxed space-y-2.5">
                    <p>{product.description}</p>
                    {product.fabricDetails && (
                      <p>
                        <span className="font-medium text-black">
                          Composition:{" "}
                        </span>
                        {product.fabricDetails}
                      </p>
                    )}
                    {product.fitNote && (
                      <p>
                        <span className="font-medium text-black">Fit: </span>
                        {product.fitNote}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Care Instructions */}
              <div>
                <button
                  type="button"
                  onClick={() =>
                    setOpenAccordion(openAccordion === "care" ? null : "care")
                  }
                  aria-expanded={openAccordion === "care"}
                  className="w-full py-4 flex items-center justify-between text-[12px] font-medium uppercase tracking-[0.18em] text-black cursor-pointer"
                >
                  <span>CARE INSTRUCTIONS</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${
                      openAccordion === "care" ? "rotate-180" : ""
                    }`}
                    strokeWidth={1.3}
                  />
                </button>
                {openAccordion === "care" && (
                  <div className="pb-5 text-[13.5px] font-light text-[#333330] leading-relaxed">
                    <p>{product.careInstructions}</p>
                  </div>
                )}
              </div>

              {/* Shipping & Returns */}
              <div>
                <button
                  type="button"
                  onClick={() =>
                    setOpenAccordion(
                      openAccordion === "shipping" ? null : "shipping"
                    )
                  }
                  aria-expanded={openAccordion === "shipping"}
                  className="w-full py-4 flex items-center justify-between text-[12px] font-medium uppercase tracking-[0.18em] text-black cursor-pointer"
                >
                  <span>SHIPPING &amp; RETURNS</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${
                      openAccordion === "shipping" ? "rotate-180" : ""
                    }`}
                    strokeWidth={1.3}
                  />
                </button>
                {openAccordion === "shipping" && (
                  <div className="pb-5 text-[13.5px] font-light text-[#333330] leading-relaxed space-y-2">
                    <p>
                      Orders dispatch within 1–2 business days. Free standard
                      express shipping on orders above{" "}
                      {formatMoney(regionCfg.freeShippingUsdCents)}.
                    </p>
                    <p>
                      Unworn items with original tags may be returned or
                      exchanged within 14 days of delivery.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Related Products Rail */}
        {related.length > 0 && (
          <section className="mt-20 md:mt-28 pt-12 border-t border-[#E8E8E1]">
            <h2 className="font-editorial text-[22px] sm:text-[25px] uppercase tracking-[0.12em] text-black mb-8 text-center">
              You May Also Like
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-3.5 sm:gap-x-6 gap-y-9">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Fullscreen Image Lightbox */}
      {isLightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Zoomed product view"
          className="fixed inset-0 z-[85] bg-white/98 flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setIsLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setIsLightboxOpen(false)}
            aria-label="Close zoom view"
            className="absolute top-6 right-6 w-10 h-10 border border-[#E8E8E1] bg-white flex items-center justify-center text-black hover:border-black cursor-pointer"
          >
            <X className="w-5 h-5" strokeWidth={1.3} />
          </button>
          <img
            src={activeImageUrl}
            alt={product.title}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] max-w-[90vw] object-contain"
          />
        </div>
      )}

      {/* Size Chart Modal */}
      {isSizeChartOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Size Chart"
          className="fixed inset-0 z-[85] flex items-center justify-center p-4 bg-black/50 animate-fade-in"
        >
          <div className="relative w-full max-w-[600px] bg-white border border-[#E8E8E1] p-7 md:p-9">
            <button
              type="button"
              onClick={() => setIsSizeChartOpen(false)}
              aria-label="Close size chart"
              className="absolute top-4 right-4 p-1.5 text-black hover:opacity-60 cursor-pointer"
            >
              <X className="w-5 h-5" strokeWidth={1.3} />
            </button>

            <h3 className="font-editorial text-[22px] uppercase tracking-[0.08em] text-black mb-1">
              Size Guide
            </h3>
            <p className="text-[12.5px] font-light text-[#595955] mb-5">
              {isShoe
                ? "European footwear conversion chart."
                : "Standard LAMA body & garment measurements."}
            </p>

            {!isShoe && (
              <div className="inline-flex border border-[#E8E8E1] mb-5">
                <button
                  type="button"
                  onClick={() => setChartUnit("in")}
                  className={`px-4 py-1.5 text-[11px] uppercase tracking-[0.14em] cursor-pointer ${
                    chartUnit === "in"
                      ? "bg-[#111111] text-white"
                      : "bg-white text-black"
                  }`}
                >
                  Inches
                </button>
                <button
                  type="button"
                  onClick={() => setChartUnit("cm")}
                  className={`px-4 py-1.5 text-[11px] uppercase tracking-[0.14em] cursor-pointer ${
                    chartUnit === "cm"
                      ? "bg-[#111111] text-white"
                      : "bg-white text-black"
                  }`}
                >
                  CM
                </button>
              </div>
            )}

            <div className="overflow-x-auto">
              {isShoe ? (
                <table className="w-full text-left border-collapse text-[12.5px]">
                  <thead>
                    <tr className="border-b border-black uppercase tracking-[0.12em] text-[11px]">
                      <th className="py-2.5 pr-4 font-medium">EU</th>
                      <th className="py-2.5 px-4 font-medium">UK</th>
                      <th className="py-2.5 px-4 font-medium">US (W / M)</th>
                      <th className="py-2.5 pl-4 font-medium">Foot Length (cm)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8E8E1] font-light">
                    {[
                      ["36", "3", "6 / 4.5", "23.0"],
                      ["37", "4", "7 / 5.5", "23.7"],
                      ["38", "5", "8 / 6.5", "24.3"],
                      ["39", "6", "9 / 7.5", "25.0"],
                      ["40", "6.5", "9.5 / 8", "25.7"],
                      ["41", "7.5", "10.5 / 8.5", "26.3"],
                      ["42", "8", "— / 9", "27.0"],
                      ["43", "9", "— / 10", "27.7"],
                      ["44", "10", "— / 11", "28.3"],
                    ].map((r) => (
                      <tr key={r[0]}>
                        <td className="py-2.5 pr-4 font-medium">{r[0]}</td>
                        <td className="py-2.5 px-4">{r[1]}</td>
                        <td className="py-2.5 px-4">{r[2]}</td>
                        <td className="py-2.5 pl-4">{r[3]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <table className="w-full text-left border-collapse text-[12.5px]">
                  <thead>
                    <tr className="border-b border-black uppercase tracking-[0.12em] text-[11px]">
                      <th className="py-2.5 pr-4 font-medium">Size</th>
                      <th className="py-2.5 px-4 font-medium">Chest / Bust</th>
                      <th className="py-2.5 px-4 font-medium">Waist</th>
                      <th className="py-2.5 pl-4 font-medium">Hip</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8E8E1] font-light">
                    {(chartUnit === "in"
                      ? [
                          ["XS", '32"', '25"', '35"'],
                          ["S", '34"', '27"', '37"'],
                          ["M", '36"', '29"', '39"'],
                          ["L", '38.5"', '31.5"', '41.5"'],
                          ["XL", '41"', '34"', '44"'],
                        ]
                      : [
                          ["XS", "81 cm", "63.5 cm", "89 cm"],
                          ["S", "86 cm", "68.5 cm", "94 cm"],
                          ["M", "91.5 cm", "73.5 cm", "99 cm"],
                          ["L", "98 cm", "80 cm", "105.5 cm"],
                          ["XL", "104 cm", "86.5 cm", "112 cm"],
                        ]
                    ).map((row) => (
                      <tr key={row[0]}>
                        <td className="py-2.5 pr-4 font-medium">{row[0]}</td>
                        <td className="py-2.5 px-4">{row[1]}</td>
                        <td className="py-2.5 px-4">{row[2]}</td>
                        <td className="py-2.5 pl-4">{row[3]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Calculate My Size Modal */}
      {isSizeCalcOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Calculate My Size"
          className="fixed inset-0 z-[85] flex items-center justify-center p-4 bg-black/50 animate-fade-in"
        >
          <div className="relative w-full max-w-[440px] bg-white border border-[#E8E8E1] p-7 md:p-9">
            <button
              type="button"
              onClick={() => setIsSizeCalcOpen(false)}
              aria-label="Close size calculator"
              className="absolute top-4 right-4 p-1.5 text-black hover:opacity-60 cursor-pointer"
            >
              <X className="w-5 h-5" strokeWidth={1.3} />
            </button>

            <h3 className="font-editorial text-[22px] uppercase tracking-[0.08em] text-black mb-1">
              Calculate My Size
            </h3>
            <p className="text-[12.5px] font-light text-[#595955] mb-6">
              Enter your measurements to find your recommended fit for{" "}
              {product.title}.
            </p>

            <form onSubmit={computeRecommendedSize} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10.5px] uppercase tracking-[0.14em] text-black mb-1.5">
                    Height (cm)
                  </label>
                  <input
                    type="number"
                    min={135}
                    max={215}
                    value={calcHeight}
                    onChange={(e) => setCalcHeight(e.target.value)}
                    className="w-full border border-[#E8E8E1] focus:border-black px-3 py-2.5 text-[13px] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] uppercase tracking-[0.14em] text-black mb-1.5">
                    Weight (kg)
                  </label>
                  <input
                    type="number"
                    min={38}
                    max={150}
                    value={calcWeight}
                    onChange={(e) => setCalcWeight(e.target.value)}
                    className="w-full border border-[#E8E8E1] focus:border-black px-3 py-2.5 text-[13px] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <p className="text-[10.5px] uppercase tracking-[0.14em] text-black mb-1.5">
                  Fit Preference
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {(["fitted", "regular", "relaxed"] as const).map((pref) => (
                    <button
                      key={pref}
                      type="button"
                      onClick={() => setCalcFit(pref)}
                      className={`py-2 text-[11px] uppercase tracking-[0.12em] border cursor-pointer ${
                        calcFit === pref
                          ? "bg-[#111111] text-white border-[#111111]"
                          : "border-[#E8E8E1] text-black hover:border-black"
                      }`}
                    >
                      {pref}
                    </button>
                  ))}
                </div>
              </div>

              <button type="submit" className="btn-solid w-full">
                Find My Size
              </button>
            </form>

            {recommendedSize && (
              <div className="mt-6 pt-5 border-t border-[#E8E8E1] text-center">
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#595955]">
                  Recommended Size
                </p>
                <p className="font-editorial text-[32px] text-black my-1">
                  {recommendedSize}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    const avail = colorVariants.find(
                      (v) => v.size === recommendedSize && v.stockQty > 0
                    );
                    if (avail) setSelectedSize(recommendedSize);
                    setIsSizeCalcOpen(false);
                  }}
                  className="mt-2 text-[11px] uppercase tracking-[0.16em] text-black underline underline-offset-4 cursor-pointer"
                >
                  Select Size {recommendedSize}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
