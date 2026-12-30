"use client";

import { ReactNode, useEffect, useId, useRef, useState } from "react";
import { COMPANIES, EXPERTISE_FIELDS, companyById } from "@/lib/companies";
import {
  ANSWERS,
  Answer,
  AnswerKey,
  FACETS,
  Facet,
  NONE,
  NO_FILTERS,
  PLACES,
  StudentFilters,
  StudentRecord,
  facetLabel,
  facetOptions,
  fieldLabel,
  normalize,
} from "@/lib/student-filters";

type Change = (next: Partial<StudentFilters>) => void;
type Props = { records: StudentRecord[]; filters: StudentFilters; onChange: Change };

const FACET_TITLE: Record<Facet, string> = {
  stage: "المرحلة الدراسية",
  gender: "الجنس",
  city: "المدينة",
  university: "الجامعة",
  major: "التخصص",
  year: "سنة التخرج",
  duration: "مدة الالتزام",
  skills: "المهارات",
};

const ANSWER_TITLE: Record<AnswerKey, string> = {
  checked: "عليه علامة تم",
  fullTime: "متفرغ بدوام كامل",
  jan3: "يبدأ من ٣ يناير",
  jan10: "متفرغ ١٠ إلى ١٤ يناير",
  travel: "مستعد يسافر",
  goOn: "يبغى يكمل بعد المدة",
  linkedin: "عنده لينكدإن",
  experience: "كتب خبرات ومشاريع",
};
const ANSWER_LABEL: Record<Exclude<Answer, "">, string> = { yes: "نعم", no: "لا", none: "بدون إجابة" };

const FIELDS = Object.values(EXPERTISE_FIELDS).map(field => ({ value: field.en, label: field.ar }));

const placeLabel = (place: string) => {
  if (place === NONE) return "ما رتّبها";
  if (place === "1") return "خياره الأول";
  return place ? `ضمن أول ${place}` : "أي ترتيب";
};

const CONTROL = "w-full min-h-[44px] px-3.5 py-2 text-sm rounded-xl border-2 border-transparent bg-[#f0f0f0] text-gray-800 outline-none transition focus:border-brand";

function Field({ title, children }: { title: string; children: (id: string) => ReactNode }) {
  const id = useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="block mb-1.5 text-xs font-semibold text-gray-500">
        {title}
      </label>
      {children(id)}
    </div>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="min-w-0 border-t border-gray-100 pt-4 first:border-0 first:pt-0">
      <legend className="float-start w-full mb-3 text-sm font-bold text-brand">{title}</legend>
      <div className="clear-both grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-3 gap-y-4">{children}</div>
    </fieldset>
  );
}

function Switch({ checked, label, onChange }: { checked: boolean; label: string; onChange: (checked: boolean) => void }) {
  return (
    <label className="flex items-center gap-2 px-3 py-2.5 text-sm text-gray-700 cursor-pointer">
      <input type="checkbox" checked={checked} onChange={event => onChange(event.target.checked)} className="w-4 h-4 accent-[#F24E24]" />
      {label}
    </label>
  );
}

type PickOption = { value: string; label: string; count?: number };

/** A button that opens a list with checkboxes. Long lists get their own search. */
function Picker({
  id,
  title,
  selected,
  options,
  onChange,
  footer,
}: {
  id: string;
  title: string;
  selected: string[];
  /** Counted only while the list is open. */
  options: () => PickOption[];
  onChange: (next: string[]) => void;
  footer?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [find, setFind] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const outside = (event: Event) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [open]);

  const all = open ? options() : [];
  const words = normalize(find);
  const visible = words ? all.filter(option => normalize(`${option.label} ${option.value}`).includes(words)) : all;

  return (
    <div
      ref={box}
      className="relative"
      onKeyDown={event => {
        if (event.key !== "Escape" || !open) return;
        setOpen(false);
        button.current?.focus();
      }}
    >
      <button
        ref={button}
        id={id}
        type="button"
        aria-expanded={open}
        onClick={() => {
          setFind("");
          setOpen(!open);
        }}
        className={`${CONTROL} flex items-center justify-between gap-2 text-start ${selected.length > 0 ? "font-semibold !text-brand !border-brand" : ""}`}
      >
        <span className="truncate">{selected.length === 0 ? "الكل" : selected.length === 1 ? title : `${selected.length} مختارة`}</span>
        <span aria-hidden="true">▾</span>
      </button>
      {open && (
        <div className="absolute z-20 top-full start-0 mt-1 w-full min-w-[260px] max-w-[calc(100vw-4rem)] bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden">
          {all.length > 8 && (
            <input
              type="search"
              value={find}
              onChange={event => setFind(event.target.value)}
              placeholder="ابحث في القائمة"
              aria-label="ابحث في القائمة"
              className="w-full px-4 py-3 text-sm border-b border-gray-100 outline-none"
            />
          )}
          <ul className="max-h-64 overflow-y-auto p-1.5">
            {visible.map(option => {
              const checked = selected.includes(option.value);
              return (
                <li key={option.value}>
                  <label className="flex items-center gap-2.5 px-2.5 py-2 text-sm rounded-lg cursor-pointer hover:bg-[#f0f0f0]">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onChange(checked ? selected.filter(value => value !== option.value) : [...selected, option.value])}
                      className="shrink-0 w-4 h-4 accent-[#F24E24]"
                    />
                    <bdi className="flex-1 min-w-0 break-words text-right">{option.label}</bdi>
                    {option.count !== undefined && <span className="text-xs tabular-nums text-gray-500">{option.count}</span>}
                  </label>
                </li>
              );
            })}
            {visible.length === 0 && <li className="p-3 text-sm text-gray-500">لا يوجد</li>}
          </ul>
          {footer && <div className="border-t border-gray-100">{footer}</div>}
        </div>
      )}
    </div>
  );
}

