import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isSupabaseConfigured, supabaseAdmin } from "@/lib/supabase-server";

const phone = z
  .string()
  .trim()
  .max(24)
  .regex(/^\+?[\d\s-]+$/)
  .refine(value => {
    const digits = value.replace(/\D/g, "").length;
    return digits >= 8 && digits <= 15;
  });

const MessageSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().max(254).email(),
  // Optional: an empty string means the person left it blank.
  phone: z.union([z.literal(""), phone]).optional(),
  message: z.string().trim().min(1).max(2000),
  lang: z.enum(["ar", "en"]).default("ar"),
});

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request.", code: "INVALID_REQUEST" }, { status: 400 });
  }

  // Honeypot: people never see or fill this field. Answer as if it worked and store nothing.
  if (typeof body === "object" && body !== null && "website" in body && (body as { website?: unknown }).website) {
    return NextResponse.json({ success: true }, { status: 200 });
  }

  const parsed = MessageSchema.safeParse(body);
  if (!parsed.success) {
    const fields = Array.from(new Set(parsed.error.issues.map(issue => String(issue.path[0]))));
    return NextResponse.json({ error: "Some fields are missing or invalid.", code: "VALIDATION", fields }, { status: 400 });
  }

  if (!isSupabaseConfigured) {
    console.error("Contact message: SUPABASE_URL / SUPABASE_SECRET_KEY are not set.");
    return NextResponse.json({ error: "The form is not connected yet.", code: "NOT_CONFIGURED" }, { status: 503 });
  }

  const message = parsed.data;
  const { error } = await supabaseAdmin.from("contact_messages").insert({
    full_name: message.name,
    email: message.email.toLowerCase(),
    phone_number: message.phone || null,
    message: message.message,
    lang: message.lang,
  });

  if (error) {
    console.error("Contact message: failed to save.", error);
    return NextResponse.json({ error: "We could not save your message.", code: "SAVE_FAILED" }, { status: 500 });
  }

  return NextResponse.json({ success: true }, { status: 200 });
}
