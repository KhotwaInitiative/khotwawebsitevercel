"use client";

import LanguageProvider, { useLanguage } from "./LanguageProvider";
import { usePathname } from "next/navigation";

function LayoutInner({ children }: { children: React.ReactNode }) {
  const { lang } = useLanguage();
  const pathname = usePathname();
  const isRegister = pathname === "/register" || pathname === "/register/";

  return (
    <div className={`${lang === "en" ? "font-inter" : "font-cairo"}${isRegister ? " new-identity" : ""}`}>
      {children}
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
