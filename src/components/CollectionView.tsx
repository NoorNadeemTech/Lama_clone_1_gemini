"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, SlidersHorizontal, X } from "lucide-react";
import type { CollectionQueryResult } from "@/lib/catalog";
import type { ProductCardDTO } from "@/lib/types";
import { ProductCard } from "./ProductCard";

interface CollectionViewProps {
  initialData: CollectionQueryResult;
  initialParams: {
    sort: string;
    size: string;
    color: string;
    availability: string;
    q: string;
    minPrice: string;
    maxPrice: string;
  };
}

const SORT_OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Date, new to old" },
  { value: "price-asc", label: "Price, low to high" },
  { value: "price-desc", label: "Price, high to low" },
  { value: "title-asc", label: "Alphabetically, A–Z" },
];

export function CollectionView({
  initialData,
  initialParams,
}: CollectionViewProps) {
  const pathname = usePathname();
  const router = useRouter();

  const [data, setData] = useState<CollectionQueryResult>(initialData);
  const [items, setItems] = useState<ProductCardDTO[]>(initialData.products);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const [sort, setSort] = useState(initialParams.sort || "featured");
  const [selectedSizes, setSelectedSizes] = useState<string[]>(() =>
    initialParams.size ? initialParams.size.split(",").filter(Boolean) : []
  );
  const [selectedColors, setSelectedColors] = useState<string[]>(() =>
    initialParams.color ? initialParams.color.split(",").filter(Boolean) : []
  );
  const [availability, setAvailability] = useState(
    initialParams.availability || "all"
  );
  const [searchQuery, setSearchQuery] = useState(initialParams.q || "");
  const [minPrice, setMinPrice] = useState(initialParams.minPrice || "");
  const [maxPrice, setMaxPrice] = useState(initialParams.maxPrice || "");

  // Sync when navigating between collections
  useEffect(() => {
    setData(initialData);
    setItems(initialData.products);
    setSort(initialParams.sort || "featured");
    setSelectedSizes(
      initialParams.size ? initialParams.size.split(",").filter(Boolean) : []
    );
    setSelectedColors(
      initialParams.color ? initialParams.color.split(",").filter(Boolean) : []
    );
    setAvailability(initialParams.availability || "all");
    setSearchQuery(initialParams.q || "");
    setMinPrice(initialParams.minPrice || "");
    setMaxPrice(initialParams.maxPrice || "");
  }, [initialData, initialParams]);

  const fetchFiltered = useCallback(
    async (
      next: {
        sort?: string;
        sizes?: string[];
        colors?: string[];
        availability?: string;
        q?: string;
        minPrice?: string;
        maxPrice?: string;
        page?: number;
      },
      append = false
    ) => {
      const s = next.sort ?? sort;
      const sz = next.sizes ?? selectedSizes;
      const cl = next.colors ?? selectedColors;
      const av = next.availability ?? availability;
      const qVal = next.q ?? searchQuery;
      const mn = next.minPrice ?? minPrice;
      const mx = next.maxPrice ?? maxPrice;
      const pg = next.page ?? 1;

      const sp = new URLSearchParams();
      if (s && s !== "featured") sp.set("sort", s);
      if (sz.length > 0) sp.set("size", sz.join(","));
      if (cl.length > 0) sp.set("color", cl.join(","));
      if (av && av !== "all") sp.set("availability", av);
      if (qVal.trim()) sp.set("q", qVal.trim());
      if (mn.trim()) sp.set("minPrice", mn.trim());
      if (mx.trim()) sp.set("maxPrice", mx.trim());
      if (pg > 1) sp.set("page", String(pg));

      if (!append) {
        const urlQs = sp.toString();
        router.replace(urlQs ? `${pathname}?${urlQs}` : pathname, {
          scroll: false,
        });
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      try {
        sp.set("limit", "12");
        const res = await fetch(
          `/api/collections/${data.collection.handle}?${sp.toString()}`,
          { cache: "no-store" }
        );
        if (res.ok) {
          const json = (await res.json()) as CollectionQueryResult;
          setData(json);
          setItems((prev) =>
            append ? [...prev, ...json.products] : json.products
          );
        }
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [
      sort,
      selectedSizes,
      selectedColors,
      availability,
      searchQuery,
      minPrice,
      maxPrice,
      pathname,
      router,
      data.collection.handle,
    ]
  );

  const toggleSize = (sz: string) => {
    setSelectedSizes((prev) =>
      prev.includes(sz) ? prev.filter((x) => x !== sz) : [...prev, sz]
    );
  };

  const toggleColor = (colorName: string) => {
    setSelectedColors((prev) =>
      prev.includes(colorName)
        ? prev.filter((x) => x !== colorName)
        : [...prev, colorName]
    );
  };

  const clearAllFilters = () => {
    setSelectedSizes([]);
    setSelectedColors([]);
    setAvailability("all");
    setSearchQuery("");
    setMinPrice("");
    setMaxPrice("");
    void fetchFiltered({
      sizes: [],
      colors: [],
      availability: "all",
      q: "",
      minPrice: "",
      maxPrice: "",
      page: 1,
    });
  };

  const activeFilterCount =
    selectedSizes.length +
    selectedColors.length +
    (availability !== "all" ? 1 : 0) +
    (minPrice || maxPrice ? 1 : 0) +
    (searchQuery.trim() ? 1 : 0);

  return (
    <div className="w-full bg-white">
      {/* Collection Header */}
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 pt-8 pb-6 md:pt-12 md:pb-8">
        <nav
          aria-label="Breadcrumb"
          className="text-[11px] uppercase tracking-[0.16em] text-[#595955] mb-5 flex items-center gap-2"
        >
          <Link href="/" className="hover:text-black transition-colors">
            Home
          </Link>
          <span>/</span>
          <span className="text-black">{data.collection.title}</span>
        </nav>

        <div className="text-center max-w-[700px] mx-auto">
          {data.collection.subtitle && (
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#595955] mb-2">
              {data.collection.subtitle}
            </p>
          )}
          <h1 className="font-editorial text-[30px] sm:text-[38px] uppercase tracking-[0.09em] text-black leading-tight">
            {data.collection.title}
          </h1>
          {data.collection.description && (
            <p className="text-[14px] font-light text-[#595955] mt-3 leading-relaxed">
              {data.collection.description}
            </p>
          )}
        </div>

        {/* Optional secondary category pills / links */}
        {data.collection.subPills.length > 0 && (
          <div className="mt-8 flex items-center justify-start md:justify-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {data.collection.subPills.map((pill) => {
              const isCurrent = pathname === pill.href;
              return (
                <Link
                  key={pill.label}
                  href={pill.href}
                  className={`shrink-0 px-4 py-2 text-[11px] uppercase tracking-[0.16em] border transition-colors ${
                    isCurrent
                      ? "border-[#111111] bg-[#111111] text-white"
                      : "border-[#E8E8E1] bg-white text-black hover:border-black"
                  }`}
                >
                  {pill.label}
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Toolbar: Filter (left) | Count | Sort (right) */}
      <div className="border-t border-b border-[#E8E8E1] bg-white">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 h-[52px] flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setIsFilterOpen(true)}
            className="inline-flex items-center gap-2.5 text-[11.5px] font-medium uppercase tracking-[0.18em] text-black hover:opacity-65 transition-opacity cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" strokeWidth={1.4} />
            <span>Filter</span>
            {activeFilterCount > 0 && (
              <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 bg-black text-white text-[10px]">
                {activeFilterCount}
              </span>
            )}
          </button>

          <p className="hidden sm:block text-[11px] uppercase tracking-[0.18em] text-[#595955]">
            {data.total} {data.total === 1 ? "Product" : "Products"}
          </p>

          <div className="relative flex items-center">
            <label htmlFor="collection-sort" className="sr-only">
              Sort products
            </label>
            <select
              id="collection-sort"
              value={sort}
              onChange={(e) => {
                const nextSort = e.target.value;
                setSort(nextSort);
                void fetchFiltered({ sort: nextSort, page: 1 });
              }}
              className="appearance-none bg-transparent pr-6 py-1 text-[11.5px] font-normal uppercase tracking-[0.16em] text-black focus:outline-none cursor-pointer"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  Sort: {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown
              className="w-3.5 h-3.5 text-black pointer-events-none absolute right-0"
              strokeWidth={1.4}
            />
          </div>
        </div>
      </div>

      {/* Active filter chips */}
      {activeFilterCount > 0 && (
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 pt-5 flex flex-wrap items-center gap-2">
          {searchQuery.trim() && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                void fetchFiltered({ q: "", page: 1 });
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1 border border-[#E8E8E1] text-[11px] uppercase tracking-[0.12em] hover:border-black cursor-pointer"
            >
              <span>&ldquo;{searchQuery}&rdquo;</span>
              <X className="w-3 h-3" />
            </button>
          )}
          {selectedSizes.map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => {
                const next = selectedSizes.filter((x) => x !== sz);
                setSelectedSizes(next);
                void fetchFiltered({ sizes: next, page: 1 });
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1 border border-[#E8E8E1] text-[11px] uppercase tracking-[0.12em] hover:border-black cursor-pointer"
            >
              <span>Size: {sz}</span>
              <X className="w-3 h-3" />
            </button>
          ))}
          {selectedColors.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => {
                const next = selectedColors.filter((x) => x !== c);
                setSelectedColors(next);
                void fetchFiltered({ colors: next, page: 1 });
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1 border border-[#E8E8E1] text-[11px] uppercase tracking-[0.12em] hover:border-black cursor-pointer"
            >
              <span>{c}</span>
              <X className="w-3 h-3" />
            </button>
          ))}
          {availability !== "all" && (
            <button
              type="button"
              onClick={() => {
                setAvailability("all");
                void fetchFiltered({ availability: "all", page: 1 });
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1 border border-[#E8E8E1] text-[11px] uppercase tracking-[0.12em] hover:border-black cursor-pointer"
            >
              <span>{availability === "in-stock" ? "In Stock" : "Sold Out"}</span>
              <X className="w-3 h-3" />
            </button>
          )}
          {(minPrice || maxPrice) && (
            <button
              type="button"
              onClick={() => {
                setMinPrice("");
                setMaxPrice("");
                void fetchFiltered({ minPrice: "", maxPrice: "", page: 1 });
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1 border border-[#E8E8E1] text-[11px] uppercase tracking-[0.12em] hover:border-black cursor-pointer"
            >
              <span>
                ${minPrice || "0"} – ${maxPrice || "∞"}
              </span>
              <X className="w-3 h-3" />
            </button>
          )}
          <button
            type="button"
            onClick={clearAllFilters}
            className="text-[11px] uppercase tracking-[0.15em] text-[#595955] hover:text-black underline underline-offset-4 ml-2 cursor-pointer"
          >
            Clear All
          </button>
        </div>
      )}

      {/* Product Grid: 4 cols desktop -> 3 tablet -> 2 mobile */}
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-9 md:py-12">
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 sm:gap-x-6 gap-y-10">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-[2/3] bg-[#F6F6F4] w-full" />
                <div className="h-3.5 bg-[#F0F0EC] w-3/4 mt-3" />
                <div className="h-3 bg-[#F0F0EC] w-1/4 mt-2" />
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="py-20 text-center">
            <h2 className="font-editorial text-[22px] uppercase tracking-[0.08em] text-black mb-2">
              No Pieces Match Your Filters
            </h2>
            <p className="text-[14px] font-light text-[#595955] mb-6">
              Try clearing one or more filters to view all items in{" "}
              {data.collection.title}.
            </p>
            <button
              type="button"
              onClick={clearAllFilters}
              className="btn-outline"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3.5 sm:gap-x-6 gap-y-10">
              {items.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {data.page < data.totalPages && (
              <div className="mt-14 text-center">
                <p className="text-[11.5px] uppercase tracking-[0.16em] text-[#595955] mb-4">
                  Showing {items.length} of {data.total} products
                </p>
                <button
                  type="button"
                  disabled={loadingMore}
                  onClick={() =>
                    void fetchFiltered({ page: data.page + 1 }, true)
                  }
                  className="btn-outline min-w-[220px]"
                >
                  {loadingMore ? "Loading..." : "Load More"}
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Filter Slide-Over Drawer (left) */}
      {isFilterOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Filter collection"
          className="fixed inset-0 z-[75] flex"
        >
          <div
            className="fixed inset-0 bg-black/45 animate-fade-in"
            onClick={() => setIsFilterOpen(false)}
          />
          <aside className="relative z-10 w-full max-w-[380px] h-full bg-white border-r border-[#E8E8E1] flex flex-col animate-slide-left">
            <div className="flex items-center justify-between px-6 h-[64px] border-b border-[#E8E8E1]">
              <h2 className="font-editorial text-[17px] uppercase tracking-[0.14em] text-black">
                Filter
              </h2>
              <button
                type="button"
                onClick={() => setIsFilterOpen(false)}
                aria-label="Close filters"
                className="p-1 text-black hover:opacity-60 cursor-pointer"
              >
                <X className="w-5 h-5" strokeWidth={1.3} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-8">
              {/* Availability */}
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-black mb-3">
                  Availability
                </p>
                <div className="flex flex-col gap-2">
                  {[
                    { val: "all", label: "All Items" },
                    { val: "in-stock", label: "In Stock Only" },
                    { val: "sold-out", label: "Sold Out" },
                  ].map((opt) => (
                    <label
                      key={opt.val}
                      className="flex items-center gap-2.5 text-[13px] font-light text-black cursor-pointer"
                    >
                      <input
                        type="radio"
                        name="availability"
                        checked={availability === opt.val}
                        onChange={() => setAvailability(opt.val)}
                        className="accent-black"
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Size */}
              {data.availableFilters.sizes.length > 0 && (
                <div className="pt-6 border-t border-[#E8E8E1]">
                  <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-black mb-3">
                    Size
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {data.availableFilters.sizes.map((sz) => {
                      const active = selectedSizes.includes(sz);
                      return (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => toggleSize(sz)}
                          className={`min-w-[44px] h-[36px] px-2.5 text-[11.5px] uppercase tracking-[0.08em] border transition-colors cursor-pointer ${
                            active
                              ? "bg-[#111111] text-white border-[#111111]"
                              : "bg-white text-black border-[#E8E8E1] hover:border-black"
                          }`}
                        >
                          {sz}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Color */}
              {data.availableFilters.colors.length > 0 && (
                <div className="pt-6 border-t border-[#E8E8E1]">
                  <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-black mb-3">
                    Color
                  </p>
                  <div className="grid grid-cols-2 gap-2.5">
                    {data.availableFilters.colors.map((c) => {
                      const active = selectedColors.includes(c.name);
                      return (
                        <button
                          key={c.name}
                          type="button"
                          onClick={() => toggleColor(c.name)}
                          className={`flex items-center gap-2.5 px-3 py-2 border text-left text-[12px] transition-colors cursor-pointer ${
                            active
                              ? "border-black bg-[#FAFAF8] font-medium"
                              : "border-[#E8E8E1] hover:border-black/60 font-light"
                          }`}
                        >
                          <span
                            className="w-3.5 h-3.5 border border-black/15 shrink-0"
                            style={{ backgroundColor: c.hex }}
                          />
                          <span className="truncate">{c.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Price (USD) */}
              <div className="pt-6 border-t border-[#E8E8E1]">
                <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-black mb-3">
                  Price Range (USD)
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="filter-min-price"
                      className="block text-[10px] uppercase tracking-[0.14em] text-[#595955] mb-1"
                    >
                      From ($)
                    </label>
                    <input
                      id="filter-min-price"
                      type="number"
                      min={0}
                      value={minPrice}
                      onChange={(e) => setMinPrice(e.target.value)}
                      placeholder={String(data.availableFilters.minPriceUsd)}
                      className="w-full border border-[#E8E8E1] focus:border-black px-3 py-2 text-[13px] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="filter-max-price"
                      className="block text-[10px] uppercase tracking-[0.14em] text-[#595955] mb-1"
                    >
                      To ($)
                    </label>
                    <input
                      id="filter-max-price"
                      type="number"
                      min={0}
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                      placeholder={String(data.availableFilters.maxPriceUsd)}
                      className="w-full border border-[#E8E8E1] focus:border-black px-3 py-2 text-[13px] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-[#E8E8E1] grid grid-cols-2 gap-3 bg-white">
              <button
                type="button"
                onClick={() => {
                  clearAllFilters();
                  setIsFilterOpen(false);
                }}
                className="btn-outline"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => {
                  void fetchFiltered({ page: 1 });
                  setIsFilterOpen(false);
                }}
                className="btn-solid"
              >
                Apply
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
