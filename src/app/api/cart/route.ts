import { NextResponse } from "next/server";
import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { cartItems, productVariants } from "@/db/schema";
import { getActiveIdentity, getOrCreateActiveIdentity } from "@/lib/session";
import { getCartForIdentity } from "@/lib/catalog";

export const dynamic = "force-dynamic";

const addToCartSchema = z.object({
  variantId: z.number().int().positive(),
  quantity: z.number().int().min(1).max(10).default(1),
});

export async function GET() {
  try {
    const { sessionKey, userId } = await getActiveIdentity();
    const cart = await getCartForIdentity(sessionKey, userId);
    return NextResponse.json(cart);
  } catch (err) {
    console.error("GET /api/cart error:", err);
    return NextResponse.json({ error: "Failed to fetch cart." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = addToCartSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please select a valid size and quantity." },
        { status: 400 }
      );
    }

    const { variantId, quantity } = parsed.data;
    const [variant] = await db
      .select()
      .from(productVariants)
      .where(eq(productVariants.id, variantId))
      .limit(1);

    if (!variant) {
      return NextResponse.json(
        { error: "Selected variant was not found." },
        { status: 404 }
      );
    }

    if (variant.stockQty <= 0) {
      return NextResponse.json(
        { error: "This size is currently sold out." },
        { status: 409 }
      );
    }

    const { sessionKey, userId } = await getOrCreateActiveIdentity();

    const ownerCond = userId
      ? eq(cartItems.userId, userId)
      : eq(cartItems.sessionId, sessionKey);

    const [existing] = await db
      .select()
      .from(cartItems)
      .where(and(ownerCond, eq(cartItems.variantId, variantId)))
      .limit(1);

    if (existing) {
      const nextQty = Math.min(variant.stockQty, Math.min(10, existing.quantity + quantity));
      await db
        .update(cartItems)
        .set({ quantity: nextQty, updatedAt: new Date() })
        .where(eq(cartItems.id, existing.id));
    } else {
      const clampedQty = Math.min(variant.stockQty, quantity);
      await db.insert(cartItems).values({
        sessionId: sessionKey,
        userId,
        productId: variant.productId,
        variantId: variant.id,
        quantity: clampedQty,
      });
    }

    const cart = await getCartForIdentity(sessionKey, userId);
    return NextResponse.json(cart, { status: 201 });
  } catch (err) {
    console.error("POST /api/cart error:", err);
    return NextResponse.json({ error: "Failed to add item to cart." }, { status: 500 });
  }
}
