import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { contactMessages } from "@/db/schema";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(120),
  email: z.string().trim().email("Please enter a valid email address."),
  subject: z.string().trim().max(150).optional().default("General Inquiry"),
  orderNumber: z.string().trim().max(60).optional(),
  message: z.string().trim().min(5, "Please enter a message.").max(2000),
  channel: z.enum(["contact_form", "whatsapp_chat"]).optional().default("contact_form"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid message fields." },
        { status: 400 }
      );
    }

    const [created] = await db
      .insert(contactMessages)
      .values({
        name: parsed.data.name,
        email: parsed.data.email.toLowerCase(),
        subject: parsed.data.subject,
        orderNumber: parsed.data.orderNumber || null,
        message: parsed.data.message,
        channel: parsed.data.channel,
      })
      .returning({ id: contactMessages.id });

    return NextResponse.json(
      {
        ok: true,
        id: created.id,
        message: "Thank you. Our client care team will respond within 24 hours.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/contact error:", err);
    return NextResponse.json(
      { error: "Failed to send message." },
      { status: 500 }
    );
  }
}
