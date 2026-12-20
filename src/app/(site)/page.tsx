import Link from "next/link";
import { ButtonLink, Container, SectionHeading } from "@/components/ui";
import { VoxelScene } from "@/components/site/voxel-scene";
import { CodeCard } from "@/components/site/code-card";
import { CategoryIcon } from "@/components/site/category-icon";
import { PriceList, lowestPrice } from "@/components/site/price-list";
import { ProjectCard } from "@/components/site/project-card";
import { ProcessSteps } from "@/components/site/process-steps";
import { FaqList } from "@/components/site/faq-list";
import { CtaBand } from "@/components/site/cta-band";
import { getFaqs, getPortfolio, getServices } from "@/lib/data/public";
import { CATEGORY_LABELS, SITE_DESCRIPTION, SITE_TAGLINE } from "@/lib/constants";

export default async function HomePage() {
  const [services, portfolio, faqs] = await Promise.all([getServices(), getPortfolio(), getFaqs()]);
  const featured = portfolio.filter((p) => p.featured).slice(0, 3);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-line">
        <Container className="grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-[1.05fr_1fr] lg:py-28">
          <div className="relative z-10">
            <h1 className="text-[2.75rem] font-bold leading-[1.02] sm:text-6xl lg:text-[4.5rem]">{SITE_TAGLINE}</h1>
            <p className="mt-6 max-w-xl text-lg text-muted">{SITE_DESCRIPTION}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <ButtonLink href="/services">Explore Services</ButtonLink>
              <ButtonLink href="/portfolio" variant="secondary">
                View Our Work
              </ButtonLink>
            </div>
            <p className="mt-8 text-sm text-faint">
              Starting prices are listed openly. Every project gets a fixed quote after review.
            </p>
          </div>
          <div className="relative mx-auto w-full max-w-[560px]">
            <VoxelScene className="w-full" />
            <CodeCard className="relative z-10 -mt-14 ml-auto w-[92%] max-w-[380px] sm:-mt-24 lg:absolute lg:-bottom-8 lg:-left-12 lg:mt-0 lg:ml-0 lg:w-[380px]" />
          </div>
        </Container>
      </section>

      {/* Services overview */}
      <section className="py-20 sm:py-24">
        <Container>
          <SectionHeading
            title="What we build"
            action={
              <Link href="/services" className="text-sm font-medium text-accent-ink hover:text-fg">
                All service details
              </Link>
            }
          >
            Three focused services for game communities: the servers people join, the games they play and the graphics that
            bring them in.
          </SectionHeading>
          <div className="grid border-y border-line lg:grid-cols-3 lg:divide-x lg:divide-line">
            {services.map((service) => {
              const from = lowestPrice(service.prices);
              return (
                <article key={service.slug} className="flex flex-col border-b border-line py-8 last:border-b-0 lg:border-b-0 lg:px-8 lg:first:pl-0 lg:last:pr-0">
                  <div className="flex items-center gap-3 text-accent-ink">
                    <CategoryIcon slug={service.slug} />
                    {from ? <span className="text-sm text-muted">From {from}</span> : null}
                  </div>
                  <h3 className="mt-4 text-2xl font-semibold">{service.title}</h3>
                  <p className="mt-3 text-muted">{service.summary}</p>
                  <ul className="mt-5 space-y-1.5 text-sm text-muted">
                    {service.features.slice(0, 4).map((f) => (
                      <li key={f} className="flex gap-2.5">
                        <span aria-hidden="true" className="mt-[0.6em] size-1.5 shrink-0 bg-accent" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <Link href={`/services#${service.slug}`} className="mt-6 text-sm font-medium text-accent-ink hover:text-fg">
                    {CATEGORY_LABELS[service.slug]} services in detail
                  </Link>
                </article>
              );
            })}
          </div>
        </Container>
      </section>

      {/* Featured projects */}
      <section className="border-t border-line py-20 sm:py-24">
        <Container>
          <SectionHeading
            title="Featured projects"
            action={
              featured.length > 0 ? (
                <Link href="/portfolio" className="text-sm font-medium text-accent-ink hover:text-fg">
                  Full portfolio
                </Link>
              ) : null
            }
          >
            Each project is labelled as client work, a studio project or a concept, so you always know what you are looking at.
          </SectionHeading>
          {featured.length > 0 ? (
            <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-3">
              {featured.map((p) => (
                <ProjectCard key={p.id} project={p} />
              ))}
            </div>
          ) : (
            <div className="rounded-block border border-dashed border-line-strong px-6 py-12 text-center">
              <p className="font-display text-lg font-semibold">The portfolio is being put together</p>
              <p className="mx-auto mt-2 max-w-md text-sm text-muted">
                Finished projects will appear here as they are published. If you want to see examples for a specific kind of
                work, ask in your request.
              </p>
              <ButtonLink href="/order" variant="secondary" size="sm" className="mt-6">
                Request a project
              </ButtonLink>
            </div>
          )}
        </Container>
      </section>

      {/* Process */}
      <section className="border-t border-line py-20 sm:py-24">
        <Container>
          <SectionHeading title="How a project works">
            No payment up front and no surprises: you see the price and the plan before any work begins.
          </SectionHeading>
          <ProcessSteps />
        </Container>
      </section>

      {/* Pricing overview */}
      <section className="border-t border-line py-20 sm:py-24">
        <Container>
          <SectionHeading
            title="Starting prices"
            action={
              <Link href="/pricing" className="text-sm font-medium text-accent-ink hover:text-fg">
                Pricing and policies
              </Link>
            }
          >
            Final pricing depends on project complexity. These are the minimums for a typical, well-defined job.
          </SectionHeading>
          <div className="grid gap-10 md:grid-cols-3">
            {services.map((service) => (
              <div key={service.slug}>
                <h3 className="mb-4 flex items-center gap-2.5 text-lg font-semibold">
                  <CategoryIcon slug={service.slug} className="size-4 text-accent-ink" />
                  {CATEGORY_LABELS[service.slug]}
                </h3>
                <PriceList items={service.prices} compact />
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* FAQ */}
      <section className="border-t border-line py-20 sm:py-24">
        <Container className="grid gap-10 lg:grid-cols-[1fr_2fr]">
          <div>
            <h2 className="text-3xl font-bold sm:text-[2.5rem]">Questions, answered</h2>
            <p className="mt-3 text-muted">
              Something not covered here?{" "}
              <Link href="/contact" className="text-accent-ink underline-offset-4 hover:underline">
                Send a message
              </Link>
              .
            </p>
          </div>
          <FaqList faqs={faqs} />
        </Container>
      </section>

      <CtaBand />
    </>
  );
}
