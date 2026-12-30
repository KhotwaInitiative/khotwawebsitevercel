/**
 * The filters on the student applications in /admin.
 * The panel (in the browser) and the Excel download (on the server) both use this file, so a download always matches the list on screen.
 */
import { CITIES, COMPANIES, EXPERTISE_FIELDS, STAGES } from "@/lib/companies";
import { PROFESSIONAL_SKILLS } from "@/lib/skills";
import { PROFESSIONAL_MAJORS, SAUDI_UNIVERSITIES } from "@/lib/university-and-majors";

/** One application, reduced to what the filters need. Empty text and null mean the student gave no answer. */
export type StudentRecord = {
  id: string;
  name: string;
  created: number;
  stage: string;
  gender: string;
  city: string;
  travel: boolean | null;
  fullTime: boolean | null;
  jan3: boolean | null;
  jan10: boolean | null;
  duration: string;
  goOn: boolean | null;
  university: string;
  major: string;
  year: string;
  /** The team pressed the check on this application. */
  checked: boolean;
  linkedin: boolean;
  experience: boolean;
  skills: string[];
  /** Field name to score, 1 to 10. */
  scores: Record<string, number>;
  /** Company id to the place the student gave it, 1 is the first choice. */
  ranks: Record<string, number>;
  /** Everything in the application, ready for searching. */
  search: string;
  /** Experience, "about you", skills and the field the student typed, ready for searching. */
  background: string;
};

export type Answer = "" | "yes" | "no" | "none";
export const FACETS = ["stage", "gender", "city", "university", "major", "year", "duration", "skills"] as const;
export type Facet = (typeof FACETS)[number];
export const ANSWERS = ["checked", "fullTime", "jan3", "jan10", "travel", "goOn", "linkedin", "experience"] as const;
export type AnswerKey = (typeof ANSWERS)[number];
export const SORTS = ["newest", "oldest", "name", "score", "rank"] as const;
export type Sort = (typeof SORTS)[number];

export type StudentFilters = Record<Facet, string[]> &
  Record<AnswerKey, Answer> & {
    q: string;
    keywords: string;
    allSkills: boolean;
    fields: string[];
    minScore: number;
    allFields: boolean;
    company: string;
    /** "" any place, a number for "within the first N", "none" for students who did not rank it. */
    place: string;
    /** Days in Riyadh, as YYYY-MM-DD. */
    from: string;
    to: string;
    sort: Sort;
  };

/** Stands for "no answer" in a list filter. */
export const NONE = "none";
export const DEFAULT_MIN_SCORE = 7;
export const PLACES = ["1", "3", "5", "10"];

export const NO_FILTERS: StudentFilters = {
  q: "", keywords: "",
  stage: [], gender: [], city: [], university: [], major: [], year: [], duration: [], skills: [],
  checked: "", fullTime: "", jan3: "", jan10: "", travel: "", goOn: "", linkedin: "", experience: "",
  allSkills: false, fields: [], minScore: DEFAULT_MIN_SCORE, allFields: false,
  company: "", place: "", from: "", to: "", sort: "newest",
};

/** Makes spellings of the same Arabic word equal, so "ادارة" finds "إدارة". */
export const normalize = (text: string) =>
  text
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/\s+/g, " ")
    .trim();

type Option = { en: string; ar: string };
const lookup = (options: readonly Option[]) => {
  const map = new Map<string, Option>();
  for (const option of options) for (const name of [option.ar, option.en]) map.set(normalize(name), option);
  return (text: string) => map.get(normalize(text));
};
const LOOKUPS: Partial<Record<Facet, (text: string) => Option | undefined>> = {
  university: lookup(SAUDI_UNIVERSITIES),
  major: lookup(PROFESSIONAL_MAJORS),
  skills: lookup(PROFESSIONAL_SKILLS),
  city: lookup(CITIES),
};

/** A typed answer that matches one of the form's options, in either language, counts as that option. */
export const canonical = (facet: Facet, text: string) => LOOKUPS[facet]?.(text)?.en ?? text.replace(/\s+/g, " ").trim();

