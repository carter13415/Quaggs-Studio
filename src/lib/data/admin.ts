import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createSessionClient } from "@/lib/supabase/server";

export type AdminSession = NonNullable<Awaited<ReturnType<typeof loadAdmin>>>;

/** Deduplicated per request, so the layout and page share one check. */
const loadAdmin = cache(async () => {
  const supabase = await createSessionClient();
  if (!supabase) return null;
  const { data: userData, error } = await supabase.auth.getUser();
  if (error || !userData.user) return null;
  const { data: isAdmin, error: rpcError } = await supabase.rpc("is_admin");
  if (rpcError || isAdmin !== true) return null;
  return { supabase, user: { id: userData.user.id, email: userData.user.email ?? "" } };
});

/** For admin pages: returns the verified admin session or redirects to login. */
export async function requireAdmin(): Promise<AdminSession> {
  const session = await loadAdmin();
  if (!session) redirect("/admin/login");
  return session;
}

/** For admin server actions: returns the session or null so the action can report it. */
export async function getAdminForAction(): Promise<AdminSession | null> {
  return loadAdmin();
}
