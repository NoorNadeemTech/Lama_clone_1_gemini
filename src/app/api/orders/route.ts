import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { cartItems, orders, productVariants } from "@/db/schema";
import { getActiveIdentity, getRegionFromCookies } from "@/lib/session";
import { getCartForIdentity, getOrdersForIdentity } from "@/lib/catalog";
import { formatPrice, getRegionConfig, getShippingUsdCents } from "@/lib/regions";

export const dynamic = "force-dynamic";

const checkoutSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  fullName: z.string().trim().min(2, "Full name is required.").max(120),
  phone: z.string().trim().min(6, "Phone number is required.").max(40),
  addressLine1: z.string().trim().min(4, "Street address is required.").max(250),
  city: z.string().trim().min(2, "City is required.").max(100),
  postalCode: z.string().trim().max(24).optional().default(""),
  country: z.string().trim().min(2, "Country is required.").max(100),
  paymentMethod: z.enum(["card", "cod"]).default("card"),
  regionCode: z.enum(["int", "pk", "uae"]).optional(),
});

export async function GET() {
  try {
    const { sessionKey, userId } = await getActiveIdentity();
    const list = await getOrdersForIdentity(sessionKey, userId);
    return NextResponse.json({ orders: list });
  } catch (err) {
    console.error("GET /api/orders error:", err);
    return NextResponse.json({ error: "Failed to load orders." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid checkout details." },
        { status: 400 }
      );
    }

    const { sessionKey, userId } = await getActiveIdentity();
    if (!sessionKey && !userId) {
      return NextResponse.json(
        { error: "Your shopping bag is empty." },
        { status: 400 }
      );
    }

    const cart = await getCartForIdentity(sessionKey, userId);
    if (cart.items.length === 0) {
      return NextResponse.json(
        { error: "Your shopping bag is empty." },
        { status: 400 }
      );
    }

    // Verify stock availability before committing
    for (const item of cart.items) {
      if (item.stockQty < item.quantity) {
        return NextResponse.json(
          {
            error: `Insufficient stock for ${item.title} (${item.size}). Only ${item.stockQty} left.`,
          },
          { status: 409 }
        );
      }
    }

    const cookieRegion = await getRegionFromCookies();
    const region = parsed.data.regionCode ?? cookieRegion.region;
    const cfg = getRegionConfig(region);
    const subtotalUsdCents = cart.subtotalCents;
    const shippingUsdCents = getShippingUsdCents(subtotalUsdCents, region);
    const totalUsdCents = subtotalUsdCents + shippingUsdCents;
    const displayTotal = formatPrice(totalUsdCents, region);

    const randSuffix = crypto.randomInt(1000, 9999);
    const orderNumber = `LM-2026-${randSuffix}`;

    const summaryItems = cart.items.map((i) => ({
      productId: i.productId,
      variantId: i.variantId,
      title: i.title,
      handle: i.handle,
      sku: i.sku,
      colorName: i.colorName,
      size: i.size,
      quantity: i.quantity,
      priceCents: i.priceCents,
      imageUrl: i.imageUrl,
    }));

    const [created] = await db.transaction(async (tx) => {
      for (const item of cart.items) {
        await tx
          .update(productVariants)
          .set({
            stockQty: sql`GREATEST(0, ${productVariants.stockQty} - ${item.quantity})`,
          })
          .where(eq(productVariants.id, item.variantId));
      }

      const inserted = await tx
        .insert(orders)
        .values({
          orderNumber,
          sessionId: sessionKey ?? `user:${userId}`,
          userId,
          email: parsed.data.email.toLowerCase(),
          fullName: parsed.data.fullName,
          phone: parsed.data.phone,
          addressLine1: parsed.data.addressLine1,
          city: parsed.data.city,
          postalCode: parsed.data.postalCode,
          country: parsed.data.country,
          regionCode: region,
          currencyCode: cfg.currencyCode,
          subtotalUsdCents,
          shippingUsdCents,
          totalUsdCents,
          displayTotal,
          paymentMethod: parsed.data.paymentMethod,
          status: "CONFIRMED",
          itemsJson: JSON.stringify(summaryItems),
        })
        .returning();

      if (userId) {
        await tx.delete(cartItems).where(eq(cartItems.userId, userId));
      } else if (sessionKey) {
        await tx.delete(cartItems).where(eq(cartItems.sessionId, sessionKey));
      }

      return inserted;
    });

    return NextResponse.json(
      {
        order: {
          ...created,
          items: summaryItems,
          createdAt: created.createdAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/orders error:", err);
    return NextResponse.json(
      { error: "Unable to place order. Please try again." },
      { status: 500 }
    );
  }
}
