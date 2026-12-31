import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { IBM_Plex_Sans } from "next/font/google";
import { Providers } from "@/components/Providers";
import { BrandSwitcher } from "@/components/BrandSwitcher";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { SiteChrome } from "@/components/SiteChrome";
import { BRAND_SCRIPT, THEME_SCRIPT } from "@/lib/head-scripts";
import "./globals.css";
import { SITE_URL } from "@/lib/site";

// The site's one webfont. IBM Plex is not a variable font, so each weight is listed.
// Italic is used for the accent word in headings. Code uses the system monospace (see globals.css).
const plexSans = IBM_Plex_Sans({
  variable: "--font-plex-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
});

const description = "Live, copyable UX patterns for AI agents: streaming, trust, approval, planning, chat and input. React, Tailwind, shadcn-ready.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Nodeloop: UX patterns for AI agents", template: "%s · Nodeloop" },
  description,
  keywords: ["AI agent UI", "chat UI components", "shadcn", "React", "Tailwind", "human in the loop", "streaming UI"],
  alternates: { canonical: "/" },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
    other: process.env.BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION } : undefined,
  },
  openGraph: {
    type: "website",
    siteName: "Nodeloop",
    title: "Nodeloop: UX patterns for AI agents",
    description,
    url: "/",
  },
  twitter: { card: "summary_large_image", title: "Nodeloop: UX patterns for AI agents", description },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // The font variables go on <html>: Tailwind reads --font-sans at :root, so they must be defined there.
    <html lang="en" suppressHydrationWarning className={plexSans.variable}>
      <head>
        {/* Moves old saved settings to their current keys. The site itself is always light. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        {/* Applies a saved brand colour before the first paint, so there is no flash of the default. */}
        <script dangerouslySetInnerHTML={{ __html: BRAND_SCRIPT }} />
      </head>
      <body
        className="antialiased"
      >
        <a
          href="#content"
          className="fixed left-3 top-3 z-50 -translate-y-20 rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background shadow-lg focus:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Skip to content
        </a>
        <Providers>
          <SiteChrome>
            <Header />
          </SiteChrome>
          <div id="content" tabIndex={-1} className="outline-none">
            {children}
          </div>
          <SiteChrome>
            <Footer />
          </SiteChrome>
        </Providers>
        <BrandSwitcher />
        <Analytics />
      </body>
    </html>
  );
}
