import React from "react";
import Link from "next/link";
import { searchCatalog } from "@/lib/catalog";
import { ProductCard } from "@/components/ProductCard";

export const dynamic = "force-dynamic";

type Props = {
  searchParams: Promise<{ q?: string }>;
};

export default async function SearchPage({ searchParams }: Props) {
  const sp = await searchParams;
  const query = (sp.q ?? "").trim();
  const { products, collections } = await searchCatalog(query, 32);

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-12 md:py-16">
      <div className="max-w-[680px] mx-auto text-center mb-12">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#595955] mb-2">
          Search Catalog
        </p>
        <h1 className="font-editorial text-[28px] md:text-[34px] uppercase tracking-[0.08em] text-black mb-6">
          {query ? `Results for “${query}”` : "Search LAMA"}
        </h1>

        <form action="/search" method="GET" className="flex items-stretch">
          <input
            type="search"
            name="q"
            defaultValue={query}
            placeholder="Search apparel, shoes, bags, or SKU..."
            className="flex-1 border border-[#111111] px-4 py-3 text-[13.5px] focus:outline-none"
          />
          <button type="submit" className="btn-solid px-7">
            Search
          </button>
        </form>

        {collections.length > 0 && (
          <div className="flex flex-wrap justify-center gap-4 mt-5">
            {collections.map((c) => (
              <Link
                key={c.handle}
                href={`/collections/${c.handle}`}
                className="text-[11px] uppercase tracking-[0.16em] text-[#595955] hover:text-black underline underline-offset-4"
              >
                {c.title}
              </Link>
            ))}
          </div>
        )}
      </div>

      {products.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-[15px] font-light text-[#595955] mb-6">
            No products matched &ldquo;{query}&rdquo;. Explore our curated
            seasonal collections instead.
          </p>
          <Link href="/collections/all" className="btn-outline">
            View All Products
          </Link>
        </div>
      ) : (
        <>
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#595955] mb-6 border-b border-[#E8E8E1] pb-3">
            {query
              ? `${products.length} ${products.length === 1 ? "result" : "results"} found`
              : "Featured Pieces"}
          </p>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 sm:gap-x-6 gap-y-10">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
