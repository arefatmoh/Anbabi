const deploymentOrigin =
  process.env.VERCEL_ENV === "production"
    ? "https://www.anbabi.org"
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000";

const siteUrl = new URL(
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || deploymentOrigin,
).origin;

export const siteConfig = {
  name: "Read & Revive / አንባቢ",
  shortName: "Read & Revive",
  description:
    "A warm reading circle for young people in Ethiopia to read together, reflect deeply, discuss ideas, and grow their voices.",
  telegramUrl: "https://t.me/ReadRevive",
  contactPhone: { display: "+251 92 886 6148", href: "tel:+251928866148" },
  contactEmail: "contact@anbabi.org",
  siteUrl,
} as const;

export const primaryNavigation = [
  { label: "Home", href: "/" },
  { label: "Current Cycle", href: "/current-cycle" },
  { label: "Books", href: "/books" },
  { label: "Programs", href: "/programs" },
  { label: "Blog", href: "/voices" },
  { label: "Learn", href: "/learn" },
  { label: "Shop", href: "/shop" },
] as const;

export type SocialNetwork = "telegram" | "facebook" | "instagram" | "tiktok" | "youtube";

/**
 * Official social profiles. An empty href hides that icon on the live site.
 */
export const socialLinks: readonly { network: SocialNetwork; label: string; href: string }[] = [
  { network: "telegram", label: "Telegram", href: "https://t.me/ReadRevive" },
  { network: "facebook", label: "Facebook", href: "https://www.facebook.com/anbabi.official" },
  { network: "instagram", label: "Instagram", href: "https://www.instagram.com/anbabi.offical?dmpr=MTBrNzkwZGFwdHh4aA==" },
  { network: "tiktok", label: "TikTok", href: "https://vm.tiktok.com/ZS9aLBxh1knDv-VeYwp/" },
  { network: "youtube", label: "YouTube", href: "" },
];

type FooterLink ={ label: string; href: string; external?: boolean };

export const footerGroups: readonly { title: string; links: readonly FooterLink[] }[] = [
  {
    title: "Explore",
    links: [
      { label: "Books", href: "/books" },
      { label: "Programs", href: "/programs" },
      { label: "Blog", href: "/voices" },
      { label: "Learn", href: "/learn" },
      { label: "Shop", href: "/shop" },
    ],
  },
  {
    title: "Community",
    links: [
      { label: "Join a book circle", href: "https://t.me/ReadRevive", external: true },
      { label: "Current cycle", href: "/current-cycle" },
      { label: "Write for us", href: "/contact" },
      { label: "Volunteer with us", href: "/contact#volunteer" },
      { label: "Guidelines", href: "/community-guidelines" },
    ],
  },
  {
    title: "About",
    links: [
      { label: "Our story", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "Privacy", href: "/privacy" },
    ],
  },
];
