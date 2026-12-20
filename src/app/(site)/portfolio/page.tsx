import type { Metadata } from "next";
import { ButtonLink, Container, PageIntro } from "@/components/ui";
import { PortfolioGallery } from "@/components/site/portfolio-gallery";
import { getPortfolio } from "@/lib/data/public";
import { PROJECT_TYPE_LABELS } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Portfolio",
  description: "Minecraft, Roblox and graphics projects by Quaggy Studios, each labelled as client work, a studio project or a concept.",
  alternates: { canonical: "/portfolio" },
};

export default async function PortfolioPage() {
  const projects = await getPortfolio();
  return (
    <>
      <PageIntro title="Portfolio">
        Every entry is labelled honestly: <strong className="font-medium text-fg">{PROJECT_TYPE_LABELS.client}</strong> means
        paid work for a real customer, <strong className="font-medium text-fg">{PROJECT_TYPE_LABELS.personal}</strong> means
        built in-house, and <strong className="font-medium text-fg">{PROJECT_TYPE_LABELS.concept}</strong> means a demo piece.
      </PageIntro>
      <section className="py-16 sm:py-20">
        <Container>
          {projects.length > 0 ? (
            <PortfolioGallery projects={projects} />
          ) : (
            <div className="rounded-block border border-dashed border-line-strong px-6 py-16 text-center">
              <h2 className="text-2xl font-semibold">No projects published yet</h2>
              <p className="mx-auto mt-3 max-w-md text-muted">
                The portfolio is being put together. In the meantime, you can request a project and ask for examples of the
                kind of work you need.
              </p>
              <ButtonLink href="/order" className="mt-8">
                Request a project
              </ButtonLink>
            </div>
          )}
        </Container>
      </section>
    </>
  );
}
