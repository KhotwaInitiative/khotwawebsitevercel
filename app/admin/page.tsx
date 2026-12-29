import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import AdminLogin from "@/components/admin/AdminLogin";
import LogoutButton from "@/components/admin/LogoutButton";
import RegistrationSwitch from "@/components/admin/RegistrationSwitch";
import AdminBoard from "@/components/admin/AdminBoard";
import { isAdminConfigured, isAdminSignedIn } from "@/lib/admin-auth";
import { ADMIN_TABS, AdminTab, Row, cellText, fetchAllRows } from "@/lib/admin-data";
import { STAGES } from "@/lib/companies";
import { getRegistrationOpen } from "@/lib/registration-status";
import { isSupabaseConfigured } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "لوحة الفريق | خطوة",
  robots: { index: false, follow: false },
};

const TAB_LABEL: Record<AdminTab, string> = {
  students: "طلبات الطلاب",
  companies: "طلبات الشركات",
  messages: "رسائل التواصل",
};

type Column = { key: string; label: string; ltr?: boolean };

const SUMMARY: Record<AdminTab, Column[]> = {
  students: [
    { key: "full_name", label: "الاسم" },
    { key: "university", label: "الجامعة" },
    { key: "major", label: "التخصص" },
    { key: "phone_number", label: "الجوال", ltr: true },
  ],
  companies: [
    { key: "company_name", label: "الشركة" },
    { key: "contact_name", label: "المسؤول" },
    { key: "collaboration_type", label: "نوع التعاون" },
    { key: "phone_number", label: "الجوال", ltr: true },
  ],
  messages: [
    { key: "full_name", label: "الاسم" },
    { key: "email", label: "البريد", ltr: true },
    { key: "phone_number", label: "الجوال", ltr: true },
    { key: "message", label: "الرسالة" },
  ],
};

const DETAILS: Record<AdminTab, Column[]> = {
  students: [
    { key: "email", label: "البريد", ltr: true },
    { key: "gender", label: "الجنس" },
    { key: "city", label: "المدينة" },
    { key: "willing_to_travel", label: "مستعد يسافر؟" },
    { key: "full_time", label: "متفرغ بدوام كامل؟" },
    { key: "start_jan_3", label: "يناسبه يبدأ من ٣ يناير؟" },
    { key: "free_jan_10_to_14", label: "متفرغ ١٠ إلى ١٤ يناير حتى مع الدراسة؟" },
    { key: "education_stage", label: "المرحلة الدراسية" },
    { key: "graduation_year", label: "سنة التخرج" },
    { key: "commitment_duration", label: "مدة الالتزام" },
    { key: "linkedin", label: "لينكدإن", ltr: true },
    { key: "skills", label: "المهارات" },
    { key: "expertise_fields", label: "المجالات" },
    { key: "companies_ratings", label: "ترتيب الشركات" },
    { key: "about_you", label: "عن نفسه وليش نقبله" },
    { key: "experience_projects", label: "الخبرات والمشاريع" },
  ],
  companies: [
    { key: "email", label: "البريد", ltr: true },
    { key: "industry", label: "القطاع" },
    { key: "message", label: "التفاصيل" },
  ],
  messages: [{ key: "message", label: "الرسالة كاملة" }],
};

const COLLABORATION: Record<string, string> = { hosting: "استضافة طلاب", expertise: "مشاركة خبرة", other: "أخرى" };
const DURATION: Record<string, string> = { "One week": "أسبوع واحد", "Two weeks": "أسبوعان", "One month": "شهر واحد", "One month or more": "شهر أو أكثر" };

const dateFormat = new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", {
  timeZone: "Asia/Riyadh",
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
});

const show = (row: Row, key: string) => {
  const text = cellText(row[key]);
  if (key === "education_stage") return STAGES.find((stage) => stage.value === text)?.ar || text;
  if (key === "university" && row.education_stage === "High school") return "ثانوي";
  if (key === "collaboration_type") return COLLABORATION[text] || text;
  if (key === "commitment_duration") {
    const [duration, rest = ""] = text.split(" | continue after: ");
    const weeks = DURATION[duration] || duration;
    if (rest === "yes") return `${weeks} · يبغى يكمل بعدها`;
    if (rest === "no") return `${weeks} · ما يبغى يكمل بعدها`;
    return weeks;
  }
  return text;
};

const isWebLink = (value: unknown): value is string => typeof value === "string" && /^https?:\/\//i.test(value);

function Shell({ children, signedIn }: { children: React.ReactNode; signedIn?: boolean }) {
  return (
    <div className="min-h-screen bg-[#f0f0f0]" dir="rtl">
      <header className="bg-brand text-white">
        <div className="max-w-6xl mx-auto px-5 py-4 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3">
            <Image src="/preview/brand/arabic-white.svg" alt="خطوة" width={96} height={40} className="h-9 w-auto" />
            <span className="text-sm font-semibold text-white/70 border-s border-white/25 ps-3">لوحة الفريق</span>
          </Link>
          {signedIn && <LogoutButton />}
        </div>
      </header>
      {children}
    </div>
  );
}

function Notice({ title, text }: { title: string; text: string }) {
  return (
    <main className="max-w-md mx-auto px-5 py-20">
      <div className="bg-white rounded-3xl p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-brand">{title}</h1>
        <p className="mt-3 text-gray-600 leading-relaxed">{text}</p>
      </div>
    </main>
  );
}

