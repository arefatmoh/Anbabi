import type { SocialNetwork } from "@/lib/site";
import { socialLinks } from "@/lib/site";
import { cn } from "@/lib/utils";

const iconPaths: Record<SocialNetwork, string> = {
  telegram:
    "M21.4 4.3 18.3 19c-.2 1-.8 1.3-1.7.8l-4.6-3.4-2.2 2.1c-.3.3-.5.5-1 .5l.3-4.7 8.6-7.8c.4-.3-.1-.5-.6-.2L6.5 13 2 11.6c-1-.3-1-1 .2-1.5l17.6-6.8c.8-.3 1.5.2 1.6 1Z",
  facebook:
    "M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21h3Z",
  instagram:
    "M12 7.4a4.6 4.6 0 1 0 0 9.2 4.6 4.6 0 0 0 0-9.2Zm0 7.6a3 3 0 1 1 0-6 3 3 0 0 1 0 6Zm4.8-8.8a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2ZM12 3.6c-2.3 0-2.6 0-3.5.1-3.1.1-4.8 1.9-4.9 4.9-.1.9-.1 1.2-.1 3.4s0 2.6.1 3.5c.1 3 1.8 4.8 4.9 4.9.9.1 1.2.1 3.5.1s2.6 0 3.5-.1c3-.1 4.8-1.9 4.9-4.9.1-.9.1-1.2.1-3.5s0-2.5-.1-3.4c-.1-3-1.9-4.8-4.9-4.9-.9-.1-1.2-.1-3.5-.1Z",
  tiktok:
    "M16.6 3h-3v12.2a2.6 2.6 0 1 1-1.9-2.5V9.6a5.7 5.7 0 1 0 4.9 5.6V9a7 7 0 0 0 4 1.3V7.2a4 4 0 0 1-4-4.2Z",
  youtube:
    "M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4a2.5 2.5 0 0 0-1.8 1.8C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8ZM10 15V9l5.2 3L10 15Z",
};

const variantStyles = {
  bar: {
    list: "gap-1",
    link: "size-8 hover:bg-white/10 hover:text-brand-orange",
    icon: "size-4",
  },
  footer: {
    list: "-ml-2 gap-1",
    link: "size-10 text-white hover:-translate-y-0.5 hover:text-ink",
    icon: "size-6",
  },
  /** Large white round buttons for orange banners. */
  band: {
    list: "flex-wrap gap-3",
    link: "size-12 bg-paper text-ink hover:-translate-y-0.5 hover:bg-ink hover:text-white",
    icon: "size-5",
  },
  /** Plain icons (no circles) for the dark footer strip. */
  strip: {
    list: "-ml-2 flex-wrap gap-1",
    link: "size-9 text-white/85 hover:-translate-y-0.5 hover:text-white",
    icon: "size-5",
  },
} as const;

function SocialIcon({ network, className }: { network: SocialNetwork; className: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className}>
      <path fill="currentColor" fillRule="evenodd" d={iconPaths[network]} />
    </svg>
  );
}

export function SocialLinks({
  networks,
  variant = "bar",
  previewMissing = false,
  className,
}: {
  networks?: readonly SocialNetwork[];
  variant?: keyof typeof variantStyles;
  /** Show networks without a confirmed URL as dimmed icons, in development only. */
  previewMissing?: boolean;
  className?: string;
}) {
  const styles = variantStyles[variant];
  const showPending = previewMissing && process.env.NODE_ENV === "development";
  const ordered = networks
    ? networks.flatMap((network) => socialLinks.filter((link) => link.network === network))
    : socialLinks;
  const links = ordered.filter((link) => link.href || showPending);
  if (links.length === 0) return null;

  return (
    <ul className={cn("flex items-center", styles.list, className)} aria-label="Social media">
      {links.map((link) => (
        <li key={link.network}>
          {link.href ? (
            <a
              href={link.href}
              target="_blank"
              rel="noreferrer"
              aria-label={`Read & Revive on ${link.label}`}
              title={link.label}
              className={cn(
                "focus-visible:outline-brand-orange inline-flex items-center justify-center rounded-full transition focus-visible:outline-2 focus-visible:outline-offset-2",
                styles.link,
              )}
            >
              <SocialIcon network={link.network} className={styles.icon} />
            </a>
          ) : (
            <span
              title={`${link.label}: add the URL in src/lib/site.ts`}
              className={cn("inline-flex items-center justify-center rounded-full opacity-45", styles.link)}
            >
              <SocialIcon network={link.network} className={styles.icon} />
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