export const DURATION_LABEL: Record<string, string> = { "One week": "أسبوع واحد", "Two weeks": "أسبوعان", "One month": "شهر واحد", "One month or more": "شهر أو أكثر" };
const GENDER_LABEL: Record<string, string> = { male: "ذكر", female: "أنثى" };

export const facetLabel = (facet: Facet, value: string): string => {
  if (value === NONE) return "بدون إجابة";
  if (facet === "stage") return STAGES.find(stage => stage.value === value)?.ar ?? value;
  if (facet === "gender") return GENDER_LABEL[value] ?? value;
  if (facet === "duration") return DURATION_LABEL[value] ?? value;
  if (facet === "year") return value === "Fresh Graduate" ? "متخرج" : value;
  // Skills are best known by their English names.
  if (facet === "skills") return value;
  return LOOKUPS[facet]?.(value)?.ar ?? value;
};

export const fieldLabel = (name: string) => Object.values(EXPERTISE_FIELDS).find(field => field.en === name)?.ar ?? name;

const facetValues = (record: StudentRecord, facet: Facet): string[] => {
  const value = record[facet];
  if (Array.isArray(value)) return value;
  return [value || NONE];
};

const matchesAnswer = (wanted: Answer, answer: boolean | null) =>
  wanted === "" || (wanted === "none" ? answer === null : answer === (wanted === "yes"));

const matchesPlace = (place: string, rank: number | undefined) => {
  if (place === NONE) return rank === undefined;
  return rank !== undefined && (place === "" || rank <= Number(place));
};

/** Midnight in Riyadh, which is three hours ahead of UTC all year. */
const dayStart = (day: string) => Date.parse(`${day}T00:00:00+03:00`);
const DAY = 24 * 60 * 60 * 1000;

/** Returns the test for one set of filters. `skip` leaves one list filter out, to count its options. */
export function studentMatcher(filters: StudentFilters, skip?: Facet) {
  const query = normalize(filters.q);
  const keywords = filters.keywords.split(/[,،\n]/).map(normalize).filter(Boolean);
  const facets = FACETS.filter(facet => facet !== skip && filters[facet].length > 0);
  const from = filters.from ? dayStart(filters.from) : -Infinity;
  const to = filters.to ? dayStart(filters.to) + DAY : Infinity;

  return (record: StudentRecord) => {
    if (query && !record.search.includes(query)) return false;
    if (keywords.length > 0 && !keywords.some(word => record.background.includes(word))) return false;
    if (record.created < from || record.created >= to) return false;
    for (const facet of facets) {
      const values = facetValues(record, facet);
      const has = (value: string) => values.includes(value);
      if (!(facet === "skills" && filters.allSkills ? filters[facet].every(has) : filters[facet].some(has))) return false;
    }
    if (!ANSWERS.every(key => matchesAnswer(filters[key], record[key]))) return false;
    if (filters.fields.length > 0) {
      const strong = (field: string) => (record.scores[field] ?? 0) >= filters.minScore;
      if (!(filters.allFields ? filters.fields.every(strong) : filters.fields.some(strong))) return false;
    }
    return !filters.company || matchesPlace(filters.place, record.ranks[filters.company]);
  };
}

/** The average score in the chosen fields. */
const averageScore = (record: StudentRecord, fields: string[]) =>
  fields.reduce((sum, field) => sum + (record.scores[field] ?? 0), 0) / fields.length;

/** Sorting by score or by place needs a field or a company to sort on. Without one, the newest come first. */
export const activeSort = ({ sort, fields, company }: StudentFilters): Sort =>
  (sort === "score" && fields.length === 0) || (sort === "rank" && !company) ? "newest" : sort;

