"use client";

import { usePathname } from "next/navigation";

import { RiseOnView } from "@/components/layout/footer-motion";
import { NewsletterSignup } from "@/components/layout/newsletter-signup";
import { Container } from "@/components/ui/container";

/**
 * "Let's keep reading together" closing invitation with the newsletter form.
 * Shown on the home page only. It scrolls over the dark footer strip, which is
 * pinned underneath and uncovered at the end of the page (see FooterReveal).
 */
export function FooterClosing() {
  const pathname = usePathname();
  if (pathname !== "/") return null;

  return (
    <section
      aria-labelledby="footer-closing-title"
      className="bg-paper border-ink/10 relative z-10 border-t py-10 sm:py-12"
    >
      <Container>
        <RiseOnView className="grid gap-12 lg:grid-cols-[1fr_minmax(0,34rem)] lg:gap-20">
          <div>
            <h2
              id="footer-closing-title"
              className="font-display text-[clamp(2.75rem,6vw,5.25rem)] leading-[0.95] font-medium tracking-[-0.035em]"
            >
              <span className="rise-line">
                <span>Let’s keep</span>
              </span>
              <span className="rise-line">
                <span>
                  reading <span className="text-brand-orange">together</span>
                </span>
              </span>
            </h2>
            <p className="rise-fade text-ink/65 mt-6 max-w-sm leading-7">
              New reading cycles, blog posts and program news, straight to your
              inbox.
            </p>
          </div>
          <div className="rise-fade self-end [--rise-delay:350ms]">
            <NewsletterSignup />
          </div>
        </RiseOnView>
      </Container>
    </section>
  );
}
