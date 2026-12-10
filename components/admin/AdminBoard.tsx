"use client";

import { ReactNode, useEffect, useRef, useState } from "react";

type TabKey = "students" | "companies" | "messages";
type TabInfo = { key: TabKey; label: string; count: number | null };

/**
 * Tabs, search and export for the team panel. All three lists arrive with the page,
 * so switching tabs and searching happen in the browser with no wait.
 */
export default function AdminBoard({
  initialTab,
  initialQuery,
  tabs,
  panels,
}: {
  initialTab: TabKey;
  initialQuery: string;
  tabs: TabInfo[];
  panels: Record<TabKey, ReactNode>;
}) {
  const [tab, setTab] = useState<TabKey>(initialTab);
  const [query, setQuery] = useState(initialQuery);
  const [shown, setShown] = useState<number | null>(null);
  const lists = useRef<HTMLDivElement>(null);
  const current = tabs.find(item => item.key === tab);

  // Keep the address in step, so a refresh or a shared link opens the same tab.
  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.set("tab", tab);
    if (query.trim()) url.searchParams.set("q", query.trim());
    else url.searchParams.delete("q");
    url.searchParams.delete("page");
    window.history.replaceState(null, "", url);
  }, [tab, query]);

  // Hide the rows that do not match the search.
  useEffect(() => {
    const panel = lists.current?.querySelector<HTMLElement>(`[data-panel="${tab}"]`);
    if (!panel) return;
    const words = query.trim().toLowerCase();
    let count = 0;
    panel.querySelectorAll<HTMLElement>("li[data-search]").forEach(row => {
      const match = !words || (row.dataset.search || "").includes(words);
      row.hidden = !match;
      if (match) count++;
    });
    setShown(words ? count : null);
  }, [tab, query]);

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
              <span className="block mt-1 text-4xl font-bold tabular-nums">{item.count ?? "–"}</span>
            </button>
          );
        })}
      </nav>

      <div className="mt-6 flex flex-col sm:flex-row gap-3 sm:items-center">
        <form className="flex flex-1 gap-2" role="search" onSubmit={event => event.preventDefault()}>
          <input
            type="search"
            value={query}
            onChange={event => setQuery(event.target.value.slice(0, 100))}
            placeholder="ابحث بالاسم أو الجامعة أو الجوال"
            aria-label="بحث"
            className="flex-1 min-w-0 px-4 py-3 border-2 border-white rounded-full bg-white outline-none transition focus:border-brand"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="px-6 py-3 text-sm font-semibold rounded-full bg-brand text-white transition hover:bg-brand-light"
            >
              مسح
            </button>
          )}
        </form>
        <a
          href={`/api/admin/export?tab=${tab}`}
          className="px-6 py-3 text-sm font-semibold text-center rounded-full bg-[#F24E24] text-white transition hover:bg-brand"
        >
          تنزيل Excel
        </a>
      </div>

      <p className="mt-5 text-sm text-gray-600" aria-live="polite">
        {shown !== null ? `${shown} نتيجة من ${current?.count ?? 0}` : `${current?.count ?? 0} ${current?.label ?? ""}`}
      </p>

      <div ref={lists}>
        {tabs.map(item => (
          <div key={item.key} data-panel={item.key} hidden={item.key !== tab}>
            {panels[item.key]}
          </div>
        ))}
      </div>
    </>
  );
}
