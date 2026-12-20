import type { Metadata } from "next";
import Link from "next/link";
import { Mail } from "lucide-react";
import { Container, PageIntro } from "@/components/ui";
import { ContactForm } from "@/components/forms/contact-form";
import { socialLinks } from "@/components/site/social-links";
import { getSettings } from "@/lib/data/public";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with Quaggy Studios about Minecraft, Roblox or graphics work.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const settings = await getSettings();
  const socials = socialLinks(settings);
  return (
    <>
      <PageIntro title="Contact">
        Questions before you order, or something that does not fit the request form? Send a message. For a new project, the{" "}
        <Link href="/order" className="text-accent-ink underline-offset-4 hover:underline">
          project request form
        </Link>{" "}
        gets you a quote faster.
      </PageIntro>
      <section className="py-16 sm:py-20">
        <Container className="grid gap-14 lg:grid-cols-[1.5fr_1fr]">
          <ContactForm />
          <aside className="space-y-10">
            {settings.business_email ? (
              <div>
                <h2 className="font-display text-lg font-semibold">Email</h2>
                <a
                  href={`mailto:${settings.business_email}`}
                  className="mt-3 inline-flex items-center gap-2.5 break-all text-accent-ink hover:text-fg"
                >
                  <Mail className="size-4 shrink-0" aria-hidden="true" />
                  {settings.business_email}
                </a>
              </div>
            ) : null}
            {socials.length > 0 ? (
              <div>
                <h2 className="font-display text-lg font-semibold">Find us on</h2>
                <ul className="mt-3 border-t border-line">
                  {socials.map((s) => (
                    <li key={s.label} className="border-b border-line">
                      <a href={s.href} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between py-3 text-muted hover:text-fg">
                        {s.label}
                        <span className="sr-only">(opens in a new tab)</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            <div>
              <h2 className="font-display text-lg font-semibold">Response times</h2>
              <p className="mt-3 text-muted">Messages are usually answered within a couple of days. Replies always come by email.</p>
            </div>
          </aside>
        </Container>
      </section>
    </>
  );
}
