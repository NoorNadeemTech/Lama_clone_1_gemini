import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCollectionWithProducts } from "@/lib/catalog";
import { CollectionView } from "@/components/CollectionView";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ handle: string }>;
  searchParams: Promise<{
    sort?: string;
    size?: string;
    color?: string;
    availability?: string;
    tag?: string;
    q?: string;
    minPrice?: string;
    maxPrice?: string;
    page?: string;
  }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params;
  const data = await getCollectionWithProducts(handle, { limit: 1 });
  if (!data) return { title: "Collection Not Found — LAMA" };
  return {
    title: `${data.collection.title} — LAMA`,
    description:
      data.collection.description ??
      `Shop ${data.collection.title} at LAMA Global.`,
  };
}

export default async function CollectionPage({ params, searchParams }: Props) {
  const { handle } = await params;
  const sp = await searchParams;

  const data = await getCollectionWithProducts(handle, {
    sort: sp.sort ?? "featured",
    size: sp.size,
    color: sp.color,
    availability: sp.availability,
    tag: sp.tag,
    q: sp.q,
    minPrice: sp.minPrice ? Number(sp.minPrice) : undefined,
    maxPrice: sp.maxPrice ? Number(sp.maxPrice) : undefined,
    page: sp.page ? Number(sp.page) : 1,
    limit: 12,
  });

  if (!data) {
    notFound();
  }

  return (
    <CollectionView
      initialData={data}
      initialParams={{
        sort: sp.sort ?? "featured",
        size: sp.size ?? "",
        color: sp.color ?? "",
        availability: sp.availability ?? "all",
        q: sp.q ?? "",
        minPrice: sp.minPrice ?? "",
        maxPrice: sp.maxPrice ?? "",
      }}
    />
  );
}
