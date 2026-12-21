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
  title: { default: "JhatpatEdit — Free Image Compressor, Resizer & PDF Tools", template: "%s | JhatpatEdit" },
  description: "Compress and resize images, resize photos and signatures for forms, remove backgrounds, convert images to PDF, merge and compress PDFs — free, in your browser. Nothing is uploaded.",
  applicationName: "JhatpatEdit",
  openGraph: { type: "website", siteName: "JhatpatEdit", locale: "en_IN" },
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
