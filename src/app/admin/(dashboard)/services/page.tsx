import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminHeader, AdminSkeleton, LoadError } from "@/components/admin/admin-ui";
import { CategoryForm, PriceItemForm } from "@/components/admin/forms";
import { CategoryIcon } from "@/components/site/category-icon";
import { requireAdmin } from "@/lib/data/admin";
import type { PriceItem, ServiceCategory } from "@/lib/types";
import { deletePriceItem } from "../../actions";

export const metadata: Metadata = { title: "Services & prices" };

async function ServicesEditor() {
  const { supabase } = await requireAdmin();
  const [cats, prices] = await Promise.all([
    supabase.from("service_categories").select("*").order("sort_order"),
    supabase.from("price_items").select("*").order("sort_order"),
  ]);
  if (cats.error) return <LoadError message={`Could not load services: ${cats.error.message}`} />;
  if (prices.error) return <LoadError message={`Could not load prices: ${prices.error.message}`} />;
  const categories = (cats.data ?? []) as Omit<ServiceCategory, "prices">[];
  if (categories.length === 0) {
    return <LoadError message="No service categories found. Run supabase/schema.sql to create the starting rows." />;
  }
  const items = (prices.data ?? []) as PriceItem[];

  return (
    <div className="space-y-14">
      {categories.map((c) => (
        <section key={c.slug} aria-labelledby={`svc-${c.slug}`} className="border-t border-line pt-8">
          <h2 id={`svc-${c.slug}`} className="flex items-center gap-3 text-2xl font-semibold">
            <CategoryIcon slug={c.slug} className="size-5 text-accent-ink" />
            {c.title}
          </h2>
          <div className="mt-6 grid gap-10 2xl:grid-cols-2">
            <CategoryForm category={{ ...c, features: c.features ?? [], prices: [] }} />
            <div>
              <h3 className="text-lg font-semibold">Starting prices</h3>
              <p className="mt-1 text-sm text-faint">Changes appear on the public site right after saving.</p>
              <div className="mt-4 space-y-3">
                {items
                  .filter((i) => i.category_slug === c.slug)
                  .map((i) => (
                    <PriceItemForm key={i.id} item={i} categorySlug={c.slug} deleteAction={deletePriceItem} />
                  ))}
                <details className="rounded-block border border-dashed border-line-strong">
                  <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-accent-ink">Add a price</summary>
                  <div className="p-3 pt-0">
                    <PriceItemForm categorySlug={c.slug} />
                  </div>
                </details>
              </div>
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}

export default function ServicesAdminPage() {
  return (
    <>
      <AdminHeader title="Services & prices" description="Edit what each service covers and its starting prices." />
      <Suspense fallback={<AdminSkeleton />}>
        <ServicesEditor />
      </Suspense>
    </>
  );
}
