import { z } from "zod";
import { BUDGET_OPTIONS, CATEGORY_SLUGS, REQUEST_STATUSES } from "./constants";

const name = z.string().trim().min(1, "Enter your name.").max(100, "Keep your name under 100 characters.");
const email = z
  .string()
  .trim()
  .max(254, "That email address is too long.")
  .pipe(z.email("Enter a valid email address, like name@example.com."));

const optionalHttpsUrl = z
  .string()
  .trim()
  .transform((v) => (v === "" ? null : v))
  .refine((v) => v === null || /^https:\/\/[^\s]+$/.test(v), "Use a full link starting with https://.")
  .refine((v) => v === null || v.length <= 500, "Keep the link under 500 characters.");

/** Returns the first message per field, ready to show next to inputs. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

/** Today's date as YYYY-MM-DD in UTC, minus one day so visitors ahead of UTC are not rejected. */
function earliestAllowedDate(): string {
  const d = new Date(Date.now() - 24 * 60 * 60 * 1000);
  return d.toISOString().slice(0, 10);
}

export const projectRequestSchema = z.object({
  customer_name: name,
  email,
  category: z.enum([...CATEGORY_SLUGS, "not_sure"], "Choose a service category."),
  description: z
    .string()
    .trim()
    .min(20, "Describe your project in at least 20 characters so it can be reviewed.")
    .max(5000, "Keep the description under 5,000 characters."),
  budget_range: z.enum(
    BUDGET_OPTIONS.map((o) => o.value) as [string, ...string[]],
    "Choose a budget range.",
  ),
  desired_date: z
    .string()
    .trim()
    .transform((v) => (v === "" ? null : v))
    .refine((v) => v === null || /^\d{4}-\d{2}-\d{2}$/.test(v), "Use a valid date.")
    .refine((v) => v === null || !Number.isNaN(Date.parse(v)), "Use a valid date.")
    .refine((v) => v === null || v >= earliestAllowedDate(), "Choose a date that is not in the past."),
  reference_links: z
    .string()
    .trim()
    .max(2000, "Keep reference links under 2,000 characters.")
    .transform((v) => (v === "" ? null : v))
    .refine(
      (v) => v === null || v.split(/[\s,]+/).filter(Boolean).every((link) => /^https?:\/\/\S+$/.test(link)),
      "Put one full link per line, each starting with https://.",
    )
    .refine((v) => v === null || v.split(/[\s,]+/).filter(Boolean).length <= 10, "Add at most 10 links."),
});

export const contactSchema = z.object({
  name,
  email,
  message: z
    .string()
    .trim()
    .min(10, "Write a message of at least 10 characters.")
    .max(5000, "Keep your message under 5,000 characters."),
});

// ---- Admin forms ----------------------------------------------------------

const lines = (max: number, label: string) =>
  z
    .string()
    .transform((v) =>
      v
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean),
    )
    .refine((arr) => arr.length <= max, `Add at most ${max} ${label}.`)
    .refine((arr) => arr.every((s) => s.length <= 120), `Keep each ${label.replace(/s$/, "")} under 120 characters.`);

const sortOrder = z.coerce.number().int("Use a whole number.").min(0).max(9999);
const checkbox = z
  .union([z.literal("on"), z.literal("true"), z.literal(""), z.null(), z.undefined()])
  .transform((v) => v === "on" || v === "true");

export const categorySchema = z.object({
  slug: z.enum(CATEGORY_SLUGS),
  title: z.string().trim().min(1, "Enter a title.").max(80),
  summary: z.string().trim().max(300),
  description: z.string().trim().max(2000),
  features: lines(20, "features"),
  delivery_estimate: z.string().trim().max(200),
});

export const priceItemSchema = z.object({
  id: z.string().uuid().optional().or(z.literal("").transform(() => undefined)),
  category_slug: z.enum(CATEGORY_SLUGS),
  name: z.string().trim().min(1, "Enter a name.").max(80),
  price: z
    .string()
    .trim()
    .regex(/^\d{1,6}(\.\d{1,2})?$/, "Enter a price like 15 or 15.50.")
    .transform((v) => Math.round(Number(v) * 100)),
  open_ended: checkbox,
  note: z.string().trim().max(200),
  sort_order: sortOrder,
});

export const portfolioSchema = z.object({
  id: z.string().uuid().optional().or(z.literal("").transform(() => undefined)),
  title: z.string().trim().min(1, "Enter a title.").max(120),
  description: z.string().trim().max(2000),
  category: z.enum(CATEGORY_SLUGS, "Choose a category."),
  technologies: z
    .string()
    .transform((v) => v.split(",").map((s) => s.trim()).filter(Boolean))
    .refine((a) => a.length <= 12, "Add at most 12 technologies."),
  image_url: optionalHttpsUrl,
  image_is_placeholder: checkbox,
  project_type: z.enum(["client", "personal", "concept"], "Choose what kind of project this is."),
  featured: checkbox,
  published: checkbox,
  sort_order: sortOrder,
});

export const faqSchema = z.object({
  id: z.string().uuid().optional().or(z.literal("").transform(() => undefined)),
  question: z.string().trim().min(1, "Enter a question.").max(300),
  answer: z.string().trim().min(1, "Enter an answer.").max(3000),
  published: checkbox,
  sort_order: sortOrder,
});

export const settingsSchema = z.object({
  business_email: z
    .string()
    .trim()
    .transform((v) => (v === "" ? null : v))
    .refine((v) => v === null || z.email().safeParse(v).success, "Enter a valid email address."),
  discord_url: optionalHttpsUrl,
  youtube_url: optionalHttpsUrl,
  x_url: optionalHttpsUrl,
  tiktok_url: optionalHttpsUrl,
  instagram_url: optionalHttpsUrl,
});

export const requestUpdateSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(REQUEST_STATUSES),
  admin_notes: z
    .string()
    .trim()
    .max(5000, "Keep notes under 5,000 characters.")
    .transform((v) => (v === "" ? null : v)),
});

/** Reads the named text fields from a form. Missing fields become "". */
export function formToObject(formData: FormData, keys: string[]): Record<string, string> {
  return Object.fromEntries(
    keys.map((k) => {
      const v = formData.get(k);
      return [k, typeof v === "string" ? v : ""];
    }),
  );
}
