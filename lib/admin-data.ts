import "server-only";

import { supabaseAdmin } from "@/lib/supabase-server";

export const ADMIN_TABS = ["students", "companies", "messages"] as const;
export type AdminTab = (typeof ADMIN_TABS)[number];

export const TAB_TABLE: Record<AdminTab, string> = {
  students: "registrations",
  companies: "company_enquiries",
  messages: "contact_messages",
};

export type Row = Record<string, unknown>;

const PAGE = 1000;

/** Reads every row of a table, newest first. Supabase returns at most 1000 rows per request, so this pages through. */
export async function fetchAllRows(tab: AdminTab): Promise<Row[]> {
  const rows: Row[] = [];
  for (let from = 0; from < 50000; from += PAGE) {
    const { data, error } = await supabaseAdmin
      .from(TAB_TABLE[tab])
      .select("*")
      .order("created_at", { ascending: false })
      .range(from, from + PAGE - 1);
    if (error) throw new Error(error.message);
    rows.push(...((data as Row[]) || []));
    if (!data || data.length < PAGE) break;
  }
  return rows;
}

export const cellText = (value: unknown): string => {
  if (value === null || value === undefined) return "";
  if (typeof value === "boolean") return value ? "نعم" : "لا";
  if (Array.isArray(value)) {
    return value
      .map(item => {
        if (!item || typeof item !== "object") return String(item);
        const { name, score } = item as Row;
        if (name === undefined) return JSON.stringify(item);
        return score === undefined ? String(name) : `${name} (${score}/10)`;
      })
      .join(" | ");
  }
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
};

export function filterRows(rows: Row[], query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return rows;
  return rows.filter(row => Object.values(row).some(value => cellText(value).toLowerCase().includes(q)));
}
