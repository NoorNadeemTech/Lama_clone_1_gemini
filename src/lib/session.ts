import crypto from "crypto";
import { cookies, headers } from "next/headers";
import { and, eq, gt } from "drizzle-orm";
import { db } from "@/db";
import { sessions, users, cartItems, wishlistItems } from "@/db/schema";
import { isValidRegion } from "./regions";
import type { AuthUserDTO, RegionCode } from "./types";

export const GUEST_COOKIE = "lama_sid";
export const AUTH_COOKIE = "lama_auth";
export const REGION_COOKIE = "lama_region";

export const THIRTY_DAYS_SEC = 60 * 60 * 24 * 30;
export const ONE_YEAR_SEC = 60 * 60 * 24 * 365;

async function shouldUseSecureCookie(): Promise<boolean> {
  try {
    const h = await headers();
    const origin = h.get("origin");
    if (origin) {
      if (origin.startsWith("https://")) return true;
      if (origin.startsWith("http://")) return false;
    }
    const referer = h.get("referer");
    if (referer) {
      if (referer.startsWith("https://")) return true;
      if (referer.startsWith("http://")) return false;
    }
    const proto = h.get("x-forwarded-proto");
    if (proto) return proto.split(",")[0].trim().toLowerCase() === "https";
    const forwarded = h.get("forwarded");
    if (forwarded && /proto=https/i.test(forwarded)) return true;
    const host = (h.get("host") ?? "").toLowerCase();
    if (
      host.startsWith("localhost") ||
      host.startsWith("127.0.0.1") ||
      host.startsWith("[::1]") ||
      /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host)
    ) {
      return false;
    }
  } catch {
    // Fallback outside request context
  }
  return process.env.NODE_ENV === "production";
}

export async function getCookieOptions(maxAge: number, httpOnly: boolean) {
  const secure = await shouldUseSecureCookie();
  if (secure) {
    return {
      httpOnly,
      sameSite: "none" as const,
      secure: true,
      partitioned: true,
      path: "/",
      maxAge,
    };
  }
  return {
    httpOnly,
    sameSite: "lax" as const,
    secure: false,
    path: "/",
    maxAge,
  };
}

export async function getRegionFromCookies(): Promise<{
  region: RegionCode;
  hasExplicitSelection: boolean;
}> {
  const store = await cookies();
  const all = store.getAll(REGION_COOKIE);
  for (let i = all.length - 1; i >= 0; i--) {
    const raw = all[i]?.value;
    if (isValidRegion(raw)) {
      return { region: raw, hasExplicitSelection: true };
    }
  }
  return { region: "int", hasExplicitSelection: false };
}

export async function getGuestSessionId(): Promise<string | null> {
  const store = await cookies();
  return store.get(GUEST_COOKIE)?.value ?? null;
}

export async function getOrCreateGuestSessionId(): Promise<string> {
  const store = await cookies();
  const existing = store.get(GUEST_COOKIE)?.value;
  if (existing && existing.length >= 16) {
    return existing;
  }
  const sid = crypto.randomBytes(24).toString("hex");
  const opts = await getCookieOptions(THIRTY_DAYS_SEC, true);
  store.set(GUEST_COOKIE, sid, opts);
  return sid;
}

export async function setRegionCookie(region: RegionCode): Promise<void> {
  const store = await cookies();
  const opts = await getCookieOptions(ONE_YEAR_SEC, false);
  store.set(REGION_COOKIE, region, opts);
}

export async function getCurrentUser(): Promise<AuthUserDTO | null> {
  const store = await cookies();
  const token = store.get(AUTH_COOKIE)?.value;
  if (!token) return null;

  const now = new Date();
  const rows = await db
    .select({
      id: users.id,
      email: users.email,
      fullName: users.fullName,
      phone: users.phone,
      defaultRegion: users.defaultRegion,
    })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(and(eq(sessions.token, token), gt(sessions.expiresAt, now)))
    .limit(1);

  const row = rows[0];
  if (!row) return null;

  return {
    id: row.id,
    email: row.email,
    fullName: row.fullName,
    phone: row.phone,
    defaultRegion: isValidRegion(row.defaultRegion) ? row.defaultRegion : "int",
  };
}

export async function createUserSession(userId: number): Promise<string> {
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + THIRTY_DAYS_SEC * 1000);
  await db.insert(sessions).values({
    token,
    userId,
    expiresAt,
  });

  const store = await cookies();
  const opts = await getCookieOptions(THIRTY_DAYS_SEC, true);
  store.set(AUTH_COOKIE, token, opts);

  return token;
}

export async function destroyUserSession(): Promise<void> {
  const store = await cookies();
  const token = store.get(AUTH_COOKIE)?.value;
  if (token) {
    await db.delete(sessions).where(eq(sessions.token, token));
  }
  const clearOpts = await getCookieOptions(0, true);
  store.set(AUTH_COOKIE, "", clearOpts);
}

export async function mergeGuestStateIntoUser(
  guestSessionId: string | null,
  userId: number
): Promise<void> {
  if (!guestSessionId) return;
  const userSessionKey = `user:${userId}`;

  // Merge guest cart items
  const guestCart = await db
    .select()
    .from(cartItems)
    .where(eq(cartItems.sessionId, guestSessionId));

  for (const g of guestCart) {
    const existing = await db
      .select()
      .from(cartItems)
      .where(
        and(
          eq(cartItems.userId, userId),
          eq(cartItems.variantId, g.variantId)
        )
      )
      .limit(1);

    if (existing[0]) {
      await db
        .update(cartItems)
        .set({
          quantity: Math.min(10, existing[0].quantity + g.quantity),
          updatedAt: new Date(),
        })
        .where(eq(cartItems.id, existing[0].id));
      await db.delete(cartItems).where(eq(cartItems.id, g.id));
    } else {
      await db
        .update(cartItems)
        .set({ userId, sessionId: userSessionKey, updatedAt: new Date() })
        .where(eq(cartItems.id, g.id));
    }
  }

  // Merge guest wishlist items
  const guestWish = await db
    .select()
    .from(wishlistItems)
    .where(eq(wishlistItems.sessionId, guestSessionId));

  for (const w of guestWish) {
    const existing = await db
      .select()
      .from(wishlistItems)
      .where(
        and(
          eq(wishlistItems.userId, userId),
          eq(wishlistItems.productId, w.productId)
        )
      )
      .limit(1);

    if (existing[0]) {
      await db.delete(wishlistItems).where(eq(wishlistItems.id, w.id));
    } else {
      await db
        .update(wishlistItems)
        .set({ userId, sessionId: userSessionKey })
        .where(eq(wishlistItems.id, w.id));
    }
  }
}

export async function getActiveIdentity(): Promise<{
  sessionKey: string | null;
  userId: number | null;
  user: AuthUserDTO | null;
}> {
  const user = await getCurrentUser();
  if (user) {
    return { sessionKey: `user:${user.id}`, userId: user.id, user };
  }
  const guestSid = await getGuestSessionId();
  return { sessionKey: guestSid, userId: null, user: null };
}

export async function getOrCreateActiveIdentity(): Promise<{
  sessionKey: string;
  userId: number | null;
  user: AuthUserDTO | null;
}> {
  const user = await getCurrentUser();
  if (user) {
    return { sessionKey: `user:${user.id}`, userId: user.id, user };
  }
  const guestSid = await getOrCreateGuestSessionId();
  return { sessionKey: guestSid, userId: null, user: null };
}
