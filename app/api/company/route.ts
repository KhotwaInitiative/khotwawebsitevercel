import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isSupabaseConfigured, supabaseAdmin } from "@/lib/supabase-server";

const text = (max: number) => z.string().trim().min(1).max(max);

const EnquirySchema = z.object({
  companyName: text(120),
  contactName: text(120),
  email: z.string().trim().max(254).email(),
  // Mobile or landline, local or international: digits with optional +, spaces and dashes.
  phone: z
    .string()
    .trim()
    .max(24)
    .regex(/^\+?[\d\s-]+$/)
    .refine(value => {
      const digits = value.replace(/\D/g, "").length;
      return digits >= 8 && digits <= 15;
    }),
  industry: text(120),
  collaboration: z.enum(["hosting", "expertise", "other"]),
  message: text(2000),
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

  const parsed = EnquirySchema.safeParse(body);
  if (!parsed.success) {
    const fields = Array.from(new Set(parsed.error.issues.map(issue => String(issue.path[0]))));
    return NextResponse.json({ error: "Some fields are missing or invalid.", code: "VALIDATION", fields }, { status: 400 });
  }

  if (!isSupabaseConfigured) {
    console.error("Company enquiry: SUPABASE_URL / SUPABASE_SECRET_KEY are not set.");
    return NextResponse.json({ error: "The form is not connected yet.", code: "NOT_CONFIGURED" }, { status: 503 });
  }

  const enquiry = parsed.data;
  const { error } = await supabaseAdmin.from("company_enquiries").insert({
    company_name: enquiry.companyName,
    contact_name: enquiry.contactName,
    email: enquiry.email.toLowerCase(),
    phone_number: enquiry.phone,
    industry: enquiry.industry,
    collaboration_type: enquiry.collaboration,
    message: enquiry.message,
    lang: enquiry.lang,
  });

  if (error) {
    console.error("Company enquiry: failed to save.", error);
    return NextResponse.json({ error: "We could not save your enquiry.", code: "SAVE_FAILED" }, { status: 500 });
  }

  return NextResponse.json({ success: true }, { status: 200 });
}
