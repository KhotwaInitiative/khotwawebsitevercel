import "server-only";

import { revalidateTag, unstable_cache } from "next/cache";

import { isSupabaseConfigured, supabaseAdmin } from "@/lib/supabase-server";

const SETTING_KEY = "registration_open";

/**
 * Used until the team flips the switch in /admin for the first time, and whenever the setting cannot be read.
 * Closed by default, as on the previous live site, so a deploy never opens registration by itself.
 * Set NEXT_PUBLIC_REGISTRATION_OPEN=true in Vercel to make the default open.
 */
export const registrationOpenByDefault = process.env.NEXT_PUBLIC_REGISTRATION_OPEN === "true";

export type RegistrationState = { open: boolean; source: "team" | "default" };

const CACHE_TAG = "registration-open";

/**
 * Reads the team's choice, or null when none is saved. Gives up after 1.5 seconds so a slow database never holds a page.
 * Throws when the database does not answer: a failed refresh then keeps the last saved choice instead of showing "closed".
 */
async function readSetting(): Promise<"true" | "false" | null> {
  const { data, error } = await supabaseAdmin
    .from("site_settings")
    .select("value")
    .eq("key", SETTING_KEY)
    .abortSignal(AbortSignal.timeout(1500))
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data && (data.value === "true" || data.value === "false") ? data.value : null;
}

/** The answer is remembered for 30 seconds, so the form page does not wait on the database for every visitor. Saving in /admin clears it at once. */
const readSettingCached = unstable_cache(readSetting, [CACHE_TAG], { revalidate: 30, tags: [CACHE_TAG] });

/** The team's choice from /admin (site_settings table) wins. Otherwise the default applies. */
export async function getRegistrationState(): Promise<RegistrationState> {
  if (isSupabaseConfigured) {
    try {
      const value = await readSettingCached();
      if (value) return { open: value === "true", source: "team" };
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
  revalidateTag(CACHE_TAG);
}
