"use client";

import { useState, type FormEvent } from "react";
import type { z } from "zod";
import { fieldErrors } from "@/lib/validation";

/**
 * Validates a form with the same schema the server uses before it is sent,
 * shows errors inline and moves focus to the first invalid field. The server
 * action still validates again, since client checks can be bypassed.
 */
export function useClientValidation(schema: z.ZodType, keys: string[]) {
  const [errors, setErrors] = useState<Record<string, string>>({});

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    const form = event.currentTarget;
    const data = new FormData(form);
    const values = Object.fromEntries(keys.map((k) => [k, String(data.get(k) ?? "")]));
    const result = schema.safeParse(values);
    if (result.success) {
      setErrors({});
      return;
    }
    event.preventDefault();
    const next = fieldErrors(result.error);
    setErrors(next);
    const first = keys.find((k) => next[k]);
    if (first) (form.elements.namedItem(first) as HTMLElement | null)?.focus();
  }

  function clear(key: string) {
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const { [key]: _removed, ...rest } = prev;
      void _removed;
      return rest;
    });
  }

  return { errors, onSubmit, clear };
}
