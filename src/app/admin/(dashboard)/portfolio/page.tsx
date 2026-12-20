import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Plus, Trash2 } from "lucide-react";
import { AdminHeader, AdminSkeleton, EmptyState, LoadError } from "@/components/admin/admin-ui";
import { ConfirmButton } from "@/components/admin/forms";
import { Badge, ButtonLink } from "@/components/ui";
import { requireAdmin } from "@/lib/data/admin";
import { CATEGORY_LABELS, PROJECT_TYPE_LABELS } from "@/lib/constants";
import type { PortfolioProject } from "@/lib/types";
import { deletePortfolioProject } from "../../actions";

export const metadata: Metadata = { title: "Portfolio" };

async function PortfolioList() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("portfolio_projects")
    .select("*")
    .order("sort_order")
    .order("created_at", { ascending: false });
  if (error) return <LoadError message={`Could not load projects: ${error.message}`} />;
  const projects = (data ?? []) as PortfolioProject[];
  if (projects.length === 0) {
    return (
      <EmptyState title="No portfolio projects yet">
        Add your first project. Label it honestly as a client project, studio project or concept.
      </EmptyState>
    );
  }
  return (
    <ul className="divide-y divide-line border-y border-line">
      {projects.map((p) => (
        <li key={p.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <Link href={`/admin/portfolio/${p.id}`} className="font-medium hover:text-accent-ink">
              {p.title}
            </Link>
            <div className="mt-1.5 flex flex-wrap gap-2">
              <Badge tone="accent">{CATEGORY_LABELS[p.category]}</Badge>
              <Badge>{PROJECT_TYPE_LABELS[p.project_type]}</Badge>
              {p.featured ? <Badge>Featured</Badge> : null}
              {!p.published ? <Badge tone="warn">Unpublished</Badge> : null}
              {p.image_is_placeholder || !p.image_url ? <Badge tone="warn">Placeholder image</Badge> : null}
            </div>
          </div>
          <div className="flex shrink-0 gap-3">
            <ButtonLink href={`/admin/portfolio/${p.id}`} variant="secondary" size="sm">
              Edit
            </ButtonLink>
            <form action={deletePortfolioProject}>
              <input type="hidden" name="id" value={p.id} />
              <ConfirmButton message={`Delete "${p.title}"? This cannot be undone.`}>
                <Trash2 className="size-4" aria-hidden="true" /> Delete
              </ConfirmButton>
            </form>
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function PortfolioAdminPage() {
  return (
    <>
      <AdminHeader
        title="Portfolio"
        description="Projects shown on the portfolio page. Unpublished projects stay private."
        action={
          <ButtonLink href="/admin/portfolio/new" size="sm">
            <Plus className="size-4" aria-hidden="true" /> Add project
          </ButtonLink>
        }
      />
      <Suspense fallback={<AdminSkeleton />}>
        <PortfolioList />
      </Suspense>
    </>
  );
}
