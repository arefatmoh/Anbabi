import Link from "next/link";

import { BrandLogo } from "@/components/brand/brand-logo";
import { FooterClosing } from "@/components/layout/footer-closing";
import { FooterReveal } from "@/components/layout/footer-motion";
import { SocialLinks } from "@/components/layout/social-links";
import { Container } from "@/components/ui/container";
import { footerGroups, siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

// Small, quiet links without underlines; they brighten to full white on hover.
const linkClassName =
  "inline-flex min-h-8 items-center text-white/80 transition-colors hover:text-white focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

function ColumnLabel({
  children,
  className,
}: {
  children: string;
  className?: string;
}) {
  return <p className={cn("text-white/45", className)}>{children}</p>;
}

/** Copyright line with the tagline below it. */
function FooterCredits({ className }: { className?: string }) {
  return (
    <div className={cn("gap-1 text-xs text-white/50", className)}>
      <p>© {new Date().getFullYear()} Anbabi. Reviving Reading Culture.</p>
      <p>Reading · Sharing · Connecting</p>
    </div>
  );
}

/**
 * Footer: on the home page a closing invitation with the newsletter form, then
 * on every page a compact dark strip (logo and contact, link columns, social
 * icons and credits) whose content fades and grows in (FooterReveal).
 */
export function SiteFooter() {
  return (
    <footer>
      {/* Home page only: "Let's keep reading together" with the newsletter form. */}
      <FooterClosing />

      <FooterReveal className="bg-ink text-sm text-white">
        <Container className="py-10 sm:py-12">
          {/* Two rows on large screens. Row 1: logo, email and phone | explore, community, about.
              Row 2 (same line): copyright and tagline | social icons under "explore". No divider line. */}
          <div className="grid gap-x-6 gap-y-10 lg:grid-cols-[1.6fr_3fr] lg:gap-y-7">
            <div>
              <BrandLogo
                tone="footer"
                className="footer-logo [&_img]:brightness-0 [&_img]:invert"
              />
              <p className="mt-3 max-w-sm leading-6 text-pretty text-white/60">
                A youth-driven platform for reading, growing, and creating
                impact together. Built by readers, for readers.
              </p>
              <address className="mt-3 grid not-italic">
                <a
                  href={`mailto:${siteConfig.contactEmail}`}
                  className={cn(linkClassName, "w-fit")}
                >
                  <span className="sr-only">Email: </span>
                  {siteConfig.contactEmail}
                </a>
                <a
                  href={siteConfig.contactPhone.href}
                  className={cn(linkClassName, "w-fit")}
                >
                  <span className="sr-only">Phone: </span>
                  {siteConfig.contactPhone.display}
                </a>
              </address>
            </div>

            <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3">
              {footerGroups.map((group) => (
                <nav key={group.title} aria-label={group.title}>
                  <ColumnLabel>{group.title.toLowerCase()}</ColumnLabel>
                  <ul className="mt-2 grid">
                    {group.links.map((link) => (
                      <li key={link.label}>
                        {link.external ? (
                          <a
                            href={link.href}
                            target="_blank"
                            rel="noreferrer"
                            className={linkClassName}
                          >
                            {link.label}
                          </a>
                        ) : (
                          <Link href={link.href} className={linkClassName}>
                            {link.label}
                          </Link>
                        )}
                      </li>
                    ))}
                  </ul>
                </nav>
              ))}
            </div>

            {/* Under the phone number on large screens; at the very end on smaller ones. */}
            <FooterCredits className="order-last grid pt-0.5 lg:order-none" />

            {/* Social icons under "explore", level with the copyright. */}
            <div>
              <ColumnLabel>follow us</ColumnLabel>
              <SocialLinks
                variant="strip"
                networks={[
                  "telegram",
                  "instagram",
                  "facebook",
                  "tiktok",
                  "youtube",
                ]}
                previewMissing
                className="mt-1"
              />
            </div>
          </div>
        </Container>
      </FooterReveal>
    </footer>
  );
}
