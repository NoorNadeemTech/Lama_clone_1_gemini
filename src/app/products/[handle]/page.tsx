import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductByHandle } from "@/lib/catalog";
import { ProductDetailView } from "@/components/ProductDetailView";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ handle: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params;
  const data = await getProductByHandle(handle);
  if (!data) return { title: "Product Not Found — LAMA" };
  return {
    title: `${data.product.title} — LAMA`,
    description: data.product.description.slice(0, 155),
  };
}

export default async function ProductPage({ params }: Props) {
  const { handle } = await params;
  const data = await getProductByHandle(handle);
  if (!data) {
    notFound();
  }
  return <ProductDetailView product={data.product} related={data.related} />;
}
