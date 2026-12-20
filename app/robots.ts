import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/site";

// Served at /robots.txt
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Tool assets, not pages: the 16 MB model, WASM runtime and PDF worker.
      disallow: ["/models/", "/mediapipe/", "/pdf.worker.min.mjs"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
