"use client";

import { useFormStatus } from "react-dom";
import { LoaderCircle } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { buttonClasses, cx } from "@/components/ui";
import type { FormState } from "@/lib/types";

const control =
  "w-full rounded-block border border-line-strong bg-panel px-3.5 py-2.5 text-fg placeholder:text-faint " +
  "transition-colors hover:border-faint focus:border-accent-ink focus:outline-none focus-visible:outline-none " +
  "aria-[invalid=true]:border-bad";

interface FieldProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  children: (aria: { id: string; "aria-describedby"?: string; "aria-invalid"?: boolean }) => ReactNode;
}

/** Label, control, hint and error wired together for screen readers. */
export function Field({ id, label, hint, error, optional, children }: FieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-fg">
        {label}
        {optional ? <span className="ml-1.5 font-normal text-faint">(optional)</span> : null}
      </label>
      {children({ id, "aria-describedby": describedBy, "aria-invalid": error ? true : undefined })}
      {hint ? (
        <p id={hintId} className="text-sm text-faint">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="text-sm text-bad">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cx(control, "h-11", className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea className={cx(control, "min-h-32 resize-y leading-relaxed", className)} {...props} />;
}

export function Select({ className, children, ...props }: ComponentProps<"select">) {
  return (
    <select className={cx(control, "h-11 appearance-none bg-[length:12px] bg-[right_14px_center] bg-no-repeat pr-10", className)}
      style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%23a59fb3' stroke-width='1.6' fill='none'/%3E%3C/svg%3E\")" }}
      {...props}>
      {children}
    </select>
  );
}

export function Checkbox({ label, hint, ...props }: ComponentProps<"input"> & { label: string; hint?: string }) {
  return (
    <label className="flex items-start gap-3 text-sm">
      <input type="checkbox" className="mt-0.5 size-4 accent-accent" {...props} />
      <span>
        <span className="font-medium text-fg">{label}</span>
        {hint ? <span className="block text-faint">{hint}</span> : null}
      </span>
    </label>
  );
}

export function SubmitButton({
  children,
  pendingLabel,
  variant = "primary",
  size = "md",
  className,
  pending: pendingOverride,
}: {
  children: ReactNode;
  pendingLabel: string;
  /** Pass when the form is submitted manually instead of through the action prop. */
  pending?: boolean;
  variant?: "primary" | "secondary" | "danger";
  size?: "md" | "sm";
  className?: string;
}) {
  const status = useFormStatus();
  const pending = pendingOverride ?? status.pending;
  return (
    <button type="submit" disabled={pending} aria-disabled={pending} className={cx(buttonClasses(variant, size), className)}>
      {pending ? (
        <>
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
          {pendingLabel}
        </>
      ) : (
        children
      )}
    </button>
  );
}

export function FormMessage({ state }: { state: FormState }) {
  if (state.status === "idle") return null;
  if (state.status === "error") {
    return (
      <p role="alert" className="rounded-block border border-bad/40 bg-bad/10 px-4 py-3 text-sm text-bad">
        {state.message}
      </p>
    );
  }
  if (!state.message) return null;
  return (
    <p role="status" className="rounded-block border border-ok/40 bg-ok/10 px-4 py-3 text-sm text-ok">
      {state.message}
    </p>
  );
}

/** Invisible field that catches bots; hidden from people and assistive tech. */
export function HoneypotField() {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label>
        Leave this empty
        <input type="text" name="company_website" tabIndex={-1} autoComplete="off" defaultValue="" />
      </label>
    </div>
  );
}

export function errorFor(state: FormState, key: string): string | undefined {
  return state.status === "error" ? state.fieldErrors?.[key] : undefined;
}
