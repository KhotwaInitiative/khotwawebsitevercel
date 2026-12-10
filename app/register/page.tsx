import RegisterForm from "./RegisterForm";
import { getRegistrationOpen } from "@/lib/registration-status";

// Read the open or closed state on every visit, so the team's switch in /admin applies at once.
export const dynamic = "force-dynamic";

export default async function RegisterPage() {
  return <RegisterForm isRegistrationOpen={await getRegistrationOpen()} />;
}
