import type { Metadata } from "next";
import { Suspense } from "react";
import { Container, PageIntro } from "@/components/ui";
import { ProjectRequestForm } from "@/components/forms/project-request-form";
import { Policies } from "@/components/site/policies";

export const metadata: Metadata = {
  title: "Request a project",
  description: "Send a project request to Quaggy Studios and receive a fixed quote after review. No payment is taken online.",
  alternates: { canonical: "/order" },
};

function FormSkeleton() {
  return (
    <div className="space-y-6" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <div key={i} className="grid gap-6 sm:grid-cols-2">
          <div className="h-[72px] animate-pulse rounded-block bg-panel" />
          <div className="h-[72px] animate-pulse rounded-block bg-panel" />
        </div>
      ))}
    </div>
  );
}

export default function OrderPage() {
  return (
    <>
      <PageIntro title="Request a project">
        Tell us what you need. Your request is reviewed and answered with a fixed quote and an estimated timeline. Nothing is
        charged on this site.
      </PageIntro>
      <section className="py-16 sm:py-20">
        <Container className="grid gap-14 lg:grid-cols-[1.6fr_1fr]">
          <Suspense fallback={<FormSkeleton />}>
            <ProjectRequestForm />
          </Suspense>
          <aside className="lg:border-l lg:border-line lg:pl-10">
            <h2 className="mb-6 font-display text-xl font-semibold">Before you send</h2>
            <div className="[&_dl]:grid-cols-1 [&_dl]:gap-y-6">
              <Policies />
            </div>
          </aside>
        </Container>
      </section>
    </>
  );
}
