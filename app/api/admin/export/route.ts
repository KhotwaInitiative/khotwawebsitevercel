import { NextRequest, NextResponse } from "next/server";
import { isAdminSignedIn } from "@/lib/admin-auth";
import { ADMIN_TABS, AdminTab, Row, cellText, fetchAllRows, filterRows, toStudentRecord } from "@/lib/admin-data";
import { fetchCheckedStudents } from "@/lib/checked-students";
import { applyStudentFilters, filtersFromParams } from "@/lib/student-filters";
import { isSupabaseConfigured } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";

const csvCell = (value: unknown) => {
  let text = cellText(value);
  // Stop spreadsheet apps from running a cell as a formula.
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
};

export async function GET(req: NextRequest) {
  if (!(await isAdminSignedIn())) {
    return NextResponse.json({ error: "Not signed in.", code: "UNAUTHORIZED" }, { status: 401 });
  }
  if (!isSupabaseConfigured) {
    return NextResponse.json({ error: "Database is not connected.", code: "NOT_CONFIGURED" }, { status: 503 });
  }

  const requested = req.nextUrl.searchParams.get("tab") || "students";
  const tab = (ADMIN_TABS as readonly string[]).includes(requested) ? (requested as AdminTab) : "students";

  try {
    const [data, checked] = await Promise.all([fetchAllRows(tab), tab === "students" ? fetchCheckedStudents() : null]);
    const all: Row[] = checked ? data.map(row => ({ ...row, checked_at: checked.get(String(row.id)) ?? "" })) : data;
    const columns = Array.from(new Set(all.flatMap(row => Object.keys(row))));
    // The download holds the rows on screen, in the same order.
    const filters = filtersFromParams(req.nextUrl.searchParams);
    let rows = filterRows(all, filters.q);
    if (tab === "students") {
      const byId = new Map(all.map(row => [String(row.id), row]));
      rows = applyStudentFilters(data.map(row => toStudentRecord(row, checked!.has(String(row.id)))), filters).map(record => byId.get(record.id)!);
    }
    const lines = [columns.map(csvCell).join(","), ...rows.map(row => columns.map(column => csvCell(row[column])).join(","))];
    // The BOM makes Excel read Arabic correctly.
    const body = "﻿" + lines.join("\r\n");
    const date = new Date().toISOString().slice(0, 10);
    return new NextResponse(body, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="khotwa-${tab}-${date}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Admin export error:", error);
    return NextResponse.json({ error: "Could not read the data.", code: "READ_FAILED" }, { status: 500 });
  }
}
