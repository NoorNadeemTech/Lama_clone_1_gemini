import { NextResponse } from "next/server";
import { getProductByHandle } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ handle: string }> }
) {
  try {
    const { handle } = await context.params;
    const data = await getProductByHandle(handle);
    if (!data) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }
    return NextResponse.json(data);
  } catch (err) {
    console.error("GET /api/products/[handle] error:", err);
    return NextResponse.json(
      { error: "Failed to load product." },
      { status: 500 }
    );
  }
}
