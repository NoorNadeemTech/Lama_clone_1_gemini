"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Search, X } from "lucide-react";
import type { ProductCardDTO } from "@/lib/types";
import { useStorefront } from "./StorefrontProvider";

export function SearchOverlay() {
  const { isSearchOpen, closeSearch, formatMoney } = useStorefront();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState("");
  const [products, setProducts] = useState<ProductCardDTO[]>([]);
  const [collections, setCollections] = useState<
    { handle: string; title: string }[]
  >([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => inputRef.current?.focus(), 60);
    } else {
      setQuery("");
    }
  }, [isSearchOpen]);

  useEffect(() => {
    if (!isSearchOpen) return;
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(query.trim())}&limit=8`,
          { cache: "no-store" }
        );
        if (res.ok && active) {
          const data = await res.json();
          setProducts(data.products ?? []);
          setCollections(data.collections ?? []);
        }
      } finally {
        if (active) setLoading(false);
      }
    }, 180);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, isSearchOpen]);

  if (!isSearchOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    closeSearch();
    router.push(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search");
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search store"
      className="fixed inset-0 z-[75] flex flex-col"
    >
      <div
        className="fixed inset-0 bg-black/45 animate-fade-in"
        onClick={closeSearch}
      />

      <div className="relative z-10 w-full bg-white border-b border-[#E8E8E1] animate-slide-down max-h-[88vh] overflow-y-auto">
        <div className="max-w-[1320px] mx-auto px-6 md:px-10 py-8 md:py-10">
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-4 border-b border-black pb-3.5"
          >
            <Search
              className="w-5 h-5 text-black shrink-0"
              strokeWidth={1.3}
            />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search lounge pants, loafers, wool coat, bags..."
              className="w-full bg-transparent font-editorial text-[20px] md:text-[24px] text-black placeholder:text-[#999992] focus:outline-none"
            />
            <button
              type="button"
              onClick={closeSearch}
              aria-label="Close search"
              className="p-1 text-black hover:opacity-60 transition-opacity cursor-pointer"
            >
              <X className="w-5 h-5" strokeWidth={1.3} />
            </button>
          </form>

          {/* Suggested Collections */}
          {collections.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-5">
              <span className="text-[10.5px] uppercase tracking-[0.2em] text-[#595955]">
                {query.trim() ? "Collections:" : "Popular:"}
              </span>
              {collections.map((col) => (
                <Link
                  key={col.handle}
                  href={`/collections/${col.handle}`}
                  onClick={closeSearch}
                  className="text-[12px] uppercase tracking-[0.14em] text-black hover:underline underline-offset-4"
                >
                  {col.title}
                </Link>
              ))}
            </div>
          )}

          {/* Live Results */}
          <div className="mt-8">
            <div className="flex items-center justify-between mb-5">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#595955]">
                {loading
                  ? "Searching..."
                  : query.trim()
                  ? `Results (${products.length})`
                  : "Trending Now"}
              </p>
              {query.trim() && products.length > 0 && (
                <Link
                  href={`/search?q=${encodeURIComponent(query.trim())}`}
                  onClick={closeSearch}
                  className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] text-black hover:underline underline-offset-4"
                >
                  <span>View All Results</span>
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.4} />
                </Link>
              )}
            </div>

            {!loading && products.length === 0 ? (
              <p className="text-[14px] font-light text-[#595955] py-8">
                No pieces found matching &ldquo;{query.trim()}&rdquo;. Try
                searching for coats, loafers, cardigan, or bags.
              </p>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                {products.slice(0, 4).map((p) => (
                  <Link
                    key={p.id}
                    href={`/products/${p.handle}`}
                    onClick={closeSearch}
                    className="group block"
                  >
                    <div className="aspect-[2/3] w-full bg-[#F6F6F4] overflow-hidden mb-2.5">
                      <img
                        src={p.primaryImage}
                        alt={p.title}
                        className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </div>
                    <p className="text-[13px] text-black leading-snug line-clamp-1 group-hover:underline underline-offset-4">
                      {p.title}
                    </p>
                    <p className="text-[12.5px] font-light text-[#595955] mt-0.5">
                      {formatMoney(p.priceCents)}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
