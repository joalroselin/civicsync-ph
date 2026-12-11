import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { WatchlistProvider } from "./components/WatchlistProvider";
import { SiteFrame } from "./components/SiteFrame";
import { SearchNavigationProvider } from "./components/SearchNavigation";
import { AnnouncementBanner } from "./components/AnnouncementBanner";
import { getSiteSettings } from "@/lib/content";
import { Analytics } from "@vercel/analytics/next";
import { LIGHT_THEME_COLOR, themeScript } from "@/lib/theme";
import { KeyboardShortcuts } from "./components/KeyboardShortcuts";
import { SpeedInsights } from "@vercel/speed-insights/next"

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-display" });

const SITE_URL = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "https://civicsync-ph-gamma.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "CivicSync PH", template: "%s · CivicSync PH" },
  openGraph: { siteName: "CivicSync PH", type: "website", locale: "en_PH" },
  twitter: { card: "summary_large_image" },
  description: "Receipts and a Civic Watchlist for Philippine legislation.",
  manifest: "/manifest.json",
  alternates: {
    types: {
      "application/rss+xml": [
        { url: "/feeds/latest", title: "CivicSync PH: Newly filed bills" },
        { url: "/feeds/moving", title: "CivicSync PH: Bills on the move" },
      ],
    },
  },
  appleWebApp: { capable: true, title: "CivicSync", statusBarStyle: "default" },
  icons: { icon: "/icon.svg", apple: "/apple-touch-icon.png" },
  // Google Search Console ownership (public by design; also see public/google*.html).
  verification: { google: "z8swIy-DYlRIjaahL6l5QGpZ5lBusZxjJv3ABbioRIg" },
};

export const viewport: Viewport = {
  themeColor: LIGHT_THEME_COLOR,
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { socialLinks } = await getSiteSettings();
  return (
    // suppressHydrationWarning: the theme script adds "dark" before React loads.
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="bg-paper font-sans text-gray-900 antialiased">
        <a
          href="#content"
          className="sr-only z-50 rounded-lg bg-navy px-4 py-2 text-sm font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        <WatchlistProvider>
          <SearchNavigationProvider>
            <SiteFrame socialLinks={socialLinks} announcement={<AnnouncementBanner />}>
              {children}
            </SiteFrame>
          </SearchNavigationProvider>
          <KeyboardShortcuts />
        </WatchlistProvider>
        {/* Cookieless, aggregate page-view counts; no personal data or cross-site tracking. */}
        <Analytics />
      </body>
    </html>
  );
}
