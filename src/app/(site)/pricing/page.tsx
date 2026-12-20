import type { Metadata } from "next";
import { ButtonLink, Container, PageIntro, SectionHeading } from "@/components/ui";
import { CategoryIcon } from "@/components/site/category-icon";
import { PriceList } from "@/components/site/price-list";
import { Policies } from "@/components/site/policies";
import { FaqList } from "@/components/site/faq-list";
import { getFaqs, getServices } from "@/lib/data/public";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Transparent starting prices for Minecraft server development, Roblox scripting and gaming graphics. Final pricing depends on project complexity.",
  alternates: { canonical: "/pricing" },
};

export default async function PricingPage() {
  const [services, faqs] = await Promise.all([getServices(), getFaqs()]);
  return (
    <>
      <PageIntro title="Pricing">
        These are starting prices. Final pricing depends on project complexity, and you always receive a fixed quote to approve
        before work begins.
      </PageIntro>

      <section className="py-16 sm:py-20">
        <Container className="grid gap-6 lg:grid-cols-3">
          {services.map((service) => (
            <div key={service.slug} className="flex flex-col rounded-block border border-line bg-panel/60 p-6 sm:p-8">
              <CategoryIcon slug={service.slug} className="size-6 text-accent-ink" />
              <h2 className="mt-4 text-2xl font-semibold">{service.title}</h2>
              <p className="mt-2 text-sm text-muted">{service.summary}</p>
              <div className="mt-6 flex-1 border-t border-line pt-6">
                <PriceList items={service.prices} />
              </div>
              {service.delivery_estimate ? <p className="mt-6 text-sm text-faint">{service.delivery_estimate}</p> : null}
              <ButtonLink href={`/order?category=${service.slug}`} variant="secondary" className="mt-6 w-full">
                Request a quote
              </ButtonLink>
            </div>
          ))}
        </Container>
      </section>

      <section className="border-t border-line py-16 sm:py-20">
        <Container>
          <SectionHeading title="What to expect">The terms every project runs on, written plainly.</SectionHeading>
          <Policies />
        </Container>
      </section>

      <section className="border-t border-line py-16 sm:py-20">
        <Container className="grid gap-10 lg:grid-cols-[1fr_2fr]">
          <h2 className="text-3xl font-bold sm:text-[2.5rem]">Pricing questions</h2>
          <FaqList faqs={faqs} />
        </Container>
      </section>
    </>
  );
}
