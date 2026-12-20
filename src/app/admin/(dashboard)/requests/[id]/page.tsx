import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import { Trash2 } from "lucide-react";
import { AdminSkeleton, StatusBadge } from "@/components/admin/admin-ui";
import { ConfirmButton, RequestUpdateForm } from "@/components/admin/forms";
import { requireAdmin } from "@/lib/data/admin";
import { BUDGET_LABELS, REQUEST_CATEGORY_OPTIONS } from "@/lib/constants";
import { formatDate, formatDateTime, requestReference } from "@/lib/format";
import type { ProjectRequest } from "@/lib/types";
import { deleteRequest } from "../../../actions";

export const metadata: Metadata = { title: "Request" };

const CATEGORY = Object.fromEntries(REQUEST_CATEGORY_OPTIONS.map((o) => [o.value, o.label]));

async function RequestDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("project_requests").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(`Could not load the request: ${error.message}`);
  if (!data) notFound();
  const r = data as ProjectRequest;
  const links = r.reference_links?.split(/[\s,]+/).filter(Boolean) ?? [];

  return (
    <>
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm text-faint">{requestReference(r.id)}</p>
          <h1 className="mt-1 text-3xl font-bold">{r.customer_name}</h1>
          <p className="mt-2 text-sm text-muted">Received {formatDateTime(r.created_at)}</p>
        </div>
        <StatusBadge status={r.status} />
      </div>
      <div className="grid gap-10 xl:grid-cols-[1.5fr_1fr]">
        <div className="space-y-8">
          <dl className="grid gap-x-8 gap-y-5 rounded-block border border-line p-6 sm:grid-cols-2">
            <div>
              <dt className="text-sm text-faint">Email</dt>
              <dd className="mt-1 break-all"><a href={`mailto:${r.email}`} className="text-accent-ink hover:text-fg">{r.email}</a></dd>
            </div>
            <div>
              <dt className="text-sm text-faint">Service</dt>
              <dd className="mt-1">{CATEGORY[r.category] ?? r.category}</dd>
            </div>
            <div>
              <dt className="text-sm text-faint">Budget range</dt>
              <dd className="mt-1">{BUDGET_LABELS[r.budget_range] ?? r.budget_range}</dd>
            </div>
            <div>
              <dt className="text-sm text-faint">Desired completion</dt>
              <dd className="mt-1">{r.desired_date ? formatDate(`${r.desired_date}T12:00:00Z`) : "Not specified"}</dd>
            </div>
          </dl>
          <section>
            <h2 className="text-lg font-semibold">Project description</h2>
            <p className="mt-3 whitespace-pre-wrap text-muted">{r.description}</p>
          </section>
          <section>
            <h2 className="text-lg font-semibold">Reference links</h2>
            {links.length > 0 ? (
              <ul className="mt-3 space-y-1.5 text-sm">
                {links.map((l) => (
                  <li key={l} className="break-all">
                    <a href={l} target="_blank" rel="noopener noreferrer nofollow" className="text-accent-ink hover:text-fg">{l}</a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-faint">None provided.</p>
            )}
          </section>
        </div>
        <aside className="space-y-8">
          <section className="rounded-block border border-line bg-panel/50 p-6">
            <h2 className="mb-5 text-lg font-semibold">Update request</h2>
            <RequestUpdateForm request={r} />
          </section>
          <form action={deleteRequest}>
            <input type="hidden" name="id" value={r.id} />
            <ConfirmButton message={`Delete the request from ${r.customer_name}? This cannot be undone.`}>
              <Trash2 className="size-4" aria-hidden="true" /> Delete request
            </ConfirmButton>
          </form>
        </aside>
      </div>
    </>
  );
}

export default function RequestDetailPage({ params }: PageProps<"/admin/requests/[id]">) {
  return (
    <>
      <Link href="/admin/requests" className="mb-6 inline-block text-sm text-muted hover:text-fg">
        Back to requests
      </Link>
      <Suspense fallback={<AdminSkeleton />}>
        <RequestDetail params={params} />
      </Suspense>
    </>
  );
}
