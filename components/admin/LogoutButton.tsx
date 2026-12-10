"use client";

import { useRouter } from "next/navigation";

export default function LogoutButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={async () => {
        await fetch("/api/admin/logout", { method: "POST" });
        router.refresh();
      }}
      className="px-5 py-2 text-sm font-semibold rounded-full border-2 border-white/30 text-white transition hover:bg-white hover:text-brand"
    >
      خروج
    </button>
  );
}
