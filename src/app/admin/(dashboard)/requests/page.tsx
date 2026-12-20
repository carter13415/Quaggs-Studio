import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AdminHeader, AdminSkeleton, EmptyState, LoadError, StatusBadge } from "@/components/admin/admin-ui";
import { cx } from "@/components/ui";
import { requireAdmin } from "@/lib/data/admin";
import { BUDGET_LABELS, REQUEST_CATEGORY_OPTIONS, REQUEST_STATUSES, STATUS_LABELS } from "@/lib/constants";
import { formatDate, requestReference } from "@/lib/format";
import type { ProjectRequest, RequestStatus } from "@/lib/types";

export const metadata: Metadata = { title: "Requests" };

const CATEGORY = Object.fromEntries(REQUEST_CATEGORY_OPTIONS.map((o) => [o.value, o.label]));

async function RequestList({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { supabase } = await requireAdmin();
  const raw = (await searchParams).status;
  const status = REQUEST_STATUSES.includes(raw as RequestStatus) ? (raw as RequestStatus) : null;

  let query = supabase.from("project_requests").select("*").order("created_at", { ascending: false }).limit(500);
  if (status) query = query.eq("status", status);
  const { data, error } = await query;

  const filters: { href: string; label: string; active: boolean }[] = [
    { href: "/admin/requests", label: "All", active: status === null },
    ...REQUEST_STATUSES.map((s) => ({ href: `/admin/requests?status=${s}`, label: STATUS_LABELS[s], active: status === s })),
  ];

  return (
    <>
      <nav aria-label="Filter by status" className="mb-6 flex flex-wrap gap-2">
        {filters.map((f) => (
          <Link
            key={f.href}
            href={f.href}
            aria-current={f.active ? "page" : undefined}
            className={cx(
              "rounded-block border px-3 py-1.5 text-sm",
              f.active ? "border-accent bg-accent/15 text-fg" : "border-line-strong text-muted hover:text-fg",
            )}
          >
            {f.label}
          </Link>
        ))}
      </nav>
      {error ? (
        <LoadError message={`Could not load requests: ${error.message}`} />
      ) : (data ?? []).length === 0 ? (
        <EmptyState title={status ? `No ${STATUS_LABELS[status].toLowerCase()} requests` : "No requests yet"}>
          Requests submitted through the order form appear here.
        </EmptyState>
      ) : (
        <div className="overflow-x-auto rounded-block border border-line">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-line bg-panel/60 text-muted">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">Customer</th>
                <th scope="col" className="px-4 py-3 font-medium">Service</th>
                <th scope="col" className="px-4 py-3 font-medium">Budget</th>
                <th scope="col" className="px-4 py-3 font-medium">Received</th>
                <th scope="col" className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {(data as ProjectRequest[]).map((r) => (
                <tr key={r.id} className="hover:bg-panel/40">
                  <td className="px-4 py-3">
                    <Link href={`/admin/requests/${r.id}`} className="font-medium text-fg hover:text-accent-ink">
                      {r.customer_name}
                    </Link>
                    <div className="text-xs text-faint">{requestReference(r.id)} · {r.email}</div>
                  </td>
                  <td className="px-4 py-3 text-muted">{CATEGORY[r.category] ?? r.category}</td>
                  <td className="px-4 py-3 text-muted">{BUDGET_LABELS[r.budget_range] ?? r.budget_range}</td>
                  <td className="px-4 py-3 text-muted">{formatDate(r.created_at)}</td>
                  <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

export default function RequestsPage({ searchParams }: PageProps<"/admin/requests">) {
  return (
    <>
      <AdminHeader title="Project requests" description="Every request submitted through the order form, newest first." />
      <Suspense fallback={<AdminSkeleton />}>
        <RequestList searchParams={searchParams} />
      </Suspense>
    </>
  );
}
