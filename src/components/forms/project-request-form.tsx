"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useActionState, useEffect, useRef, useState } from "react";
import { CircleCheck } from "lucide-react";
import { submitProjectRequest } from "@/app/actions";
import { ButtonLink, buttonClasses } from "@/components/ui";
import { Field, FormMessage, HoneypotField, Input, Select, SubmitButton, Textarea } from "./fields";
import { useClientValidation } from "./use-client-validation";
import { BUDGET_OPTIONS, REQUEST_CATEGORY_OPTIONS } from "@/lib/constants";
import { projectRequestSchema } from "@/lib/validation";
import type { FormState } from "@/lib/types";

const KEYS = ["customer_name", "email", "category", "description", "budget_range", "desired_date", "reference_links"];
const initial: FormState = { status: "idle" };

function todayIso() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export function ProjectRequestForm() {
  // Remounting with a new key resets the form after a successful submission.
  const [round, setRound] = useState(0);
  return <RequestForm key={round} onReset={() => setRound((r) => r + 1)} />;
}

function RequestForm({ onReset }: { onReset: () => void }) {
  const params = useSearchParams();
  const preset = REQUEST_CATEGORY_OPTIONS.some((o) => o.value === params.get("category")) ? params.get("category")! : "";
  const [state, action] = useActionState(submitProjectRequest, initial);
  const { errors: clientErrors, onSubmit, clear } = useClientValidation(projectRequestSchema, KEYS);
  // This form only renders in the browser (useSearchParams under Suspense), so the local date is safe here.
  const [minDate] = useState(todayIso);
  const confirmationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state.status === "success") confirmationRef.current?.focus();
  }, [state.status]);

  if (state.status === "success") {
    return (
      <div ref={confirmationRef} tabIndex={-1} className="rounded-block border border-line bg-panel/70 p-8 focus:outline-none sm:p-10">
        <CircleCheck className="size-8 text-ok" aria-hidden="true" />
        <h2 className="mt-5 text-3xl font-bold">Request received</h2>
        <p className="mt-3 max-w-xl text-muted">
          Thanks for sending the details. Your request has been saved and will be reviewed. You will get a reply by email with
          any questions and a fixed quote. No work starts and nothing is charged until you accept that quote.
        </p>
        {state.reference ? (
          <p className="mt-6 text-sm text-muted">
            Your reference: <span className="font-display text-base font-semibold text-fg">{state.reference}</span>
          </p>
        ) : null}
        <h3 className="mt-8 font-display text-lg font-semibold">What happens next</h3>
        <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-muted">
          <li>Your request is reviewed, usually within a couple of days.</li>
          <li>You receive questions or a quote with an estimated timeline.</li>
          <li>If you accept, work begins and you get progress updates.</li>
        </ol>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/">Back to home</ButtonLink>
          <button type="button" onClick={onReset} className={buttonClasses("secondary")}>
            Send another request
          </button>
        </div>
      </div>
    );
  }

  const errorFor = (key: string) =>
    clientErrors[key] ?? (state.status === "error" ? state.fieldErrors?.[key] : undefined);
  const value = (key: string, fallback = "") => (state.status === "error" ? state.values?.[key] ?? fallback : fallback);
  const clearOnInput = (key: string) => () => clear(key);

  return (
    <form action={action} onSubmit={onSubmit} noValidate className="relative space-y-6" aria-describedby="request-form-note">
      <HoneypotField />
      {state.status === "error" && !state.fieldErrors ? <FormMessage state={state} /> : null}
      {Object.keys(clientErrors).length > 0 || (state.status === "error" && state.fieldErrors) ? (
        <p role="alert" className="rounded-block border border-bad/40 bg-bad/10 px-4 py-3 text-sm text-bad">
          Some fields need attention. Check the messages below each field.
        </p>
      ) : null}

      <div className="grid gap-6 sm:grid-cols-2">
        <Field id="customer_name" label="Your name" error={errorFor("customer_name")}>
          {(aria) => (
            <Input {...aria} name="customer_name" autoComplete="name" maxLength={100} required
              defaultValue={value("customer_name")} onInput={clearOnInput("customer_name")} />
          )}
        </Field>
        <Field id="email" label="Contact email" hint="Your quote and updates are sent here." error={errorFor("email")}>
          {(aria) => (
            <Input {...aria} name="email" type="email" autoComplete="email" inputMode="email" maxLength={254} required
              defaultValue={value("email")} onInput={clearOnInput("email")} />
          )}
        </Field>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field id="category" label="Service category" error={errorFor("category")}>
          {(aria) => (
            <Select {...aria} name="category" required defaultValue={value("category", preset)} onChange={clearOnInput("category")}>
              <option value="" disabled>
                Choose a service
              </option>
              {REQUEST_CATEGORY_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field id="budget_range" label="Budget range" error={errorFor("budget_range")}>
          {(aria) => (
            <Select {...aria} name="budget_range" required defaultValue={value("budget_range")} onChange={clearOnInput("budget_range")}>
              <option value="" disabled>
                Choose a range
              </option>
              {BUDGET_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
          )}
        </Field>
      </div>

      <Field
        id="description"
        label="Project description"
        hint="What do you need, your Minecraft version and server software, and anything that is already set up."
        error={errorFor("description")}
      >
        {(aria) => (
          <Textarea {...aria} name="description" rows={7} minLength={20} maxLength={5000} required
            defaultValue={value("description")} onInput={clearOnInput("description")} />
        )}
      </Field>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field
          id="desired_date"
          label="Desired completion date"
          optional
          hint="A target, not a guaranteed deadline. Timing is confirmed in your quote."
          error={errorFor("desired_date")}
        >
          {(aria) => (
            <Input {...aria} name="desired_date" type="date" min={minDate}
              defaultValue={value("desired_date")} onInput={clearOnInput("desired_date")} />
          )}
        </Field>
        <Field
          id="reference_links"
          label="Reference links"
          optional
          hint="One link per line: examples, skin references, screenshots or your server page."
          error={errorFor("reference_links")}
        >
          {(aria) => (
            <Textarea {...aria} name="reference_links" rows={3} maxLength={2000} className="min-h-24"
              placeholder="https://" defaultValue={value("reference_links")} onInput={clearOnInput("reference_links")} />
          )}
        </Field>
      </div>

      <div className="flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p id="request-form-note" className="max-w-md text-sm text-faint">
          Only the details above are stored, and they are used to reply to your request. See the{" "}
          <Link href="/pricing" className="text-accent-ink underline-offset-4 hover:underline">
            pricing and policies
          </Link>
          .
        </p>
        <SubmitButton pendingLabel="Sending request">Send request</SubmitButton>
      </div>
    </form>
  );
}
