"use client";

import { ReactNode, useDeferredValue, useEffect, useMemo, useState } from "react";
import { companyById } from "@/lib/companies";
import { Sort, StudentFilters, StudentRecord, activeSort, applyStudentFilters, countFilters, fieldLabel, filtersToParams, normalize } from "@/lib/student-filters";
import StudentFilterPanel, { ActiveFilters } from "./StudentFilterPanel";

/** The word on the check the team presses when it is done with a student. */
const CHECK_LABEL = "تم";

type TabKey = "students" | "companies" | "messages";
type Item = { id: string; search: string; card: ReactNode };
/** `rows` is null when the list could not be read. */
type TabInfo = { key: TabKey; label: string; rows: Item[] | null };

const SORT_LABEL: Record<Sort, string> = {
  newest: "الأحدث",
  oldest: "الأقدم",
  name: "الاسم",
  score: "الأقوى في المجالات",
  rank: "ترتيب الشركة",
};

/**
 * Tabs, search, filters and export for the team panel. All three lists arrive with the page,
 * so switching tabs, searching and filtering happen in the browser with no wait.
 */
export default function AdminBoard({
  initialTab,
  initialFilters,
  tabs,
  students: loaded,
  checksReady,
}: {
  initialTab: TabKey;
  initialFilters: StudentFilters;
  tabs: TabInfo[];
  students: StudentRecord[];
  /** False when the checks could not be read. They are then hidden, so a done student never looks new. */
  checksReady: boolean;
}) {
  const [tab, setTab] = useState<TabKey>(initialTab);
  const [filters, setFilters] = useState(initialFilters);
  const [panelOpen, setPanelOpen] = useState(false);
  const change = (next: Partial<StudentFilters>) => setFilters(current => ({ ...current, ...next }));

  // Checks pressed since the page loaded, on top of the ones that came with it.
  const [pressed, setPressed] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState<Record<string, boolean>>({});
  const [checkError, setCheckError] = useState(false);
  const students = useMemo(() => loaded.map(record => (record.id in pressed ? { ...record, checked: pressed[record.id] } : record)), [loaded, pressed]);
  const done = students.filter(record => record.checked).length;

  const press = async (id: string, checked: boolean) => {
    setCheckError(false);
    setSaving(current => ({ ...current, [id]: true }));
    setPressed(current => ({ ...current, [id]: checked }));
    try {
      const res = await fetch("/api/admin/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, checked }),
      });
      if (!res.ok) throw new Error(String(res.status));
    } catch {
      setPressed(current => ({ ...current, [id]: !checked }));
      setCheckError(true);
    }
    setSaving(current => ({ ...current, [id]: false }));
  };

  const query = filters.q;
  const current = tabs.find(item => item.key === tab);
  const isStudents = tab === "students";
  const used = countFilters(filters);
  const narrowed = Boolean(query.trim()) || (isStudents && used > 0);

  // Keep the address in step, so a refresh or a shared link opens the same list.
  useEffect(() => {
    const params = filtersToParams(filters);
    params.set("tab", tab);
    window.history.replaceState(null, "", `${window.location.pathname}?${params}`);
  }, [tab, filters]);

  // The ids to show in each list, in order. Typing stays quick while a long list catches up.
  const settled = useDeferredValue(filters);
  const matches = useMemo(() => {
    const words = normalize(settled.q);
    const ids = (key: TabKey) => (tabs.find(item => item.key === key)?.rows ?? []).filter(row => row.search.includes(words)).map(row => row.id);
    return {
      students: applyStudentFilters(students, settled).map(record => record.id),
      companies: ids("companies"),
      messages: ids("messages"),
    };
  }, [settled, students, tabs]);
  const byId = useMemo(() => new Map(students.map(record => [record.id, record])), [students]);
  const shown = matches[tab].length;

  const exportParams = isStudents ? filtersToParams(filters) : new URLSearchParams(query.trim() ? { q: query.trim() } : undefined);
  exportParams.set("tab", tab);

  /** Why a student is in the list: their scores in the chosen fields and their place for the chosen company. */
  const reasons = (id: string) => {
    const record = byId.get(id);
    if (!record) return [];
    const company = companyById(settled.company);
    const rank = record.ranks[settled.company];
    return [
      ...(company ? [`${company.name.ar}: ${rank ? `الخيار ${rank}` : "ما رتّبها"}`] : []),
      ...settled.fields.map(field => `${fieldLabel(field)}: ${record.scores[field] ?? "–"}`),
    ];
  };

  const checkButton = (id: string) => {
    const record = byId.get(id);
    const checked = record?.checked ?? false;
    return (
      <button
        type="button"
        aria-pressed={checked}
        aria-label={`${CHECK_LABEL}: ${record?.name ?? ""}`}
        disabled={saving[id]}
        onClick={() => press(id, !checked)}
        className={`shrink-0 w-14 h-14 flex flex-col items-center justify-center rounded-2xl border-2 text-xs font-bold transition ${
          checked ? "bg-emerald-700 border-emerald-700 text-white" : "bg-white border-white text-gray-600 hover:border-emerald-700 hover:text-emerald-700"
        }`}
      >
        <span className="text-lg leading-none" aria-hidden="true">
          {checked ? "✓" : "○"}
        </span>
        {CHECK_LABEL}
      </button>
    );
  };

  const list = ({ key, rows }: TabInfo) => {
    if (!rows) return <div className="mt-3 bg-white rounded-2xl p-8 text-gray-600">تعذر قراءة البيانات حدّث الصفحة بعد قليل</div>;
    if (rows.length === 0) return <div className="mt-3 bg-white rounded-2xl p-10 text-center text-gray-500">لا توجد طلبات بعد</div>;
    const cards = new Map(rows.map(row => [row.id, row.card]));
    const visible = new Set(matches[key]);
    // Rows that do not match stay on the page, hidden, so clearing a filter is instant.
    const order = [...matches[key], ...rows.filter(row => !visible.has(row.id)).map(row => row.id)];
    return (
      <>
        {visible.size === 0 && <div className="mt-3 bg-white rounded-2xl p-10 text-center text-gray-500">لا يوجد طلب يطابق اختياراتك</div>}
        <ul className="mt-3 space-y-2">
          {order.map(id => {
            const tags = key === "students" && visible.has(id) ? reasons(id) : [];
            return (
              <li key={id} hidden={!visible.has(id)}>
                {key === "students" && checksReady ? (
                  <div className="flex items-start gap-2">
                    {checkButton(id)}
                    <div className={`flex-1 min-w-0 transition-opacity ${byId.get(id)?.checked ? "opacity-60 focus-within:opacity-100 hover:opacity-100" : ""}`}>{cards.get(id)}</div>
                  </div>
                ) : (
                  cards.get(id)
                )}
                {tags.length > 0 && (
                  <p className="flex flex-wrap gap-x-4 gap-y-1 px-4 sm:px-5 pt-1.5 pb-2 text-xs font-semibold text-gray-600">
                    {tags.map(tag => (
                      <bdi key={tag}>{tag}</bdi>
                    ))}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      </>
    );
  };

  return (
    <>
      <nav className="grid grid-cols-1 sm:grid-cols-3 gap-3" aria-label="الأقسام">
        {tabs.map(item => {
          const active = item.key === tab;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              aria-pressed={active}
              className={`text-start rounded-2xl p-5 border-2 transition-colors ${
                active ? "bg-brand text-white border-brand" : "bg-white text-brand border-transparent hover:border-brand/20"
              }`}
            >
              <span className={`block text-sm font-semibold ${active ? "text-white/70" : "text-gray-500"}`}>{item.label}</span>
              <span className="block mt-1 text-4xl font-bold tabular-nums">{item.rows?.length ?? "–"}</span>
            </button>
          );
        })}
      </nav>

      <div className="mt-6 flex flex-col sm:flex-row gap-3 sm:items-center">
        <form className="flex flex-1 gap-2" role="search" onSubmit={event => event.preventDefault()}>
          <input
            type="search"
            value={query}
            onChange={event => change({ q: event.target.value.slice(0, 100) })}
            placeholder="ابحث بالاسم أو الجامعة أو الجوال"
            aria-label="بحث"
            className="flex-1 min-w-0 px-4 py-3 border-2 border-white rounded-full bg-white outline-none transition focus:border-brand"
          />
          {query && (
            <button
              type="button"
              onClick={() => change({ q: "" })}
              className="px-6 py-3 text-sm font-semibold rounded-full bg-brand text-white transition hover:bg-brand-light"
            >
              مسح
            </button>
          )}
        </form>
        {isStudents && students.length > 0 && (
          <button
            type="button"
            onClick={() => setPanelOpen(!panelOpen)}
            aria-expanded={panelOpen}
            aria-controls="student-filters"
            className={`px-6 py-3 text-sm font-semibold rounded-full border-2 border-brand transition ${
              panelOpen ? "bg-brand text-white" : "text-brand hover:bg-brand hover:text-white"
            }`}
          >
            الفلاتر{used > 0 ? ` (${used})` : ""} <span aria-hidden="true">{panelOpen ? "▴" : "▾"}</span>
          </button>
        )}
        <a
          href={`/api/admin/export?${exportParams}`}
          className="px-6 py-3 text-sm font-semibold text-center rounded-full bg-[#F24E24] text-white transition hover:bg-brand"
        >
          تنزيل Excel{narrowed ? ` (${shown})` : ""}
        </a>
      </div>

      {isStudents && students.length > 0 && (
        <>
          {panelOpen && <StudentFilterPanel records={students} filters={filters} onChange={change} />}
          <ActiveFilters filters={filters} onChange={change} />
        </>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-gray-600">
        <p aria-live="polite">
          {narrowed ? `${shown} نتيجة من ${current?.rows?.length ?? 0}` : `${current?.rows?.length ?? 0} ${current?.label ?? ""}`}
          {isStudents && checksReady && students.length > 0 && ` · ${CHECK_LABEL} ${done} من ${students.length}`}
        </p>
        {isStudents && students.length > 0 && (
          <label className="flex items-center gap-2">
            الترتيب
            <select
              value={activeSort(filters)}
              onChange={event => change({ sort: event.target.value as Sort })}
              className="px-3 py-2 rounded-full bg-white border-2 border-white font-semibold text-brand outline-none focus:border-brand"
            >
              {(Object.keys(SORT_LABEL) as Sort[])
                .filter(sort => (sort !== "score" || filters.fields.length > 0) && (sort !== "rank" || filters.company))
                .map(sort => (
                  <option key={sort} value={sort}>
                    {SORT_LABEL[sort]}
                  </option>
                ))}
            </select>
          </label>
        )}
      </div>

      {isStudents && (checkError || !checksReady) && (
        <p role="alert" className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {checkError ? "ما انحفظت العلامة، جرّب مرة ثانية" : "تعذر قراءة علامات «تم»، حدّث الصفحة بعد قليل"}
        </p>
      )}

      {tabs.map(item => (
        <div key={item.key} data-panel={item.key} hidden={item.key !== tab}>
          {list(item)}
        </div>
      ))}
    </>
  );
}
