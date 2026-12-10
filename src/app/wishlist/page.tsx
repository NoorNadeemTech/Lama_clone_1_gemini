"use client";

import React from "react";
import Link from "next/link";
import { useStorefront } from "@/components/StorefrontProvider";
import { ProductCard } from "@/components/ProductCard";

export default function WishlistPage() {
  const { wishlistProducts } = useStorefront();

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-12 md:py-16">
      <div className="text-center mb-12">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#595955] mb-2">
          Saved Pieces
        </p>
        <h1 className="font-editorial text-[30px] md:text-[36px] uppercase tracking-[0.09em] text-black">
          Wishlist ({wishlistProducts.length})
        </h1>
      </div>

      {wishlistProducts.length === 0 ? (
        <div className="py-16 text-center max-w-[440px] mx-auto border border-[#E8E8E1] px-8">
          <p className="font-editorial text-[20px] uppercase tracking-[0.06em] text-black mb-2">
            Your Wishlist Is Empty
          </p>
          <p className="text-[13.5px] font-light text-[#595955] leading-relaxed mb-7">
            Save your favorite pieces by selecting the heart icon on any product
            card or detail page.
          </p>
          <Link href="/collections/new" className="btn-solid">
            Discover New Arrivals
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 sm:gap-x-6 gap-y-10">
          {wishlistProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
