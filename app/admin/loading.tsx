import Image from "next/image";

/** Shown at once while the next tab or page of the team panel loads, so a click never feels stuck. */
export default function AdminLoading() {
  return (
    <div className="min-h-screen bg-[#f0f0f0]" dir="rtl" aria-busy="true">
      <header className="bg-brand text-white">
        <div className="max-w-6xl mx-auto px-5 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Image src="/preview/brand/arabic-white.svg" alt="خطوة" width={96} height={40} className="h-9 w-auto" />
            <span className="text-sm font-semibold text-white/70 border-s border-white/25 ps-3">لوحة الفريق</span>
          </div>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-5 py-8 animate-pulse motion-reduce:animate-none">
        <p className="sr-only" role="status">
          جارٍ التحميل
        </p>
        <div className="h-[92px] rounded-2xl bg-white" />
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="h-[108px] rounded-2xl bg-white" />
          <div className="h-[108px] rounded-2xl bg-white" />
          <div className="h-[108px] rounded-2xl bg-white" />
        </div>
        <div className="mt-6 h-12 rounded-full bg-white" />
        <div className="mt-8 space-y-2">
          {Array.from({ length: 5 }, (_, index) => (
            <div key={index} className="h-[56px] rounded-2xl bg-white" />
          ))}
        </div>
      </main>
    </div>
  );
}
