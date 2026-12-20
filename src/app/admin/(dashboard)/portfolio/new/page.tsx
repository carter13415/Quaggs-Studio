import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AdminHeader, AdminSkeleton } from "@/components/admin/admin-ui";
import { PortfolioForm } from "@/components/admin/forms";
import { requireAdmin } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Add project" };

async function Guarded() {
  await requireAdmin();
  return <PortfolioForm />;
}

export default function NewProjectPage() {
  return (
    <div className="max-w-2xl">
      <Link href="/admin/portfolio" className="mb-6 inline-block text-sm text-muted hover:text-fg">
        Back to portfolio
      </Link>
      <AdminHeader title="Add project" />
      <Suspense fallback={<AdminSkeleton />}>
        <Guarded />
      </Suspense>
    </div>
  );
}
