import "server-only";

import { isSupabaseConfigured, supabaseAdmin } from "@/lib/supabase-server";

const SETTING_KEY = "registration_open";

/**
 * Used until the team flips the switch in /admin for the first time, and whenever the setting cannot be read.
 * Closed by default, as on the previous live site, so a deploy never opens registration by itself.
 * Set NEXT_PUBLIC_REGISTRATION_OPEN=true in Vercel to make the default open.
 */
export const registrationOpenByDefault = process.env.NEXT_PUBLIC_REGISTRATION_OPEN === "true";

export type RegistrationState = { open: boolean; source: "team" | "default" };

/** The team's choice from /admin (site_settings table) wins. Otherwise the default applies. */
export async function getRegistrationState(): Promise<RegistrationState> {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabaseAdmin.from("site_settings").select("value").eq("key", SETTING_KEY).maybeSingle();
      if (!error && data && (data.value === "true" || data.value === "false")) {
        return { open: data.value === "true", source: "team" };
      }
    } catch (error) {
      console.error("Could not read the registration setting:", error);
    }
  }
  return { open: registrationOpenByDefault, source: "default" };
}

export async function getRegistrationOpen() {
  return (await getRegistrationState()).open;
}

export async function setRegistrationOpen(open: boolean) {
  const { error } = await supabaseAdmin
    .from("site_settings")
    .upsert({ key: SETTING_KEY, value: open ? "true" : "false", updated_at: new Date().toISOString() }, { onConflict: "key" });
  if (error) throw new Error(error.message);
}
