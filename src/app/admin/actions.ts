"use server";

import { redirect } from "next/navigation";
import { refresh, updateTag } from "next/cache";
import { z } from "zod";
import { createSessionClient } from "@/lib/supabase/server";
import { getAdminForAction } from "@/lib/data/admin";
import { TAGS } from "@/lib/data/public";
import {
  categorySchema,
  faqSchema,
  fieldErrors,
  formToObject,
  portfolioSchema,
  priceItemSchema,
  requestUpdateSchema,
  settingsSchema,
} from "@/lib/validation";
import type { FormState } from "@/lib/types";

const NOT_AUTHORIZED: FormState = { status: "error", message: "Your admin session has ended. Sign in again." };
const uuid = z.string().uuid();

function dbError(context: string, message: string): FormState {
  console.error(`${context}:`, message);
  return { status: "error", message: `${context}. The database said: ${message}` };
}

// ---- Authentication --------------------------------------------------------

/** Turns a Supabase sign-in error code into a message that says what to fix. */
function signInErrorMessage(code: string | undefined): string {
  switch (code) {
    case "email_not_confirmed":
      return "This email has not been confirmed. In Supabase, confirm the user under Authentication > Users, then sign in again.";
    case "over_request_rate_limit":
      return "Too many sign-in attempts. Wait a few minutes and try again.";
    case "user_banned":
      return "This account is blocked in Supabase.";
    case "invalid_credentials":
      return "Email or password is incorrect.";
    default:
      console.error("Sign-in failed with code:", code);
      return "Sign-in failed. Check your email and password and try again.";
  }
}

export async function signIn(_prev: FormState, formData: FormData): Promise<FormState> {
  const { email, password } = formToObject(formData, ["email", "password"]);
  if (!email.trim() || !password) {
    return { status: "error", message: "Enter your email and password." };
  }
  const supabase = await createSessionClient();
  if (!supabase) {
    return { status: "error", message: "Supabase is not configured. Add the keys from the README to .env.local." };
  }

  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  if (error) return { status: "error", message: signInErrorMessage(error.code) };

  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (isAdmin !== true) {
    await supabase.auth.signOut();
    return { status: "error", message: "This account does not have admin access." };
  }
  redirect("/admin");
}

export async function signOut(): Promise<void> {
  const supabase = await createSessionClient();
  if (supabase) await supabase.auth.signOut();
  redirect("/admin/login");
}

// ---- Project requests and messages ----------------------------------------

export async function updateRequest(_prev: FormState, formData: FormData): Promise<FormState> {
  const admin = await getAdminForAction();
  if (!admin) return NOT_AUTHORIZED;
  const parsed = requestUpdateSchema.safeParse(formToObject(formData, ["id", "status", "admin_notes"]));
  if (!parsed.success) return { status: "error", message: "Check the form.", fieldErrors: fieldErrors(parsed.error) };

  const { id, ...changes } = parsed.data;
  const { error } = await admin.supabase.from("project_requests").update(changes).eq("id", id);
  if (error) return dbError("Could not update the request", error.message);
  refresh();
  return { status: "success", message: "Request updated." };
}

export async function deleteRequest(formData: FormData): Promise<void> {
  const admin = await getAdminForAction();
  const id = uuid.safeParse(formData.get("id"));
  if (!admin || !id.success) return;
  const { error } = await admin.supabase.from("project_requests").delete().eq("id", id.data);
  if (error) throw new Error(`Could not delete the request: ${error.message}`);
  redirect("/admin/requests");
}

export async function setMessageRead(formData: FormData): Promise<void> {
  const admin = await getAdminForAction();
  const id = uuid.safeParse(formData.get("id"));
  if (!admin || !id.success) return;
  const isRead = formData.get("is_read") === "true";
  const { error } = await admin.supabase.from("contact_messages").update({ is_read: isRead }).eq("id", id.data);
  if (error) throw new Error(`Could not update the message: ${error.message}`);
  refresh();
}

export async function deleteMessage(formData: FormData): Promise<void> {
  const admin = await getAdminForAction();
  const id = uuid.safeParse(formData.get("id"));
  if (!admin || !id.success) return;
  const { error } = await admin.supabase.from("contact_messages").delete().eq("id", id.data);
  if (error) throw new Error(`Could not delete the message: ${error.message}`);
  refresh();
}

// ---- Services and prices ---------------------------------------------------

