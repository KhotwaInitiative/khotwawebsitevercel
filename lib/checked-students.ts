import "server-only";

import { supabaseAdmin } from "@/lib/supabase-server";

/** Each check is one row in site_settings, "checked_student:<application id>", so applications themselves are never written to. */
const PREFIX = "checked_student:";
const PAGE = 1000;

/** The applications the team marked as done, with the time of each mark. */
export async function fetchCheckedStudents(): Promise<Map<string, string>> {
  const checked = new Map<string, string>();
  for (let from = 0; from < 50000; from += PAGE) {
    const { data, error } = await supabaseAdmin
      .from("site_settings")
      .select("key, value")
      .like("key", `${PREFIX}%`)
      .order("key")
      .range(from, from + PAGE - 1);
    if (error) throw new Error(error.message);
    for (const { key, value } of data) checked.set(String(key).slice(PREFIX.length), String(value));
    if (data.length < PAGE) break;
  }
  return checked;
}

export async function setStudentChecked(id: string, checked: boolean) {
  const table = supabaseAdmin.from("site_settings");
  const key = `${PREFIX}${id}`;
  const now = new Date().toISOString();
  const { error } = await (checked ? table.upsert({ key, value: now, updated_at: now }) : table.delete().eq("key", key));
  if (error) throw new Error(error.message);
}
