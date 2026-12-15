import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Service-role client for server-only tables (gift codes). RLS is enabled
// with no policies on those tables, so this is the only way in — never
// import this from a client component. The key is not NEXT_PUBLIC, so it
// cannot be bundled into browser code; the runtime check makes misuse loud.
export function getServiceSupabase(): SupabaseClient | null {
  if (typeof window !== "undefined") {
    throw new Error("The service-role client is server-only.");
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) return null;

  return createClient(url, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
