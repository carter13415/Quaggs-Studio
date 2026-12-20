"use client";

import { buttonClasses } from "@/components/ui";

export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div role="alert" className="max-w-xl">
      <h1 className="text-2xl font-bold">Something went wrong</h1>
      <p className="mt-3 text-sm text-muted">{error.message || "An unexpected error occurred."}</p>
      <button type="button" onClick={reset} className={`${buttonClasses("secondary", "sm")} mt-6`}>
        Try again
      </button>
    </div>
  );
}
