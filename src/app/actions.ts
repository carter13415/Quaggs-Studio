"use server";

import { createPublicClient } from "@/lib/supabase/public";
import { contactSchema, fieldErrors, formToObject, projectRequestSchema } from "@/lib/validation";
import { requestReference } from "@/lib/format";
import type { FormState } from "@/lib/types";

const NOT_CONNECTED =
  "Online requests are not connected yet. Please use the contact details on the Contact page instead.";

/** Hidden field that people never fill in; bots usually do. */
function isBot(formData: FormData): boolean {
  const trap = formData.get("company_website");
  return typeof trap === "string" && trap.trim() !== "";
}

export async function submitProjectRequest(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = formToObject(formData, [
    "customer_name",
    "email",
    "category",
    "description",
    "budget_range",
    "desired_date",
    "reference_links",
  ]);
  const parsed = projectRequestSchema.safeParse(values);
  if (!parsed.success) {
    return { status: "error", message: "Some fields need attention.", fieldErrors: fieldErrors(parsed.error), values };
  }

  const id = crypto.randomUUID();
  if (isBot(formData)) return { status: "success", reference: requestReference(id) };

  const supabase = createPublicClient();
  if (!supabase) return { status: "error", message: NOT_CONNECTED, values };

  const { error } = await supabase.from("project_requests").insert({ id, ...parsed.data });
  if (error) {
    console.error("project_requests insert failed:", error.message);
    return { status: "error", message: "Your request could not be saved. Please try again in a few minutes.", values };
  }
  return { status: "success", reference: requestReference(id) };
}

export async function submitContactMessage(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = formToObject(formData, ["name", "email", "message"]);
  const parsed = contactSchema.safeParse(values);
  if (!parsed.success) {
    return { status: "error", message: "Some fields need attention.", fieldErrors: fieldErrors(parsed.error), values };
  }
  if (isBot(formData)) return { status: "success" };

  const supabase = createPublicClient();
  if (!supabase) {
    return {
      status: "error",
      message: "The contact form is not connected yet. Please reach out through the links on this page.",
      values,
    };
  }

  const { error } = await supabase.from("contact_messages").insert(parsed.data);
  if (error) {
    console.error("contact_messages insert failed:", error.message);
    return { status: "error", message: "Your message could not be sent. Please try again in a few minutes.", values };
  }
  return { status: "success" };
}
