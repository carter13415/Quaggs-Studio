import type { Metadata } from "next";
import { ButtonLink, Container } from "@/components/ui";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="flex flex-1 items-center">
        <Container className="py-24">
          <p className="font-display text-sm font-semibold text-accent-ink">Error 404</p>
          <h1 className="mt-3 max-w-2xl text-4xl font-bold sm:text-6xl">This block was never placed.</h1>
          <p className="mt-5 max-w-xl text-lg text-muted">
            The page you were looking for does not exist or has moved. Check the address, or head somewhere that does exist.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <ButtonLink href="/">Go to the homepage</ButtonLink>
            <ButtonLink href="/services" variant="secondary">
              Browse services
            </ButtonLink>
          </div>
        </Container>
      </main>
      <SiteFooter />
    </>
  );
}
