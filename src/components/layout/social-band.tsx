import { SocialLinks } from "@/components/layout/social-links";
import { Container } from "@/components/ui/container";
import { cn } from "@/lib/utils";

/**
 * Compact orange banner inviting readers to continue the conversation on
 * Anbabi's social channels. Only profiles with a link in src/lib/site.ts show
 * on the live site; the others appear dimmed in development as a reminder.
 */
export function SocialBand({
  eyebrow = "Discussion platform",
  title = "Continue the conversation.",
  description = "Follow the reading, respond to prompts, and bring your own questions.",
  className,
}: {
  eyebrow?: string;
  title?: string;
  description?: string;
  className?: string;
}) {
  return (
    <section
      className={cn("bg-brand-orange text-ink py-10 sm:py-12", className)}
    >
      <Container className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="font-note text-ink/70 text-xl font-bold">{eyebrow}</p>
          <h2 className="font-display mt-1 text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">
            {title}
          </h2>
          <p className="text-ink/75 mt-2 max-w-xl text-sm leading-6 sm:text-base">
            {description}
          </p>
        </div>
        <SocialLinks
          variant="band"
          networks={["telegram", "facebook", "instagram", "tiktok", "youtube"]}
          previewMissing
          className="lg:shrink-0"
        />
      </Container>
    </section>
  );
}
