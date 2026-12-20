"use client";

import { startTransition, useActionState, useEffect, useRef, useState, type FormEvent } from "react";
import { Trash2 } from "lucide-react";
import {
  saveCategory,
  saveFaq,
  savePortfolioProject,
  savePriceItem,
  saveSettings,
  signIn,
  updateRequest,
} from "@/app/admin/actions";
import { Checkbox, Field, FormMessage, Input, Select, SubmitButton, Textarea } from "@/components/forms/fields";
import { buttonClasses, cx } from "@/components/ui";
import { CATEGORY_LABELS, CATEGORY_SLUGS, PROJECT_TYPE_LABELS, REQUEST_STATUSES, STATUS_LABELS } from "@/lib/constants";
import type { Faq, FormState, PortfolioProject, PriceItem, ProjectRequest, ServiceCategory, SiteSettings } from "@/lib/types";

const idle: FormState = { status: "idle" };

type Action = (prev: FormState, formData: FormData) => Promise<FormState>;

/**
 * Runs a form action without React's automatic form reset, so typed values
 * survive a validation error. Forms that create new items can opt in to being
 * cleared after a successful save.
 */
function useStickyAction(action: Action, { resetOnSuccess = false } = {}) {
  const [state, formAction, pending] = useActionState(action, idle);
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (resetOnSuccess && state.status === "success") formRef.current?.reset();
  }, [state, resetOnSuccess]);
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => formAction(data));
  }
  return { state, pending, formRef, onSubmit };
}
const err = (s: FormState, k: string) => (s.status === "error" ? s.fieldErrors?.[k] : undefined);

