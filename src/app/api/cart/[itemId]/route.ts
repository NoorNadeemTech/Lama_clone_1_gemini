import { NextResponse } from "next/server";
import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { cartItems, productVariants } from "@/db/schema";
import { getActiveIdentity } from "@/lib/session";
import { getCartForIdentity } from "@/lib/catalog";

const updateSchema = z.object({
  quantity: z.number().int().min(0).max(10),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ itemId: string }> }
) {
  try {
    const { itemId } = await context.params;
    const id = Number(itemId);
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: "Invalid cart item ID." }, { status: 400 });
    }

    const body = await req.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid quantity." }, { status: 400 });
    }

    const { sessionKey, userId } = await getActiveIdentity();
    if (!sessionKey && !userId) {
      return NextResponse.json({ error: "Cart item not found." }, { status: 404 });
    }

    const ownerCond = userId
      ? eq(cartItems.userId, userId)
      : eq(cartItems.sessionId, sessionKey!);

    const [existing] = await db
      .select()
      .from(cartItems)
      .where(and(eq(cartItems.id, id), ownerCond))
      .limit(1);

    if (!existing) {
      return NextResponse.json({ error: "Cart item not found." }, { status: 404 });
    }

    if (parsed.data.quantity <= 0) {
      await db.delete(cartItems).where(eq(cartItems.id, id));
    } else {
      const [variant] = await db
        .select({ stockQty: productVariants.stockQty })
        .from(productVariants)
        .where(eq(productVariants.id, existing.variantId))
        .limit(1);

      const maxAllowed = Math.max(1, Math.min(10, variant?.stockQty ?? 10));
      const nextQty = Math.min(maxAllowed, parsed.data.quantity);
      await db
        .update(cartItems)
        .set({ quantity: nextQty, updatedAt: new Date() })
        .where(eq(cartItems.id, id));
    }

    const cart = await getCartForIdentity(sessionKey, userId);
    return NextResponse.json(cart);
  } catch (err) {
    console.error("PATCH /api/cart/[itemId] error:", err);
    return NextResponse.json({ error: "Failed to update cart item." }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ itemId: string }> }
) {
  try {
    const { itemId } = await context.params;
    const id = Number(itemId);
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: "Invalid cart item ID." }, { status: 400 });
    }

    const { sessionKey, userId } = await getActiveIdentity();
    if (!sessionKey && !userId) {
      return NextResponse.json({ items: [], itemCount: 0, subtotalCents: 0 });
    }

    const ownerCond = userId
      ? eq(cartItems.userId, userId)
      : eq(cartItems.sessionId, sessionKey!);

    await db.delete(cartItems).where(and(eq(cartItems.id, id), ownerCond));

    const cart = await getCartForIdentity(sessionKey, userId);
    return NextResponse.json(cart);
  } catch (err) {
    console.error("DELETE /api/cart/[itemId] error:", err);
    return NextResponse.json({ error: "Failed to remove item." }, { status: 500 });
  }
}