export default async function AdminPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  if (!isAdminConfigured) {
    return (
      <Shell>
        <Notice title="اللوحة غير مفعّلة" text="أضف ADMIN_PASSWORD في إعدادات Vercel بكلمة مرور من ٨ أحرف أو أكثر ثم أعد النشر" />
      </Shell>
    );
  }

  if (!(await isAdminSignedIn())) {
    return (
      <Shell>
        <main className="max-w-md mx-auto px-5 py-20">
          <div className="bg-white rounded-3xl p-8 shadow-sm">
            <h1 className="text-2xl font-bold text-brand">دخول الفريق</h1>
            <p className="mt-2 text-gray-600">هذه الصفحة لفريق خطوة فقط</p>
            <AdminLogin />
          </div>
        </main>
      </Shell>
    );
  }

  if (!isSupabaseConfigured) {
    return (
      <Shell signedIn>
        <Notice title="قاعدة البيانات غير مربوطة" text="أضف SUPABASE_URL و SUPABASE_SECRET_KEY في إعدادات Vercel ثم أعد النشر" />
      </Shell>
    );
  }

  const params = await searchParams;
  const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) || "";
  const requested = one(params.tab);
  const initialTab: AdminTab = (ADMIN_TABS as readonly string[]).includes(requested) ? (requested as AdminTab) : "students";

  // Every tab is read at once, so switching between them in the browser is instant.
  const [registrationOpen, ...results] = await Promise.all([
    getRegistrationOpen(),
    ...ADMIN_TABS.map(item =>
      fetchAllRows(item).then(
        rows => ({ ok: true as const, rows }),
        error => {
          console.error(`Admin read error (${item}):`, error);
          return { ok: false as const, rows: [] as Row[] };
        }
      )
    ),
  ]);
  const data = Object.fromEntries(ADMIN_TABS.map((item, index) => [item, results[index]])) as Record<AdminTab, { ok: boolean; rows: Row[] }>;

  const panel = (tab: AdminTab) => {
    const { ok, rows } = data[tab];
    const summary = SUMMARY[tab];
    if (!ok) {
      return (
        <div className="mt-3 bg-white rounded-2xl p-8 text-gray-600">
          تعذر قراءة البيانات حدّث الصفحة بعد قليل
        </div>
      );
    }
    if (rows.length === 0) return <div className="mt-3 bg-white rounded-2xl p-10 text-center text-gray-500">لا توجد طلبات بعد</div>;
    return (
      <ul className="mt-3 space-y-2">
        {rows.map(row => (
          <li key={String(row.id)} data-search={Object.values(row).map(cellText).join(" ").toLowerCase()}>
            <details className="group bg-white rounded-2xl open:shadow-md">
              <summary className="cursor-pointer list-none p-4 sm:px-5 grid grid-cols-2 sm:grid-cols-[1.4fr_1.2fr_1.2fr_1fr_auto] gap-x-4 gap-y-1 items-center [&::-webkit-details-marker]:hidden">
                {summary.map((column, index) => (
                  <span
                    key={column.key}
                    dir={column.ltr ? "ltr" : undefined}
                    className={`truncate ${column.ltr ? "text-end sm:text-start" : ""} ${index === 0 ? "font-bold text-brand" : "text-sm text-gray-600"}`}
                    title={show(row, column.key)}
                  >
                    {show(row, column.key) || "–"}
                  </span>
                ))}
                <span className="col-span-2 sm:col-span-1 flex items-center justify-between sm:justify-end gap-3 text-xs text-gray-400">
                  {typeof row.created_at === "string" ? dateFormat.format(new Date(row.created_at)) : ""}
                  <span className="text-brand group-open:rotate-180" aria-hidden="true">
                    ▾
                  </span>
                </span>
              </summary>
              <div className="border-t border-gray-100 p-4 sm:p-5">
                {tab === "students" && isWebLink(row.cv_url) && (
                  <a
                    href={row.cv_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block mb-4 px-5 py-2 text-sm font-semibold rounded-full bg-brand text-white transition hover:bg-brand-light"
                  >
                    فتح السيرة الذاتية
                  </a>
                )}
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3">
                  {DETAILS[tab].map(column => {
                    const text = show(row, column.key);
                    const long = text.length > 60;
                    return (
                      <div key={column.key} className={long ? "sm:col-span-2" : ""}>
                        <dt className="text-xs font-semibold text-gray-400">{column.label}</dt>
                        <dd className="mt-0.5 text-gray-800 break-words whitespace-pre-wrap" dir={column.ltr ? "ltr" : undefined} style={column.ltr ? { textAlign: "right" } : undefined}>
                          {isWebLink(row[column.key]) ? (
                            <a href={row[column.key] as string} target="_blank" rel="noopener noreferrer" className="text-[#F24E24] hover:underline">
                              {text}
                            </a>
                          ) : Array.isArray(row[column.key]) && (row[column.key] as unknown[]).length > 0 ? (
                            <span className="flex flex-wrap gap-1.5">
                              {(row[column.key] as unknown[]).map((item, index) => (
                                <bdi key={index} className="px-2.5 py-1 rounded-full bg-[#f0f0f0] text-sm">
                                  {cellText([item])}
                                </bdi>
                              ))}
                            </span>
                          ) : (
                            text || "–"
                          )}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              </div>
            </details>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <Shell signedIn>
      <main className="max-w-6xl mx-auto px-5 py-8">
        <RegistrationSwitch open={registrationOpen} />
        <AdminBoard
          initialTab={initialTab}
          initialQuery={one(params.q).slice(0, 100)}
          tabs={ADMIN_TABS.map(item => ({ key: item, label: TAB_LABEL[item], count: data[item].ok ? data[item].rows.length : null }))}
          panels={{ students: panel("students"), companies: panel("companies"), messages: panel("messages") }}
        />
      </main>
    </Shell>
  );
}
