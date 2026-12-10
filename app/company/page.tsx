import type { Metadata } from "next";
import CompanyForm from "@/components/site/company-form";

export const metadata: Metadata = {
  title: "خطوة | للشركات",
};

export default function CompanyPage() {
  return <CompanyForm />;
}
