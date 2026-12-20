import type { Metadata } from "next";
import { Container, PageIntro, SectionHeading } from "@/components/ui";
import { ProcessSteps } from "@/components/site/process-steps";
import { CtaBand } from "@/components/site/cta-band";

export const metadata: Metadata = {
  title: "About",
  description: "Quaggy Studios builds Minecraft servers, Roblox systems and gaming graphics for creators and communities.",
  alternates: { canonical: "/about" },
};

const PRINCIPLES = [
  {
    title: "Clear scope first",
    body: "A project starts with an agreed list of what will be delivered, so both sides know when it is done.",
  },
  {
    title: "Honest pricing",
    body: "Starting prices are public. Quotes are fixed for the agreed scope, and extra work is only added with your approval.",
  },
  {
    title: "Work you can maintain",
    body: "Configs are organised, scripts are readable and you get notes on how things are set up, so you are not locked in.",
  },
  {
    title: "No inflated claims",
    body: "You will not find made-up reviews or invented numbers here. The portfolio labels exactly what each project is.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageIntro title="About Quaggy Studios">
        Quaggy Studios is a small development studio for game communities. We set up and configure Minecraft servers, script
        systems in Roblox Studio and design the graphics that represent your server, game or channel.
      </PageIntro>

      <section className="py-16 sm:py-20">
        <Container className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
          <h2 className="text-3xl font-bold sm:text-[2.5rem]">Built for server owners and game creators</h2>
          <div className="space-y-5 text-lg text-muted">
            <p>
              Most of the work we take on comes from people who already have something running: a Minecraft server that needs a
              proper rank and permission setup, a Roblox game that needs a working shop, or a community that needs a logo and
              banners that look like they belong together.
            </p>
            <p>
              The goal is always the same. Finish the job properly, explain what was done, and leave you with something that is
              easy to run and build on.
            </p>
          </div>
        </Container>
      </section>

      <section className="border-t border-line py-16 sm:py-20">
        <Container>
          <SectionHeading title="How we work" />
          <dl className="grid gap-x-12 gap-y-10 md:grid-cols-2">
            {PRINCIPLES.map((p) => (
              <div key={p.title} className="border-t border-line pt-6">
                <dt className="font-display text-xl font-semibold">{p.title}</dt>
                <dd className="mt-2 text-muted">{p.body}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <section className="border-t border-line py-16 sm:py-20">
        <Container>
          <SectionHeading title="From request to delivery" />
          <ProcessSteps />
        </Container>
      </section>

      <CtaBand />
    </>
  );
}
