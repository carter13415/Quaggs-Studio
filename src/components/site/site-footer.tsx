import Link from "next/link";
import { Container, LogoMark } from "@/components/ui";
import { getSettings } from "@/lib/data/public";
import { NAV_LINKS, SITE_NAME, SITE_TAGLINE } from "@/lib/constants";
import { socialLinks } from "./social-links";

function CurrentYear() {
  return <>{new Date().getFullYear()}</>;
}

export async function SiteFooter() {
  const settings = await getSettings();
  const socials = socialLinks(settings);

  return (
    <footer className="mt-auto border-t border-line bg-panel/40">
      <Container className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="max-w-xs">
          <Link href="/" className="flex items-center gap-2.5">
            <LogoMark />
            <span className="font-display text-lg font-bold tracking-wide">{SITE_NAME}</span>
          </Link>
          <p className="mt-4 text-sm text-muted">{SITE_TAGLINE} Minecraft server creation and custom skins, quoted after review.</p>
        </div>

        <nav aria-label="Footer">
          <h2 className="font-display text-sm font-semibold text-fg">Studio</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-muted hover:text-fg">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="font-display text-sm font-semibold text-fg">Services</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link href="/services#servers" className="text-muted hover:text-fg">Server creation</Link></li>
            <li><Link href="/services#skins" className="text-muted hover:text-fg">Skin customization</Link></li>
            <li><Link href="/order" className="text-muted hover:text-fg">Request a project</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="font-display text-sm font-semibold text-fg">Get in touch</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {settings.business_email ? (
              <li>
                <a href={`mailto:${settings.business_email}`} className="break-all text-muted hover:text-fg">
                  {settings.business_email}
                </a>
              </li>
            ) : null}
            {socials.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="text-muted hover:text-fg">
                  {s.label}
                </a>
              </li>
            ))}
            <li>
              <Link href="/contact" className="text-muted hover:text-fg">Contact form</Link>
            </li>
          </ul>
        </div>
      </Container>
      <div className="border-t border-line">
        <Container className="flex flex-col gap-2 py-6 text-xs text-faint sm:flex-row sm:justify-between">
          <p>© <CurrentYear /> {SITE_NAME}. All rights reserved.</p>
          <p>Not an official Minecraft product. Not approved by or associated with Mojang or Microsoft.</p>
        </Container>
      </div>
    </footer>
  );
}
