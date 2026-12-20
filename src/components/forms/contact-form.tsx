"use client";

import { useActionState, useState } from "react";
import { submitContactMessage } from "@/app/actions";
import { buttonClasses } from "@/components/ui";
import { Field, FormMessage, HoneypotField, Input, SubmitButton, Textarea } from "./fields";
import { useClientValidation } from "./use-client-validation";
import { contactSchema } from "@/lib/validation";
import type { FormState } from "@/lib/types";

const KEYS = ["name", "email", "message"];
const initial: FormState = { status: "idle" };

export function ContactForm() {
  const [round, setRound] = useState(0);
  return <Form key={round} onReset={() => setRound((r) => r + 1)} />;
}

function Form({ onReset }: { onReset: () => void }) {
  const [state, action] = useActionState(submitContactMessage, initial);
  const { errors, onSubmit, clear } = useClientValidation(contactSchema, KEYS);

  if (state.status === "success") {
    return (
      <div role="status" className="rounded-block border border-line bg-panel/70 p-8">
        <h2 className="text-2xl font-bold">Message sent</h2>
        <p className="mt-2 text-muted">Thanks for getting in touch. You will get a reply at the email address you entered.</p>
        <button type="button" onClick={onReset} className={`${buttonClasses("secondary", "sm")} mt-6`}>
          Send another message
        </button>
      </div>
    );
  }

  const errorFor = (k: string) => errors[k] ?? (state.status === "error" ? state.fieldErrors?.[k] : undefined);
  const value = (k: string) => (state.status === "error" ? state.values?.[k] ?? "" : "");

  return (
    <form action={action} onSubmit={onSubmit} noValidate className="relative space-y-6">
      <HoneypotField />
      {state.status === "error" && !state.fieldErrors ? <FormMessage state={state} /> : null}
      <div className="grid gap-6 sm:grid-cols-2">
        <Field id="contact-name" label="Your name" error={errorFor("name")}>
          {(aria) => (
            <Input {...aria} name="name" autoComplete="name" maxLength={100} required defaultValue={value("name")}
              onInput={() => clear("name")} />
          )}
        </Field>
        <Field id="contact-email" label="Email" error={errorFor("email")}>
          {(aria) => (
            <Input {...aria} name="email" type="email" autoComplete="email" inputMode="email" maxLength={254} required
              defaultValue={value("email")} onInput={() => clear("email")} />
          )}
        </Field>
      </div>
      <Field id="contact-message" label="Message" error={errorFor("message")}>
        {(aria) => (
          <Textarea {...aria} name="message" rows={6} maxLength={5000} required defaultValue={value("message")}
            onInput={() => clear("message")} />
        )}
      </Field>
      <SubmitButton pendingLabel="Sending message">Send message</SubmitButton>
    </form>
  );
}
