import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminHeader, AdminSkeleton, LoadError } from "@/components/admin/admin-ui";
import { SettingsForm } from "@/components/admin/forms";
import { requireAdmin } from "@/lib/data/admin";
import { DEFAULT_SETTINGS } from "@/lib/defaults";
import type { SiteSettings } from "@/lib/types";

export const metadata: Metadata = { title: "Settings" };

async function Settings() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("site_settings").select("*").eq("id", 1).maybeSingle();
  if (error) return <LoadError message={`Could not load settings: ${error.message}`} />;
  return <SettingsForm settings={{ ...DEFAULT_SETTINGS, ...((data ?? {}) as Partial<SiteSettings>) }} />;
}

export default function SettingsPage() {
  return (
    <div className="max-w-2xl">
      <AdminHeader title="Settings" description="Contact details and social links shown on the public site." />
      <Suspense fallback={<AdminSkeleton />}>
        <Settings />
      </Suspense>
    </div>
  );
}
