import { NextRequest, NextResponse } from "next/server";
import { isAdminSignedIn } from "@/lib/admin-auth";
import { setStudentChecked } from "@/lib/checked-students";
import { isSupabaseConfigured } from "@/lib/supabase-server";

/** The team marks a student application as done, or removes the mark, from /admin. */
export async function POST(req: NextRequest) {
  if (!(await isAdminSignedIn())) {
    return NextResponse.json({ error: "Not signed in.", code: "UNAUTHORIZED" }, { status: 401 });
  }
  if (!isSupabaseConfigured) {
    return NextResponse.json({ error: "Database is not connected.", code: "NOT_CONFIGURED" }, { status: 503 });
  }

  const body = await req.json().catch(() => null);
  const id: unknown = body?.id;
  const checked: unknown = body?.checked;
  if (typeof id !== "string" || !/^\d{1,18}$/.test(id) || typeof checked !== "boolean") {
    return NextResponse.json({ error: "Invalid request.", code: "INVALID_REQUEST" }, { status: 400 });
  }

  try {
    await setStudentChecked(id, checked);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Could not save the check:", error);
    return NextResponse.json({ error: "Could not save.", code: "SAVE_FAILED" }, { status: 500 });
  }
}
