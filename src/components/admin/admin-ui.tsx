import type { ReactNode } from "react";
import { cx } from "@/components/ui";
import { STATUS_LABELS } from "@/lib/constants";
import type { RequestStatus } from "@/lib/types";

export function AdminHeader({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-3xl font-bold">{title}</h1>
        {description ? <p className="mt-2 max-w-2xl text-sm text-muted">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}

const STATUS_TONES: Record<RequestStatus, string> = {
  new: "border-accent/60 text-accent-ink",
  reviewing: "border-warn/50 text-warn",
  accepted: "border-ok/40 text-ok",
  in_progress: "border-ok/60 text-ok",
  completed: "border-line-strong text-muted",
  declined: "border-bad/40 text-bad",
};

export function StatusBadge({ status }: { status: RequestStatus }) {
  return (
    <span className={cx("inline-flex whitespace-nowrap rounded-block border px-2 py-0.5 text-xs font-medium", STATUS_TONES[status])}>
      {STATUS_LABELS[status]}
    </span>
  );
}

export function AdminSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="space-y-4">
      <div className="h-9 w-56 animate-pulse rounded-block bg-panel" />
      <div className="h-4 w-80 max-w-full animate-pulse rounded-block bg-panel" />
      <div className="mt-8 h-64 animate-pulse rounded-block bg-panel" />
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-block border border-dashed border-line-strong px-6 py-12 text-center">
      <p className="font-display text-lg font-semibold">{title}</p>
      {children ? <div className="mx-auto mt-2 max-w-md text-sm text-muted">{children}</div> : null}
    </div>
  );
}

export function LoadError({ message }: { message: string }) {
  return (
    <p role="alert" className="rounded-block border border-bad/40 bg-bad/10 px-4 py-3 text-sm text-bad">
      {message}
    </p>
  );
}
