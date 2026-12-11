import type { Metadata } from "next";
import TeamPage from "@/components/site/team-page";

export const metadata: Metadata = {
  title: "خطوة | الفريق",
};

export default function Team() {
  return <TeamPage />;
}
