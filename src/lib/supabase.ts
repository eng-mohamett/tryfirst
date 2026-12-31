import { createClient, SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;
let configurationError: string | null = null;

export function getSupabaseConfigError() {
  return configurationError;
}

export function getSupabase() {
  if (client) return client;

  const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

  if (!rawUrl || !key) {
    configurationError = "Supabase configuration is incomplete. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in your hosting environment, then redeploy.";
    return null;
  }

  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    configurationError = "Supabase URL is invalid. Check NEXT_PUBLIC_SUPABASE_URL in your hosting environment.";
    return null;
  }

  if (url.protocol !== "https:" || !url.hostname.endsWith(".supabase.co")) {
    configurationError = "Supabase URL must be a valid HTTPS Supabase project URL.";
    return null;
  }

  try {
    client = createClient(url.toString().replace(/\/$/, ""), key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
    configurationError = null;
    return client;
  } catch (error) {
    configurationError = error instanceof Error
      ? `Could not initialize Supabase: ${error.message}`
      : "Could not initialize Supabase. Check the project URL and publishable key.";
    return null;
  }
}
