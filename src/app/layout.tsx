import type { Metadata, Viewport } from "next";
import { Anton, Baloo_2, Bricolage_Grotesque, Instrument_Serif, Space_Mono, Unbounded } from "next/font/google";
import SmoothScroll from "@/components/SmoothScroll";
import { site } from "@/data/site";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
});

const spaceMono = Space_Mono({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-space-mono",
  display: "swap",
  preload: false,
});

/* Per-category display faces (see Theme["font"] in src/data/categories.ts). */
const instrument = Instrument_Serif({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-instrument",
  display: "swap",
  preload: false,
});

const anton = Anton({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-anton",
  display: "swap",
});

const unbounded = Unbounded({
  subsets: ["latin"],
  variable: "--font-unbounded",
  display: "swap",
  preload: false,
});

/* The home title, set in Devanagari: झक्कास. */
const baloo = Baloo_2({
  weight: "800",
  subsets: ["devanagari"],
  variable: "--font-baloo",
  display: "swap",
});

/*
 * Runs before first paint: marks scripting on, and turns on lite mode
 * (data-lite on <html>) for low-end devices: 4 or fewer cores, 4 GB or less
 * of memory, Data Saver, or a reduced-motion setting. Lite mode drops WebGL,
 * video, blur and ambient animation; see globals.css and src/lib/device.ts.
 */
const BOOT = `(function(){var d=document.documentElement;d.classList.add('js');try{var n=navigator,c=n.connection||{},m=n.deviceMemory,h=n.hardwareConcurrency;var lite=(h&&h<=4)||(m&&m<=4)||c.saveData||/(^|-)2g$/.test(c.effectiveType||'')||matchMedia('(prefers-reduced-motion: reduce)').matches;if(lite)d.setAttribute('data-lite','')}catch(e){}})();`;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name}: pick a vibe, play its top 50`, template: `%s | ${site.name}` },
  description: site.description,
  keywords: [...site.keywords],
  applicationName: site.name,
  alternates: { canonical: "/" },
  category: "music",
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  manifest: "/site.webmanifest",
  openGraph: {
    title: site.name,
    description: site.description,
    url: site.url,
    siteName: site.name,
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: site.name,
    description: site.description,
    ...(site.twitterCreator ? { creator: site.twitterCreator } : {}),
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  appleWebApp: { capable: true, title: site.name, statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: "#07050a",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const fonts = [bricolage, spaceMono, instrument, anton, unbounded, baloo].map((f) => f.variable).join(" ");
  return (
    <html lang="en" className={`h-full antialiased ${fonts}`} suppressHydrationWarning>
      <head>
        {/* Marks scripting as on before paint, so reveal-on-load text can start hidden only then. */}
        <script dangerouslySetInnerHTML={{ __html: BOOT }} />
        {/* Covers and the player come from YouTube: open those connections early. */}
        <link rel="preconnect" href="https://i.ytimg.com" />
        <link rel="preconnect" href="https://www.youtube.com" />
        <link rel="dns-prefetch" href="https://www.youtube-nocookie.com" />
      </head>
      <body className="flex min-h-full flex-col bg-night font-sans text-white">
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
