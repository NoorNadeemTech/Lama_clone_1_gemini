import { NextResponse } from "next/server";
import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { products, wishlistItems } from "@/db/schema";
import { getActiveIdentity, getOrCreateActiveIdentity } from "@/lib/session";
import { getWishlistForIdentity } from "@/lib/catalog";

export const dynamic = "force-dynamic";

const toggleSchema = z.object({
  productId: z.number().int().positive(),
});

export async function GET() {
  try {
    const { sessionKey, userId } = await getActiveIdentity();
    const data = await getWishlistForIdentity(sessionKey, userId);
    return NextResponse.json(data);
  } catch (err) {
    console.error("GET /api/wishlist error:", err);
    return NextResponse.json({ error: "Failed to fetch wishlist." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = toggleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid product ID." }, { status: 400 });
    }

    const { productId } = parsed.data;
    const [prod] = await db
      .select({ id: products.id })
      .from(products)
      .where(eq(products.id, productId))
      .limit(1);

    if (!prod) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    const { sessionKey, userId } = await getOrCreateActiveIdentity();
    const ownerCond = userId
      ? eq(wishlistItems.userId, userId)
      : eq(wishlistItems.sessionId, sessionKey);

    const [existing] = await db
      .select({ id: wishlistItems.id })
      .from(wishlistItems)
      .where(and(ownerCond, eq(wishlistItems.productId, productId)))
      .limit(1);

    let saved = false;
    if (existing) {
      await db.delete(wishlistItems).where(eq(wishlistItems.id, existing.id));
      saved = false;
    } else {
      await db.insert(wishlistItems).values({
        sessionId: sessionKey,
        userId,
        productId,
      });
      saved = true;
    }

    const data = await getWishlistForIdentity(sessionKey, userId);
    return NextResponse.json({ ...data, saved });
  } catch (err) {
    console.error("POST /api/wishlist error:", err);
    return NextResponse.json(
      { error: "Failed to update wishlist." },
      { status: 500 }
    );
  }
}
