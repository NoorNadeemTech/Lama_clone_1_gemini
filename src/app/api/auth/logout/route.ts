import { NextResponse } from "next/server";
import { destroyUserSession } from "@/lib/session";

export async function POST() {
  try {
    await destroyUserSession();
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("POST /api/auth/logout error:", err);
    return NextResponse.json({ error: "Failed to sign out." }, { status: 500 });
  }
}
