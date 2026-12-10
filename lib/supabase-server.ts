import "server-only";

import { createClient } from "@supabase/supabase-js";

const envUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const envSecretKey = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

/** False when the Supabase environment variables are missing, so routes can answer clearly instead of failing obscurely. */
export const isSupabaseConfigured = Boolean(envUrl && envSecretKey);

const supabaseUrl = envUrl || "https://placeholder.supabase.co";
const supabaseSecretKey = envSecretKey || "placeholder-key";

export const supabaseAdmin = createClient(supabaseUrl, supabaseSecretKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});
