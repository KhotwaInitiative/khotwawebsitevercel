import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE, ADMIN_SESSION_SECONDS, createSessionValue, isAdminConfigured, isCorrectPassword } from "@/lib/admin-auth";

export async function POST(req: NextRequest) {
  if (!isAdminConfigured) {
    return NextResponse.json({ error: "Admin is not set up.", code: "NOT_CONFIGURED" }, { status: 503 });
  }

  let candidate = "";
  try {
    const body = await req.json();
    candidate = typeof body?.password === "string" ? body.password : "";
  } catch {
    return NextResponse.json({ error: "Invalid request.", code: "INVALID_REQUEST" }, { status: 400 });
  }

  if (!isCorrectPassword(candidate)) {
    // Slow down guessing.
    await new Promise(resolve => setTimeout(resolve, 800));
    return NextResponse.json({ error: "Wrong password.", code: "WRONG_PASSWORD" }, { status: 401 });
  }

  const res = NextResponse.json({ success: true });
  res.cookies.set(ADMIN_COOKIE, createSessionValue(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: ADMIN_SESSION_SECONDS,
  });
  return res;
}
