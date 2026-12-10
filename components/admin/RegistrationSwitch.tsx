"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function RegistrationSwitch({ open }: { open: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");

  const save = async () => {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/registration", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ open: !open }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setConfirming(false);
      router.refresh();
    } catch {
      setError("تعذر الحفظ - تأكد من تشغيل scripts/migration-site-forms.sql في Supabase");
    }
    setBusy(false);
  };

  return (
    <section className="mb-6 bg-white rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center gap-4" aria-label="حالة التسجيل">
      <div className="flex-1">
        <p className="flex items-center gap-2 text-lg font-bold text-brand">
          <span className={`inline-block w-2.5 h-2.5 rounded-full ${open ? "bg-emerald-500" : "bg-[#F24E24]"}`} aria-hidden="true" />
          {open ? "تسجيل الطلاب مفتوح" : "تسجيل الطلاب مغلق"}
        </p>
        <p className="mt-1 text-sm text-gray-500">
          {open ? "الطلاب يقدرون يقدمون الآن من صفحة التسجيل" : "صفحة التسجيل تعرض أن التسجيل غير متاح ولا تستقبل طلبات"}
        </p>
        {error && (
          <p role="alert" className="mt-2 text-sm text-red-600">
            {error}
          </p>
        )}
      </div>
      {confirming ? (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={save}
            disabled={busy}
            className="px-6 py-3 text-sm font-semibold rounded-full bg-[#F24E24] text-white transition hover:bg-brand disabled:opacity-60"
          >
            {busy ? "جاري الحفظ" : open ? "نعم أغلق التسجيل" : "نعم افتح التسجيل"}
          </button>
          <button
            type="button"
            onClick={() => setConfirming(false)}
            disabled={busy}
            className="px-5 py-3 text-sm font-semibold rounded-full text-brand transition hover:bg-[#f0f0f0]"
          >
            تراجع
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="px-6 py-3 text-sm font-semibold rounded-full border-2 border-brand text-brand transition hover:bg-brand hover:text-white"
        >
          {open ? "إغلاق التسجيل" : "فتح التسجيل"}
        </button>
      )}
    </section>
  );
}
