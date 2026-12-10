"use client";

import LanguageProvider, { useLanguage } from "./LanguageProvider";
import { usePathname } from "next/navigation";
import Image from "next/image";
import Splash from "./site/Splash";

function LayoutInner({ children }: { children: React.ReactNode }) {
  const { lang } = useLanguage();
  const pathname = usePathname();
  const isRegister = /^\/(register|admin)\/?$/.test(pathname || "");
  // The loading screen plays on first load and again each time the visitor moves to another page. The team's admin panel stays instant.
  const showSplash = !(pathname || "").startsWith("/admin");

  return (
    <div className={`${lang === "en" ? "font-inter" : "font-cairo"}${isRegister ? " new-identity" : ""}`}>
      {showSplash && <Splash key={pathname} />}
      {children}
      {/* Khotwa is an initiative of the AI Club: its logo sits in the bottom corner of every page. The homepage carries it in its own footer. */}
      {pathname !== "/" && (
        <div className="bg-white border-t border-[#0c263b1a]">
          <div className="max-w-6xl mx-auto px-5 py-4 flex items-center justify-between gap-4 text-xs text-[#0c263b]/70">
            <span>{lang === "en" ? "© 2026 Khotwa Initiative" : "© 2026 مبادرة خطوة"}</span>
            <span className="inline-flex items-center gap-3">
              {lang === "en" ? "An initiative of" : "إحدى مبادرات"}
              <Image
                src="/preview/brand/ai-club-ink.png"
                alt={lang === "en" ? "Artificial Intelligence Club, King Saud University" : "نادي الذكاء الاصطناعي بجامعة الملك سعود"}
                width={480}
                height={117}
                className="h-9 w-auto"
              />
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <LanguageProvider>
      <LayoutInner>{children}</LayoutInner>
    </LanguageProvider>
  );
}
