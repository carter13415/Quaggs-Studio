import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminHeader, AdminSkeleton, LoadError } from "@/components/admin/admin-ui";
import { FaqForm } from "@/components/admin/forms";
import { requireAdmin } from "@/lib/data/admin";
import type { Faq } from "@/lib/types";
import { deleteFaq } from "../../actions";

export const metadata: Metadata = { title: "FAQs" };

async function FaqEditor() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("faqs").select("*").order("sort_order");
  if (error) return <LoadError message={`Could not load FAQs: ${error.message}`} />;
  const faqs = (data ?? []) as Faq[];
  return (
    <div className="max-w-3xl space-y-4">
      {faqs.map((f) => (
        <FaqForm key={f.id} faq={f} deleteAction={deleteFaq} />
      ))}
      <section className="pt-6">
        <h2 className="mb-3 text-lg font-semibold">Add a question</h2>
        <FaqForm />
      </section>
    </div>
  );
}

export default function FaqsAdminPage() {
  return (
    <>
      <AdminHeader title="FAQs" description="Shown on the homepage and pricing page, in the order set here." />
      <Suspense fallback={<AdminSkeleton />}>
        <FaqEditor />
      </Suspense>
    </>
  );
}
