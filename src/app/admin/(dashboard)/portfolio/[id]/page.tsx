import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import { AdminHeader, AdminSkeleton } from "@/components/admin/admin-ui";
import { PortfolioForm } from "@/components/admin/forms";
import { requireAdmin } from "@/lib/data/admin";
import type { PortfolioProject } from "@/lib/types";

export const metadata: Metadata = { title: "Edit project" };

async function EditProject({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("portfolio_projects").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(`Could not load the project: ${error.message}`);
  if (!data) notFound();
  const project = data as PortfolioProject;
  return (
    <>
      <AdminHeader title={project.title} />
      <PortfolioForm project={project} />
    </>
  );
}

export default function EditProjectPage({ params }: PageProps<"/admin/portfolio/[id]">) {
  return (
    <div className="max-w-2xl">
      <Link href="/admin/portfolio" className="mb-6 inline-block text-sm text-muted hover:text-fg">
        Back to portfolio
      </Link>
      <Suspense fallback={<AdminSkeleton />}>
        <EditProject params={params} />
      </Suspense>
    </div>
  );
}