/** Submit button that asks for confirmation before a destructive server action runs. */
export function ConfirmButton({
  message,
  children,
  className,
  size = "sm",
}: {
  message: string;
  children: React.ReactNode;
  className?: string;
  size?: "sm" | "md";
}) {
  return (
    <button
      type="submit"
      className={cx(buttonClasses("danger", size), className)}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}

export function LoginForm({ configured }: { configured: boolean }) {
  const { state, pending, formRef, onSubmit } = useStickyAction(signIn);
  return (
    <form ref={formRef} onSubmit={onSubmit} className="space-y-5">
      <FormMessage state={state} />
      <Field id="login-email" label="Email">
        {(aria) => <Input {...aria} name="email" type="email" autoComplete="username" required disabled={!configured} />}
      </Field>
      <Field id="login-password" label="Password">
        {(aria) => (
          <Input {...aria} name="password" type="password" autoComplete="current-password" required disabled={!configured} />
        )}
      </Field>
      <SubmitButton pending={pending} pendingLabel="Signing in" className="w-full">
        Sign in
      </SubmitButton>
    </form>
  );
}

export function RequestUpdateForm({ request }: { request: ProjectRequest }) {
  const { state, pending, formRef, onSubmit } = useStickyAction(updateRequest);
  return (
    <form ref={formRef} onSubmit={onSubmit} className="space-y-5">
      <input type="hidden" name="id" value={request.id} />
      <FormMessage state={state} />
      <Field id="req-status" label="Status" error={err(state, "status")}>
        {(aria) => (
          <Select {...aria} name="status" defaultValue={request.status}>
            {REQUEST_STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <Field id="req-notes" label="Private notes" optional hint="Only visible in the dashboard." error={err(state, "admin_notes")}>
        {(aria) => <Textarea {...aria} name="admin_notes" rows={6} maxLength={5000} defaultValue={request.admin_notes ?? ""} />}
      </Field>
      <SubmitButton pending={pending} pendingLabel="Saving">Save changes</SubmitButton>
    </form>
  );
}

export function CategoryForm({ category }: { category: ServiceCategory }) {
  const { state, pending, formRef, onSubmit } = useStickyAction(saveCategory);
  const p = `cat-${category.slug}`;
  return (
    <form ref={formRef} onSubmit={onSubmit} className="space-y-5">
      <input type="hidden" name="slug" value={category.slug} />
      <FormMessage state={state} />
      <Field id={`${p}-title`} label="Title" error={err(state, "title")}>
        {(aria) => <Input {...aria} name="title" maxLength={80} required defaultValue={category.title} />}
      </Field>
      <Field id={`${p}-summary`} label="Short summary" hint="Shown on the homepage and pricing page." error={err(state, "summary")}>
        {(aria) => <Input {...aria} name="summary" maxLength={300} defaultValue={category.summary} />}
      </Field>
      <Field id={`${p}-description`} label="Description" error={err(state, "description")}>
        {(aria) => <Textarea {...aria} name="description" rows={4} maxLength={2000} defaultValue={category.description} />}
      </Field>
      <Field id={`${p}-features`} label="Services included" hint="One per line." error={err(state, "features")}>
        {(aria) => <Textarea {...aria} name="features" rows={7} defaultValue={category.features.join("\n")} />}
      </Field>
      <Field id={`${p}-delivery`} label="Typical turnaround" error={err(state, "delivery_estimate")}>
        {(aria) => <Input {...aria} name="delivery_estimate" maxLength={200} defaultValue={category.delivery_estimate} />}
      </Field>
      <SubmitButton pending={pending} pendingLabel="Saving">Save service</SubmitButton>
    </form>
  );
}

export function PriceItemForm({
  item,
  categorySlug,
  deleteAction,
}: {
  item?: PriceItem;
  categorySlug: string;
  deleteAction?: (formData: FormData) => Promise<void>;
}) {
  const { state, pending, formRef, onSubmit } = useStickyAction(savePriceItem, { resetOnSuccess: !item });
  const p = item ? `price-${item.id}` : `price-new-${categorySlug}`;
  return (
    <div className="rounded-block border border-line bg-ink/50 p-4">
      <form ref={formRef} onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-[2fr_1fr_0.7fr] sm:items-start">
        <input type="hidden" name="id" value={item?.id ?? ""} />
        <input type="hidden" name="category_slug" value={categorySlug} />
        <div className="sm:col-span-3">
          <FormMessage state={state} />
        </div>
        <Field id={`${p}-name`} label="Item" error={err(state, "name")}>
          {(aria) => <Input {...aria} name="name" maxLength={80} required defaultValue={item?.name ?? ""} placeholder="e.g. Rank setup" />}
        </Field>
        <Field id={`${p}-price`} label="Starting price (USD)" error={err(state, "price")}>
          {(aria) => (
            <Input {...aria} name="price" inputMode="decimal" required
              defaultValue={item ? String(item.price_cents / 100) : ""} placeholder="15" />
          )}
        </Field>
        <Field id={`${p}-order`} label="Order" error={err(state, "sort_order")}>
          {(aria) => <Input {...aria} name="sort_order" type="number" min={0} max={9999} defaultValue={item?.sort_order ?? 0} />}
        </Field>
        <div className="sm:col-span-2">
          <Field id={`${p}-note`} label="Note" optional error={err(state, "note")}>
            {(aria) => <Input {...aria} name="note" maxLength={200} defaultValue={item?.note ?? ""} />}
          </Field>
        </div>
        <div className="flex items-end pb-2.5 sm:pt-7">
          <Checkbox name="open_ended" label='Show "+"' defaultChecked={item?.open_ended ?? false} />
        </div>
        <div className="flex flex-wrap gap-3 sm:col-span-3">
          <SubmitButton pending={pending} pendingLabel="Saving" size="sm">
            {item ? "Save price" : "Add price"}
          </SubmitButton>
        </div>
      </form>
      {item && deleteAction ? (
        <form action={deleteAction} className="mt-3">
          <input type="hidden" name="id" value={item.id} />
          <ConfirmButton message={`Delete the price "${item.name}"?`}>
            <Trash2 className="size-4" aria-hidden="true" /> Delete
          </ConfirmButton>
        </form>
      ) : null}
    </div>
  );
}

export function PortfolioForm({ project }: { project?: PortfolioProject }) {
  const { state, pending, formRef, onSubmit } = useStickyAction(savePortfolioProject);
  const [hasImage, setHasImage] = useState(Boolean(project?.image_url));
  return (
    <form ref={formRef} onSubmit={onSubmit} className="space-y-5">
      <input type="hidden" name="id" value={project?.id ?? ""} />
      <FormMessage state={state} />
      <Field id="pf-title" label="Project title" error={err(state, "title")}>
        {(aria) => <Input {...aria} name="title" maxLength={120} required defaultValue={project?.title ?? ""} />}
      </Field>
      <Field id="pf-description" label="Description" error={err(state, "description")}>
        {(aria) => <Textarea {...aria} name="description" rows={4} maxLength={2000} defaultValue={project?.description ?? ""} />}
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="pf-category" label="Category" error={err(state, "category")}>
          {(aria) => (
            <Select {...aria} name="category" required defaultValue={project?.category ?? ""}>
              <option value="" disabled>
                Choose a category
              </option>
              {CATEGORY_SLUGS.map((c) => (
                <option key={c} value={c}>
                  {CATEGORY_LABELS[c]}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field
          id="pf-type"
          label="What kind of project is this?"
          hint="Only choose client project for paid work delivered to a real customer."
          error={err(state, "project_type")}
        >
          {(aria) => (
            <Select {...aria} name="project_type" required defaultValue={project?.project_type ?? "personal"}>
              {(Object.keys(PROJECT_TYPE_LABELS) as (keyof typeof PROJECT_TYPE_LABELS)[]).map((t) => (
                <option key={t} value={t}>
                  {PROJECT_TYPE_LABELS[t]}
                </option>
              ))}
            </Select>
          )}
        </Field>
      </div>
      <Field id="pf-tech" label="Technologies used" hint="Comma separated, e.g. Paper, LuckPerms, ExcellentCrates." error={err(state, "technologies")}>
        {(aria) => <Input {...aria} name="technologies" defaultValue={project?.technologies.join(", ") ?? ""} />}
      </Field>
      <Field
        id="pf-image"
        label="Image URL"
        optional
        hint="A full https:// link to the image, for example from Supabase Storage or Imgur."
        error={err(state, "image_url")}
      >
        {(aria) => (
          <Input {...aria} name="image_url" type="url" defaultValue={project?.image_url ?? ""} placeholder="https://"
            onInput={(e) => setHasImage(e.currentTarget.value.trim() !== "")} />
        )}
      </Field>
      <div className="space-y-3 rounded-block border border-line p-4">
        <Checkbox
          name="image_is_placeholder"
          label="This image is a placeholder"
          hint={hasImage ? "Visitors will see a Placeholder image label." : "Projects without an image are always labelled as placeholders."}
          defaultChecked={project?.image_is_placeholder ?? false}
        />
        <Checkbox name="featured" label="Feature on the homepage" defaultChecked={project?.featured ?? false} />
        <Checkbox name="published" label="Published" hint="Unpublished projects are only visible here." defaultChecked={project?.published ?? true} />
      </div>
      <Field id="pf-order" label="Order" hint="Lower numbers are shown first." error={err(state, "sort_order")}>
        {(aria) => <Input {...aria} name="sort_order" type="number" min={0} max={9999} className="max-w-32" defaultValue={project?.sort_order ?? 0} />}
      </Field>
      <SubmitButton pending={pending} pendingLabel="Saving">{project ? "Save project" : "Add project"}</SubmitButton>
    </form>
  );
}

export function FaqForm({ faq, deleteAction }: { faq?: Faq; deleteAction?: (formData: FormData) => Promise<void> }) {
  const { state, pending, formRef, onSubmit } = useStickyAction(saveFaq, { resetOnSuccess: !faq });
  const p = faq ? `faq-${faq.id}` : "faq-new";
  return (
    <div className="rounded-block border border-line bg-ink/50 p-5">
      <form ref={formRef} onSubmit={onSubmit} className="space-y-4">
        <input type="hidden" name="id" value={faq?.id ?? ""} />
        <FormMessage state={state} />
        <Field id={`${p}-q`} label="Question" error={err(state, "question")}>
          {(aria) => <Input {...aria} name="question" maxLength={300} required defaultValue={faq?.question ?? ""} />}
        </Field>
        <Field id={`${p}-a`} label="Answer" error={err(state, "answer")}>
          {(aria) => <Textarea {...aria} name="answer" rows={4} maxLength={3000} required defaultValue={faq?.answer ?? ""} />}
        </Field>
        <div className="flex flex-wrap items-end gap-6">
          <Field id={`${p}-order`} label="Order" error={err(state, "sort_order")}>
            {(aria) => <Input {...aria} name="sort_order" type="number" min={0} max={9999} className="w-28" defaultValue={faq?.sort_order ?? 0} />}
          </Field>
          <div className="pb-2.5">
            <Checkbox name="published" label="Published" defaultChecked={faq?.published ?? true} />
          </div>
        </div>
        <SubmitButton pending={pending} pendingLabel="Saving" size="sm">
          {faq ? "Save FAQ" : "Add FAQ"}
        </SubmitButton>
      </form>
      {faq && deleteAction ? (
        <form action={deleteAction} className="mt-3">
          <input type="hidden" name="id" value={faq.id} />
          <ConfirmButton message="Delete this FAQ?">
            <Trash2 className="size-4" aria-hidden="true" /> Delete
          </ConfirmButton>
        </form>
      ) : null}
    </div>
  );
}

export function SettingsForm({ settings }: { settings: SiteSettings }) {
  const { state, pending, formRef, onSubmit } = useStickyAction(saveSettings);
  const fields: [keyof SiteSettings, string, string][] = [
    ["discord_url", "Discord invite or server link", "https://discord.gg/..."],
    ["youtube_url", "YouTube channel", "https://youtube.com/@..."],
    ["x_url", "X (Twitter) profile", "https://x.com/..."],
    ["tiktok_url", "TikTok profile", "https://tiktok.com/@..."],
    ["instagram_url", "Instagram profile", "https://instagram.com/..."],
  ];
  return (
    <form ref={formRef} onSubmit={onSubmit} className="space-y-5">
      <FormMessage state={state} />
      <Field id="set-email" label="Business email" optional hint="Shown on the contact page and in the footer." error={err(state, "business_email")}>
        {(aria) => <Input {...aria} name="business_email" type="email" defaultValue={settings.business_email ?? ""} />}
      </Field>
      {fields.map(([name, label, placeholder]) => (
        <Field key={name} id={`set-${name}`} label={label} optional error={err(state, name)}>
          {(aria) => <Input {...aria} name={name} type="url" placeholder={placeholder} defaultValue={settings[name] ?? ""} />}
        </Field>
      ))}
      <p className="text-sm text-faint">Leave a field empty to hide it from the site.</p>
      <SubmitButton pending={pending} pendingLabel="Saving">Save settings</SubmitButton>
    </form>
  );
}
