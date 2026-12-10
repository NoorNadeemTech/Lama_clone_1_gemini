import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import {
  createUserSession,
  getGuestSessionId,
  getRegionFromCookies,
  mergeGuestStateIntoUser,
} from "@/lib/session";

const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required.").max(120),
  email: z.string().trim().email("Please enter a valid email address."),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters.")
    .max(100),
  phone: z.string().trim().max(40).optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid registration details." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const existing = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existing[0]) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    const { region } = await getRegionFromCookies();

    const [created] = await db
      .insert(users)
      .values({
        email,
        passwordHash,
        fullName: parsed.data.fullName,
        phone: parsed.data.phone || null,
        defaultRegion: region,
      })
      .returning({
        id: users.id,
        email: users.email,
        fullName: users.fullName,
        phone: users.phone,
        defaultRegion: users.defaultRegion,
      });

    const guestSid = await getGuestSessionId();
    await mergeGuestStateIntoUser(guestSid, created.id);
    await createUserSession(created.id);

    return NextResponse.json({ user: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/auth/register error:", err);
    return NextResponse.json(
      { error: "Unable to create account." },
      { status: 500 }
    );
  }
}
