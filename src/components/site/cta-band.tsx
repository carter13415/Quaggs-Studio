import { ButtonLink, Container } from "@/components/ui";

export function CtaBand() {
  return (
    <section className="border-t border-line">
      <Container className="grid items-center gap-8 py-16 sm:py-20 lg:grid-cols-[1fr_auto]">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-bold sm:text-4xl">Have a server, game or channel that needs work?</h2>
          <p className="mt-3 text-muted">
            Send a short description of what you need. You will get a reply with questions or a fixed quote, and nothing is
            charged until you agree to it.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/order">Request a project</ButtonLink>
          <ButtonLink href="/contact" variant="secondary">
            Ask a question
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
