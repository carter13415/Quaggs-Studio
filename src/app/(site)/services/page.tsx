import type { Metadata } from "next";
import { Clock } from "lucide-react";
import { ButtonLink, Container, PageIntro } from "@/components/ui";
import { CategoryIcon } from "@/components/site/category-icon";
import { PriceList } from "@/components/site/price-list";
import { CtaBand } from "@/components/site/cta-band";
import { getServices } from "@/lib/data/public";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Minecraft server creation, LuckPerms ranks, plugin configuration, crates and custom Minecraft skins.",
  alternates: { canonical: "/services" },
};

export default async function ServicesPage() {
  const services = await getServices();
  return (
    <>
      <PageIntro title="Services">
        Two Minecraft services: building and configuring servers, and designing custom skins. Final pricing depends on project
        complexity and is confirmed in a fixed quote before anything starts.
      </PageIntro>

      <nav aria-label="Service categories" className="border-b border-line">
        <Container className="flex gap-6 overflow-x-auto py-4 text-sm">
          {services.map((s) => (
            <a key={s.slug} href={`#${s.slug}`} className="flex shrink-0 items-center gap-2 text-muted hover:text-fg">
              <CategoryIcon slug={s.slug} className="size-4" />
              {s.title}
            </a>
          ))}
        </Container>
      </nav>

      {services.map((service) => (
        <section key={service.slug} id={service.slug} className="scroll-mt-20 border-b border-line py-16 sm:py-20">
          <Container className="grid gap-12 lg:grid-cols-[1.3fr_1fr]">
            <div>
              <div className="flex items-center gap-3 text-accent-ink">
                <CategoryIcon slug={service.slug} className="size-6" />
              </div>
              <h2 className="mt-4 text-3xl font-bold sm:text-4xl">{service.title}</h2>
              <p className="mt-4 max-w-2xl text-lg text-muted">{service.description}</p>

              <h3 className="mt-10 text-lg font-semibold">What this covers</h3>
              <ul className="mt-4 grid gap-x-8 gap-y-2.5 sm:grid-cols-2">
                {service.features.map((f) => (
                  <li key={f} className="flex gap-3 text-muted">
                    <span aria-hidden="true" className="mt-[0.6em] size-1.5 shrink-0 bg-accent" />
                    {f}
                  </li>
                ))}
              </ul>

              {service.delivery_estimate ? (
                <p className="mt-10 flex max-w-2xl gap-3 text-sm text-muted">
                  <Clock className="mt-0.5 size-4 shrink-0 text-accent-ink" aria-hidden="true" />
                  <span>
                    <span className="font-medium text-fg">Typical turnaround. </span>
                    {service.delivery_estimate}
                  </span>
                </p>
              ) : null}
            </div>

            <aside className="self-start rounded-block border border-line bg-panel/60 p-6 sm:p-8">
              <h3 className="text-lg font-semibold">Starting prices</h3>
              {service.prices.length > 0 ? (
                <p className="mt-1 text-sm text-faint">Minimums for a typical job. Your quote may be higher for complex work.</p>
              ) : null}
              <div className="mt-6">
                <PriceList items={service.prices} />
              </div>
              <ButtonLink href={`/order?category=${service.slug}`} className="mt-8 w-full">
                Request this service
              </ButtonLink>
            </aside>
          </Container>
        </section>
      ))}

      <CtaBand />
    </>
  );
}