export function applyStudentFilters(records: StudentRecord[], filters: StudentFilters): StudentRecord[] {
  const sort = activeSort(filters);
  const newest = (a: StudentRecord, b: StudentRecord) => b.created - a.created;
  const place = (record: StudentRecord) => record.ranks[filters.company] ?? 1000;
  return records.filter(studentMatcher(filters)).sort((a, b) => {
    if (sort === "oldest") return a.created - b.created;
    if (sort === "name") return a.name.localeCompare(b.name, "ar") || newest(a, b);
    if (sort === "score") return averageScore(b, filters.fields) - averageScore(a, filters.fields) || newest(a, b);
    if (sort === "rank") return place(a) - place(b) || newest(a, b);
    return newest(a, b);
  });
}

/** The options of a list filter with how many students each one would show, given the other filters. */
export function facetOptions(records: StudentRecord[], filters: StudentFilters, facet: Facet) {
  const counts = new Map<string, number>();
  for (const record of records) for (const value of facetValues(record, facet)) counts.set(value, 0);
  for (const value of filters[facet]) counts.set(value, 0);
  for (const record of records.filter(studentMatcher(filters, facet))) {
    for (const value of facetValues(record, facet)) counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  const order = (value: string) => {
    if (value === NONE) return 1000;
    if (facet === "stage") return STAGES.findIndex(stage => stage.value === value);
    if (facet === "duration") return Object.keys(DURATION_LABEL).indexOf(value);
    return 0;
  };
  return Array.from(counts, ([value, count]) => ({ value, count, label: facetLabel(facet, value) })).sort(
    (a, b) => order(a.value) - order(b.value) || (facet === "year" ? a.label.localeCompare(b.label) : b.count - a.count || a.label.localeCompare(b.label, "ar"))
  );
}

/** How many filters are on, not counting the search box and the sorting. */
export const countFilters = (filters: StudentFilters) =>
  FACETS.filter(facet => filters[facet].length > 0).length +
  ANSWERS.filter(key => filters[key]).length +
  [filters.keywords.trim(), filters.fields.length > 0, filters.company, filters.from, filters.to].filter(Boolean).length;

/** Filters as they appear in the address. Only the ones in use are written. */
export function filtersToParams(filters: StudentFilters): URLSearchParams {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (key === "minScore" ? filters.fields.length === 0 || value === DEFAULT_MIN_SCORE : key === "sort" && value === "newest") continue;
    if (key === "place" && !filters.company) continue;
    if (Array.isArray(value)) value.forEach(item => params.append(key, item));
    else if (typeof value === "string" ? value.trim() : value) params.set(key, value === true ? "1" : String(value).trim());
  }
  return params;
}

/** Reads the address back. Anything unknown is ignored. */
export function filtersFromParams(params: URLSearchParams): StudentFilters {
  const text = (key: string, max = 100) => (params.get(key) ?? "").slice(0, max);
  const list = (key: string) => Array.from(new Set(params.getAll(key).filter(Boolean).map(value => value.slice(0, 200)))).slice(0, 100);
  const pick = <T extends string>(key: string, allowed: readonly T[], fallback: T) => allowed.find(value => value === text(key)) ?? fallback;
  const day = (key: string) => (/^\d{4}-\d{2}-\d{2}$/.test(text(key)) && !Number.isNaN(dayStart(text(key))) ? text(key) : "");
  const minScore = Number(text("minScore"));
  const filters: StudentFilters = {
    ...NO_FILTERS,
    q: text("q"),
    keywords: text("keywords", 200),
    allSkills: text("allSkills") === "1",
    fields: list("fields").filter(name => Object.values(EXPERTISE_FIELDS).some(field => field.en === name)),
    minScore: Number.isInteger(minScore) && minScore >= 1 && minScore <= 10 ? minScore : DEFAULT_MIN_SCORE,
    allFields: text("allFields") === "1",
    company: pick("company", COMPANIES.map(company => company.id), ""),
    place: pick("place", [...PLACES, NONE], ""),
    from: day("from"),
    to: day("to"),
    sort: pick("sort", SORTS, "newest"),
  };
  for (const facet of FACETS) filters[facet] = list(facet);
  for (const key of ANSWERS) filters[key] = pick<Answer>(key, ["yes", "no", "none"], "");
  return filters;
}