export default function StudentFilterPanel({ records, filters, onChange }: Props) {
  const facet = (key: Facet, footer?: ReactNode) => (
    <Field title={FACET_TITLE[key]}>
      {id => (
        <Picker
          id={id}
          title={filters[key].map(value => facetLabel(key, value)).join()}
          selected={filters[key]}
          options={() => facetOptions(records, filters, key)}
          onChange={next => onChange({ [key]: next })}
          footer={footer}
        />
      )}
    </Field>
  );

  const answer = (key: AnswerKey) => (
    <Field title={ANSWER_TITLE[key]}>
      {id => (
        <select
          id={id}
          value={filters[key]}
          onChange={event => onChange({ [key]: event.target.value as Answer })}
          className={`${CONTROL} ${filters[key] ? "font-semibold !text-brand !border-brand" : ""}`}
        >
          <option value="">الكل</option>
          <option value="yes">{ANSWER_LABEL.yes}</option>
          <option value="no">{ANSWER_LABEL.no}</option>
          {(filters[key] === "none" || records.some(record => record[key] === null)) && (
            <option value="none">{key === "travel" ? "بدون إجابة (منهم سكان الرياض وجدة)" : ANSWER_LABEL.none}</option>
          )}
        </select>
      )}
    </Field>
  );

  const companyFields = companyById(filters.company)?.fields.map(id => EXPERTISE_FIELDS[id].en) ?? [];
  const fieldsApplied = companyFields.length > 0 && companyFields.length === filters.fields.length && companyFields.every(name => filters.fields.includes(name));

  return (
    <div id="student-filters" className="mt-4 bg-white rounded-2xl p-4 sm:p-5 space-y-5">
      <Group title="الشركة والمجالات">
        <Field title="الشركة">
          {id => (
            <select
              id={id}
              value={filters.company}
              onChange={event => onChange({ company: event.target.value, place: event.target.value ? filters.place : "" })}
              className={`${CONTROL} ${filters.company ? "font-semibold !text-brand !border-brand" : ""}`}
            >
              <option value="">الكل</option>
              {COMPANIES.map(company => (
                <option key={company.id} value={company.id}>
                  {company.name.ar}
                </option>
              ))}
            </select>
          )}
        </Field>
        <Field title="ترتيب الطالب لها">
          {id => (
            <select
              id={id}
              value={filters.place}
              disabled={!filters.company}
              onChange={event => onChange({ place: event.target.value })}
              className={`${CONTROL} disabled:opacity-50`}
            >
              {["", ...PLACES, NONE].map(place => (
                <option key={place} value={place}>
                  {placeLabel(place)}
                </option>
              ))}
            </select>
          )}
        </Field>
        <Field title="المجالات">
          {id => (
            <Picker
              id={id}
              title={filters.fields.map(fieldLabel).join()}
              selected={filters.fields}
              options={() => FIELDS}
              onChange={fields => onChange({ fields })}
              footer={<Switch checked={filters.allFields} onChange={allFields => onChange({ allFields })} label="قوي في كل المجالات المختارة" />}
            />
          )}
        </Field>
        <Field title="أقل تقييم في المجال">
          {id => (
            <select
              id={id}
              value={filters.minScore}
              disabled={filters.fields.length === 0}
              onChange={event => onChange({ minScore: Number(event.target.value) })}
              className={`${CONTROL} disabled:opacity-50`}
            >
              {Array.from({ length: 10 }, (_, index) => 10 - index).map(score => (
                <option key={score} value={score}>
                  {score === 10 ? "10 من 10" : `${score} أو أعلى`}
                </option>
              ))}
            </select>
          )}
        </Field>
        {companyFields.length > 0 && !fieldsApplied && (
          <button
            type="button"
            onClick={() => onChange({ fields: companyFields })}
            className="sm:col-span-2 lg:col-span-4 justify-self-start text-start text-sm font-semibold text-[#c93a14] hover:underline"
          >
            اختر مجالات {companyById(filters.company)?.name.ar}: {companyFields.map(fieldLabel).join("، ")}
          </button>
        )}
      </Group>

      <Group title="التفرغ والمدة">
        {answer("fullTime")}
        {answer("jan3")}
        {answer("jan10")}
        {answer("travel")}
        {facet("duration")}
        {answer("goOn")}
      </Group>

      <Group title="الطالب والدراسة">
        {facet("stage")}
        {facet("university")}
        {facet("major")}
        {facet("year")}
        {facet("city")}
        {facet("gender")}
      </Group>

      <Group title="المهارات والخبرة">
        {facet("skills", <Switch checked={filters.allSkills} onChange={allSkills => onChange({ allSkills })} label="عنده كل المهارات المختارة" />)}
        <Field title="كلمات في الخبرة أو النبذة أو المهارات">
          {id => (
            <input
              id={id}
              type="text"
              value={filters.keywords}
              maxLength={200}
              onChange={event => onChange({ keywords: event.target.value })}
              placeholder="مثال: فعاليات، event"
              className={CONTROL}
            />
          )}
        </Field>
        {answer("experience")}
        {answer("linkedin")}
      </Group>

      <Group title="المتابعة والتاريخ">
        {answer("checked")}
        {(["from", "to"] as const).map(key => (
          <Field key={key} title={key === "from" ? "من يوم" : "إلى يوم"}>
            {id => <input id={id} type="date" value={filters[key]} onChange={event => onChange({ [key]: event.target.value })} className={CONTROL} />}
          </Field>
        ))}
      </Group>
    </div>
  );
}

