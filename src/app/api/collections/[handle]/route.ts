import { NextRequest, NextResponse } from "next/server";
import { getCollectionWithProducts } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ handle: string }> }
) {
  try {
    const { handle } = await context.params;
    const sp = req.nextUrl.searchParams;

    const minPriceRaw = sp.get("minPrice");
    const maxPriceRaw = sp.get("maxPrice");
    const pageRaw = sp.get("page");
    const limitRaw = sp.get("limit");

    const result = await getCollectionWithProducts(handle, {
      sort: sp.get("sort") ?? "featured",
      size: sp.get("size") ?? undefined,
      color: sp.get("color") ?? undefined,
      availability: sp.get("availability") ?? undefined,
      tag: sp.get("tag") ?? undefined,
      q: sp.get("q") ?? undefined,
      minPrice: minPriceRaw ? Number(minPriceRaw) : undefined,
      maxPrice: maxPriceRaw ? Number(maxPriceRaw) : undefined,
      page: pageRaw ? Number(pageRaw) : 1,
      limit: limitRaw ? Number(limitRaw) : 12,
    });

    if (!result) {
      return NextResponse.json(
        { error: "Collection not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(result);
  } catch (err) {
    console.error("GET /api/collections/[handle] error:", err);
    return NextResponse.json(
      { error: "Failed to load collection." },
      { status: 500 }
    );
  }
}
