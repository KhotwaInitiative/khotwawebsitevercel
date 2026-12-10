import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "خطوة | معاينة الهوية الجديدة — Board Review",
  robots: { index: false, follow: false },
};

export default function PreviewLayout({ children }: { children: React.ReactNode }) {
  return children;
}
