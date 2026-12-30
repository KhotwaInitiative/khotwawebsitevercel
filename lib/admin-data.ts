import "server-only";

import { COMPANIES, EXPERTISE_FIELDS } from "@/lib/companies";
import { StudentRecord, canonical, facetLabel, normalize } from "@/lib/student-filters";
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
const FIELD_NAMES = new Set<string>(Object.values(EXPERTISE_FIELDS).map(field => field.en));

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

export const searchText = (row: Row) => normalize(Object.values(row).map(cellText).join(" "));

export function filterRows(rows: Row[], query: string) {
  const q = normalize(query);
  return q ? rows.filter(row => searchText(row).includes(q)) : rows;
}

const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");
const answer = (value: unknown) => (typeof value === "boolean" ? value : null);
const items = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);

/** Reduces an application to what the filters in the panel need. */
export function toStudentRecord(row: Row, checked: boolean): StudentRecord {
  const [duration, goOn] = text(row.commitment_duration).split(" | continue after: ");
  const university = canonical("university", text(row.university));
  const major = canonical("major", text(row.major));
  const skills = Array.from(new Set(items(row.skills).map(skill => canonical("skills", String(skill)))));

  const scores: Record<string, number> = {};
  for (const field of items(row.expertise_fields) as Row[]) {
    if (typeof field?.name === "string") scores[field.name] = Number(field.score) || 0;
  }

  // Saved as "rank-name", for example "1-شطّب".
  const ranks: Record<string, number> = {};
  for (const item of items(row.companies_ratings)) {
    const [, place, name] = /^(\d+)-(.+)$/.exec(String(item)) ?? [];
    const company = COMPANIES.find(option => option.name.ar === name || option.name.en === name);
    if (company) ranks[company.id] = Number(place);
  }

  return {
    id: String(row.id),
    name: text(row.full_name),
    created: Date.parse(text(row.created_at)) || 0,
    stage: text(row.education_stage),
    gender: text(row.gender),
    city: canonical("city", text(row.city)),
    travel: answer(row.willing_to_travel),
    fullTime: answer(row.full_time),
    jan3: answer(row.start_jan_3),
    jan10: answer(row.free_jan_10_to_14),
    duration,
    goOn: goOn === "yes" ? true : goOn === "no" ? false : null,
    university,
    major,
    year: text(row.graduation_year),
    checked,
    linkedin: text(row.linkedin) !== "",
    experience: text(row.experience_projects) !== "",
    skills,
    scores,
    ranks,
    // Universities and majors are saved in English. The Arabic names are added so both can be searched.
    search: `${searchText(row)} ${normalize(`${facetLabel("university", university)} ${facetLabel("major", major)}`)}`,
    background: normalize([row.experience_projects, row.about_you, skills, Object.keys(scores).filter(name => !FIELD_NAMES.has(name))].map(cellText).join(" ")),
  };
}