export async function saveCategory(_prev: FormState, formData: FormData): Promise<FormState> {
  const admin = await getAdminForAction();
  if (!admin) return NOT_AUTHORIZED;
  const parsed = categorySchema.safeParse(
    formToObject(formData, ["slug", "title", "summary", "description", "features", "delivery_estimate"]),
  );
  if (!parsed.success) return { status: "error", message: "Check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };

  const { slug, ...changes } = parsed.data;
  const { error } = await admin.supabase.from("service_categories").update(changes).eq("slug", slug);
  if (error) return dbError("Could not save the service", error.message);
  updateTag(TAGS.services);
  return { status: "success", message: "Service saved." };
}

export async function savePriceItem(_prev: FormState, formData: FormData): Promise<FormState> {
  const admin = await getAdminForAction();
  if (!admin) return NOT_AUTHORIZED;
  const parsed = priceItemSchema.safeParse(
    formToObject(formData, ["id", "category_slug", "name", "price", "open_ended", "note", "sort_order"]),
  );
  if (!parsed.success) return { status: "error", message: "Check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };

  const { id, price, ...rest } = parsed.data;
  const row = { ...rest, price_cents: price };
  const { error } = id
    ? await admin.supabase.from("price_items").update(row).eq("id", id)
    : await admin.supabase.from("price_items").insert(row);
  if (error) return dbError("Could not save the price", error.message);
  updateTag(TAGS.services);
  return { status: "success", message: id ? "Price saved." : "Price added." };
}

export async function deletePriceItem(formData: FormData): Promise<void> {
  const admin = await getAdminForAction();
  const id = uuid.safeParse(formData.get("id"));
  if (!admin || !id.success) return;
  const { error } = await admin.supabase.from("price_items").delete().eq("id", id.data);
  if (error) throw new Error(`Could not delete the price: ${error.message}`);
  updateTag(TAGS.services);
}

// ---- Portfolio -------------------------------------------------------------

export async function savePortfolioProject(_prev: FormState, formData: FormData): Promise<FormState> {
  const admin = await getAdminForAction();
  if (!admin) return NOT_AUTHORIZED;
  const parsed = portfolioSchema.safeParse(
    formToObject(formData, [
      "id",
      "title",
      "description",
      "category",
      "technologies",
      "image_url",
      "image_is_placeholder",
      "project_type",
      "featured",
      "published",
      "sort_order",
    ]),
  );
  if (!parsed.success) return { status: "error", message: "Check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };

  const { id, ...row } = parsed.data;
  const { error } = id
    ? await admin.supabase.from("portfolio_projects").update(row).eq("id", id)
    : await admin.supabase.from("portfolio_projects").insert(row);
  if (error) return dbError("Could not save the project", error.message);
  updateTag(TAGS.portfolio);
  if (!id) redirect("/admin/portfolio");
  return { status: "success", message: "Project saved." };
}

export async function deletePortfolioProject(formData: FormData): Promise<void> {
  const admin = await getAdminForAction();
  const id = uuid.safeParse(formData.get("id"));
  if (!admin || !id.success) return;
  const { error } = await admin.supabase.from("portfolio_projects").delete().eq("id", id.data);
  if (error) throw new Error(`Could not delete the project: ${error.message}`);
  updateTag(TAGS.portfolio);
}

// ---- FAQs ------------------------------------------------------------------

export async function saveFaq(_prev: FormState, formData: FormData): Promise<FormState> {
  const admin = await getAdminForAction();
  if (!admin) return NOT_AUTHORIZED;
  const parsed = faqSchema.safeParse(formToObject(formData, ["id", "question", "answer", "published", "sort_order"]));
  if (!parsed.success) return { status: "error", message: "Check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };

  const { id, ...row } = parsed.data;
  const { error } = id
    ? await admin.supabase.from("faqs").update(row).eq("id", id)
    : await admin.supabase.from("faqs").insert(row);
  if (error) return dbError("Could not save the FAQ", error.message);
  updateTag(TAGS.faqs);
  return { status: "success", message: id ? "FAQ saved." : "FAQ added." };
}

export async function deleteFaq(formData: FormData): Promise<void> {
  const admin = await getAdminForAction();
  const id = uuid.safeParse(formData.get("id"));
  if (!admin || !id.success) return;
  const { error } = await admin.supabase.from("faqs").delete().eq("id", id.data);
  if (error) throw new Error(`Could not delete the FAQ: ${error.message}`);
  updateTag(TAGS.faqs);
}

// ---- Settings --------------------------------------------------------------

export async function saveSettings(_prev: FormState, formData: FormData): Promise<FormState> {
  const admin = await getAdminForAction();
  if (!admin) return NOT_AUTHORIZED;
  const parsed = settingsSchema.safeParse(
    formToObject(formData, ["business_email", "discord_url", "youtube_url", "x_url", "tiktok_url", "instagram_url"]),
  );
  if (!parsed.success) return { status: "error", message: "Check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };

  const { error } = await admin.supabase.from("site_settings").upsert({ id: 1, ...parsed.data });
  if (error) return dbError("Could not save settings", error.message);
  updateTag(TAGS.settings);
  return { status: "success", message: "Settings saved." };
}