/** The filters in use, each with a button that removes it. */
export function ActiveFilters({ filters, onChange }: Omit<Props, "records">) {
  const chips: { key: string; label: string; remove: Partial<StudentFilters> }[] = [];
  if (filters.company) {
    chips.push({ key: "company", label: `${companyById(filters.company)?.name.ar}: ${placeLabel(filters.place)}`, remove: { company: "", place: "" } });
  }
  for (const field of filters.fields) {
    chips.push({ key: `field-${field}`, label: `${fieldLabel(field)}: ${filters.minScore === 10 ? "10" : `${filters.minScore} أو أعلى`}`, remove: { fields: filters.fields.filter(name => name !== field) } });
  }
  for (const key of ANSWERS) {
    const value = filters[key];
    if (value) chips.push({ key, label: `${ANSWER_TITLE[key]}: ${ANSWER_LABEL[value]}`, remove: { [key]: "" } });
  }
  for (const key of FACETS) {
    for (const value of filters[key]) {
      const label = value === NONE ? `${FACET_TITLE[key]}: ${facetLabel(key, value)}` : facetLabel(key, value);
      chips.push({ key: `${key}-${value}`, label, remove: { [key]: filters[key].filter(item => item !== value) } });
    }
  }
  if (filters.keywords.trim()) chips.push({ key: "keywords", label: `كلمات: ${filters.keywords.trim()}`, remove: { keywords: "" } });
  if (filters.from) chips.push({ key: "from", label: `من ${filters.from}`, remove: { from: "" } });
  if (filters.to) chips.push({ key: "to", label: `إلى ${filters.to}`, remove: { to: "" } });
  if (chips.length === 0) return null;

  return (
    <ul className="mt-4 flex flex-wrap gap-2" aria-label="الفلاتر المستخدمة">
      {chips.map(chip => (
        <li key={chip.key} className="max-w-full">
          <button
            type="button"
            onClick={() => onChange(chip.remove)}
            aria-label={`إزالة ${chip.label}`}
            className="max-w-full flex items-center gap-2 px-3.5 py-2 text-sm rounded-full bg-brand text-white transition hover:bg-brand-light"
          >
            <bdi className="truncate">{chip.label}</bdi>
            <span aria-hidden="true">×</span>
          </button>
        </li>
      ))}
      <li>
        <button
          type="button"
          onClick={() => onChange({ ...NO_FILTERS, q: filters.q, sort: filters.sort })}
          className="px-3.5 py-2 text-sm font-semibold rounded-full text-[#c93a14] hover:underline"
        >
          مسح الفلاتر
        </button>
      </li>
    </ul>
  );
}
