import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { newsletterSubscribers } from "@/db/schema";
import { getRegionFromCookies } from "@/lib/session";

const newsletterSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  regionCode: z.enum(["int", "pk", "uae"]).optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = newsletterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid email address." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const cookieRegion = await getRegionFromCookies();
    const region = parsed.data.regionCode ?? cookieRegion.region;

    const existing = await db
      .select({ id: newsletterSubscribers.id })
      .from(newsletterSubscribers)
      .where(eq(newsletterSubscribers.email, email))
      .limit(1);

    if (existing[0]) {
      return NextResponse.json({
        subscribed: true,
        alreadySubscribed: true,
        message: "You are already subscribed to LAMA updates.",
      });
    }

    await db.insert(newsletterSubscribers).values({
      email,
      regionCode: region,
    });

    return NextResponse.json(
      {
        subscribed: true,
        alreadySubscribed: false,
        message: "Thank you for subscribing. Welcome to LAMA.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/newsletter error:", err);
    return NextResponse.json(
      { error: "Unable to subscribe right now." },
      { status: 500 }
    );
  }
}
