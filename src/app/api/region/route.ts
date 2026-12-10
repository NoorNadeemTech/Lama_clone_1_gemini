import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import {
  getCookieOptions,
  getCurrentUser,
  getRegionFromCookies,
  ONE_YEAR_SEC,
  REGION_COOKIE,
} from "@/lib/session";
import { getRegionConfig } from "@/lib/regions";

export const dynamic = "force-dynamic";

const regionSchema = z.object({
  region: z.enum(["int", "pk", "uae"]),
});

export async function GET() {
  const { region, hasExplicitSelection } = await getRegionFromCookies();
  const res = NextResponse.json({
    region,
    hasExplicitSelection,
    config: getRegionConfig(region),
  });
  res.headers.set("Cache-Control", "no-store");
  return res;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = regionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid region code. Choose int, pk, or uae." },
        { status: 400 }
      );
    }

    const { region } = parsed.data;

    try {
      const user = await getCurrentUser();
      if (user) {
        await db
          .update(users)
          .set({ defaultRegion: region })
          .where(eq(users.id, user.id));
      }
    } catch {
      // Non-fatal: still persist region cookie in response
    }

    const cookieOpts = await getCookieOptions(ONE_YEAR_SEC, false);
    const res = NextResponse.json({
      region,
      hasExplicitSelection: true,
      config: getRegionConfig(region),
    });
    res.cookies.set(REGION_COOKIE, region, cookieOpts);
    res.headers.set("Cache-Control", "no-store");
    return res;
  } catch (err) {
    console.error("POST /api/region error:", err);
    return NextResponse.json(
      { error: "Unable to save region selection." },
      { status: 500 }
    );
  }
}
