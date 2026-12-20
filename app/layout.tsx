import type { Metadata, Viewport } from "next";

import { PrivacyBar } from "@/components/Privacy";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { SITE_URL } from "@/lib/site";

// Brand typeface: Newsreader Variable (weight + optical size axes, upright and italic), self-hosted from npm.
import "@fontsource-variable/newsreader/opsz.css";
import "@fontsource-variable/newsreader/opsz-italic.css";

import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "JhatpatEdit — Free photo, signature & PDF tools",
  description: "Crop, resize and compress photos and signatures to the size forms need, remove backgrounds, turn images into PDFs, merge and compress PDFs — all in your browser. Nothing is uploaded.",
};

// Tints the browser bar on phones to match the charcoal header.
export const viewport: Viewport = { themeColor: "#1f1f21" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body id="top">
        <SiteHeader />
        <PrivacyBar />
        <main>{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
