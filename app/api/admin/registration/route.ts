import { NextRequest, NextResponse } from "next/server";
import { isAdminSignedIn } from "@/lib/admin-auth";
import { setRegistrationOpen } from "@/lib/registration-status";
import { isSupabaseConfigured } from "@/lib/supabase-server";

/** The team opens or closes student registration from /admin. */
export async function POST(req: NextRequest) {
  if (!(await isAdminSignedIn())) {
    return NextResponse.json({ error: "Not signed in.", code: "UNAUTHORIZED" }, { status: 401 });
  }
  if (!isSupabaseConfigured) {
    return NextResponse.json({ error: "Database is not connected.", code: "NOT_CONFIGURED" }, { status: 503 });
  }

  let open: unknown;
  try {
    open = (await req.json())?.open;
  } catch {
    return NextResponse.json({ error: "Invalid request.", code: "INVALID_REQUEST" }, { status: 400 });
  }
  if (typeof open !== "boolean") {
    return NextResponse.json({ error: "Invalid request.", code: "INVALID_REQUEST" }, { status: 400 });
  }

  try {
    await setRegistrationOpen(open);
    return NextResponse.json({ success: true, open });
  } catch (error) {
    console.error("Could not save the registration setting:", error);
    return NextResponse.json({ error: "Could not save.", code: "SAVE_FAILED" }, { status: 500 });
  }
}
