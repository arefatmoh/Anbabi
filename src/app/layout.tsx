import "@fontsource-variable/caveat/wght.css";
import "@fontsource/dm-serif-display/400.css";
import "@fontsource-variable/manrope/wght.css";
import "@fontsource/noto-sans-ethiopic/400.css";
import "@fontsource/noto-sans-ethiopic/600.css";
import "./globals.css";

import type { Metadata, Viewport } from "next";

import { InstallCard } from "@/components/pwa/install-card";
import { ServiceWorkerRegistration } from "@/components/pwa/service-worker-registration";
import { INSTALL_CAPTURE_SCRIPT } from "@/lib/pwa/install-script";
import { WELCOME_SCRIPT } from "@/lib/pwa/welcome";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
  title: {
    default: siteConfig.name,
    template: `%s · ${siteConfig.shortName}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.shortName,
  icons: {
    // Browser tab icon: the helper's book face (the logo favicon stays at /favicon.svg).
    icon: "/favicon-face.svg?v=1",
    apple: "/assets/app/apple-icon-180.png",
  },
  appleWebApp: {
    capable: true,
    title: "Anbabi",
    statusBarStyle: "default",
  },
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    title: siteConfig.name,
    description: siteConfig.description,
    locale: "en_ET",
  },
};

export const viewport: Viewport = {
  themeColor: "#FFFDF9",
  colorScheme: "light",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <a
          href="#main-content"
          className="bg-ink text-cream focus:outline-brand-orange fixed top-3 left-3 z-[100] -translate-y-20 rounded-xl px-4 py-3 font-bold transition focus:translate-y-0 focus:outline-3 focus:outline-offset-2 motion-reduce:transition-none"
        >
          Skip to content
        </a>
        <script dangerouslySetInnerHTML={{ __html: `${INSTALL_CAPTURE_SCRIPT};${WELCOME_SCRIPT}` }} />
        {children}
        <InstallCard />
        <ServiceWorkerRegistration />
      </body>
    </html>
  );
}
