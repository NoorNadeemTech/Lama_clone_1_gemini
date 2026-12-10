import { NextResponse } from "next/server";
import { getHomeSections } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const sections = await getHomeSections();
    return NextResponse.json({ sections });
  } catch (err) {
    console.error("GET /api/home error:", err);
    return NextResponse.json(
      { error: "Failed to load homepage sections." },
      { status: 500 }
    );
  }
}
