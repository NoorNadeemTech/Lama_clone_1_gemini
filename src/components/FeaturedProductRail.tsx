"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ProductCardDTO } from "@/lib/types";
import { ProductCard } from "./ProductCard";

interface FeaturedProductRailProps {
  title: string;
  viewAllHref: string;
  products: ProductCardDTO[];
}

export function FeaturedProductRail({
  title,
  viewAllHref,
  products,
}: FeaturedProductRailProps) {
  const pageSize = 4;
  const totalPages = Math.max(1, Math.ceil(products.length / pageSize));
  const [page, setPage] = useState(0);

  if (products.length === 0) return null;

  const visible =
    products.length > pageSize
      ? products.slice(page * pageSize, page * pageSize + pageSize)
      : products;

  return (
    <section
      aria-label={title}
      className="w-full bg-white py-12 sm:py-16 md:py-20"
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Section header */}
        <div className="flex items-end justify-between gap-4 mb-7 md:mb-9">
          <h2 className="font-editorial text-[22px] sm:text-[26px] uppercase tracking-[0.12em] text-black leading-none">
            {title}
          </h2>

          <div className="flex items-center gap-4">
            {totalPages > 1 && (
              <div className="hidden sm:flex items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    setPage((p) => (p - 1 + totalPages) % totalPages)
                  }
                  aria-label={`Previous ${title} items`}
                  className="w-8 h-8 border border-[#E8E8E1] hover:border-black flex items-center justify-center text-black transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" strokeWidth={1.3} />
                </button>
                <button
                  type="button"
                  onClick={() => setPage((p) => (p + 1) % totalPages)}
                  aria-label={`Next ${title} items`}
                  className="w-8 h-8 border border-[#E8E8E1] hover:border-black flex items-center justify-center text-black transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" strokeWidth={1.3} />
                </button>
              </div>
            )}

            <Link
              href={viewAllHref}
              className="text-[11px] sm:text-[11.5px] font-medium uppercase tracking-[0.18em] text-black border-b border-black pb-0.5 hover:opacity-60 transition-opacity whitespace-nowrap"
            >
              VIEW ALL
            </Link>
          </div>
        </div>

        {/* 4-column desktop -> 2-column mobile grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-3.5 sm:gap-x-6 gap-y-9">
          {visible.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
