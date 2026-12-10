"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLogin() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!password || busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        router.refresh();
        return;
      }
      setError(res.status === 401 ? "كلمة المرور غير صحيحة" : "تعذر تسجيل الدخول حاليًا");
    } catch {
      setError("تعذر الاتصال");
    }
    setBusy(false);
  };

  return (
    <form onSubmit={submit} className="mt-8 space-y-4" noValidate>
      <div>
        <label htmlFor="admin-password" className="block text-sm font-semibold text-brand mb-2">
          كلمة المرور
        </label>
        <input
          id="admin-password"
          name="password"
          type="password"
          autoComplete="current-password"
          autoFocus
          dir="ltr"
          value={password}
          onChange={e => setPassword(e.target.value)}
          className="w-full px-4 py-3.5 text-lg border-2 border-gray-200 rounded-xl bg-white outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10"
        />
        {error && (
          <p role="alert" className="text-red-600 text-sm mt-2">
            {error}
          </p>
        )}
      </div>
      <button
        type="submit"
        disabled={busy || !password}
        className="w-full px-8 py-3.5 text-base font-semibold rounded-full bg-brand text-white transition hover:bg-brand-light disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {busy ? "جاري الدخول" : "دخول"}
      </button>
    </form>
  );
}
