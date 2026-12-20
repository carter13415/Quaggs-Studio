import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AdminHeader, AdminSkeleton, EmptyState, LoadError, StatusBadge } from "@/components/admin/admin-ui";
import { requireAdmin } from "@/lib/data/admin";
import { CATEGORY_LABELS, REQUEST_STATUSES, STATUS_LABELS } from "@/lib/constants";
import { formatDate, requestReference } from "@/lib/format";
import type { CategorySlug, RequestStatus } from "@/lib/types";

export const metadata: Metadata = { title: "Overview" };

function daysAgo(days: number): number {
  return Date.now() - days * 24 * 60 * 60 * 1000;
}

type Row = { id: string; created_at: string; customer_name: string; category: CategorySlug | "not_sure"; status: RequestStatus };

async function Overview() {
  const { supabase } = await requireAdmin();
  const [requests, unread, portfolio] = await Promise.all([
    supabase.from("project_requests").select("id, created_at, customer_name, category, status").order("created_at", { ascending: false }).limit(5000),
    supabase.from("contact_messages").select("id", { count: "exact", head: true }).eq("is_read", false),
    supabase.from("portfolio_projects").select("id", { count: "exact", head: true }).eq("published", true),
  ]);
  if (requests.error) return <LoadError message={`Could not load requests: ${requests.error.message}`} />;

  const rows = (requests.data ?? []) as Row[];
  const byStatus = Object.fromEntries(REQUEST_STATUSES.map((s) => [s, rows.filter((r) => r.status === s).length])) as Record<RequestStatus, number>;
  const since = daysAgo(30);
  const last30 = rows.filter((r) => Date.parse(r.created_at) >= since).length;
  const byCategory = (["minecraft", "roblox", "graphics", "not_sure"] as const).map((c) => ({
    label: c === "not_sure" ? "Not sure" : CATEGORY_LABELS[c],
    count: rows.filter((r) => r.category === c).length,
  }));
  const max = Math.max(1, ...byCategory.map((c) => c.count));

  const tiles = [
    { label: "Total requests", value: rows.length },
    { label: "New, not yet reviewed", value: byStatus.new },
    { label: "Active (accepted or in progress)", value: byStatus.accepted + byStatus.in_progress },
    { label: "Completed", value: byStatus.completed },
    { label: "Declined", value: byStatus.declined },
    { label: "Requests in the last 30 days", value: last30 },
    { label: "Unread messages", value: unread.count ?? 0 },
    { label: "Published portfolio projects", value: portfolio.count ?? 0 },
  ];

  return (
    <>
      <AdminHeader title="Overview" description="All figures are counted from the requests, messages and projects stored in the database." />
      <dl className="grid gap-px overflow-hidden rounded-block border border-line bg-line sm:grid-cols-2 xl:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.label} className="bg-ink p-5">
            <dt className="text-sm text-muted">{t.label}</dt>
            <dd className="mt-2 font-display text-3xl font-bold">{t.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-10 grid gap-10 xl:grid-cols-2">
        <section>
          <h2 className="text-xl font-semibold">Requests by status</h2>
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {REQUEST_STATUSES.map((s) => (
              <li key={s}>
                <Link href={`/admin/requests?status=${s}`} className="flex items-center justify-between py-3 text-sm hover:text-fg">
                  <StatusBadge status={s} />
                  <span className="font-display text-base font-semibold">{byStatus[s]}</span>
                  <span className="sr-only">{STATUS_LABELS[s]} requests</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="text-xl font-semibold">Requests by service</h2>
          <ul className="mt-4 space-y-4">
            {byCategory.map((c) => (
              <li key={c.label}>
                <div className="flex justify-between text-sm">
                  <span className="text-muted">{c.label}</span>
                  <span className="font-semibold">{c.count}</span>
                </div>
                <div className="mt-1.5 h-2 rounded-block bg-panel-2" aria-hidden="true">
                  <div className="h-2 rounded-block bg-accent" style={{ width: `${(c.count / max) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="mt-12">
        <div className="flex items-end justify-between">
          <h2 className="text-xl font-semibold">Latest requests</h2>
          <Link href="/admin/requests" className="text-sm text-accent-ink hover:text-fg">
            All requests
          </Link>
        </div>
        {rows.length === 0 ? (
          <div className="mt-4">
            <EmptyState title="No requests yet">New project requests from the order form will show up here.</EmptyState>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {rows.slice(0, 5).map((r) => (
              <li key={r.id}>
                <Link href={`/admin/requests/${r.id}`} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm hover:bg-panel/50">
                  <span className="font-medium">{r.customer_name}</span>
                  <span className="text-faint">{requestReference(r.id)} · {formatDate(r.created_at)}</span>
                  <StatusBadge status={r.status} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

export default function AdminOverviewPage() {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <Overview />
    </Suspense>
  );
}
