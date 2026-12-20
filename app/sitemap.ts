import type { MetadataRoute } from "next";

import { PAGES, SITE_URL } from "@/lib/site";

// Served at /sitemap.xml. Regenerated on every build, so lastModified is the deploy date.
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return PAGES.map(({ path, priority }) => ({
    url: `${SITE_URL}${path}`,
    lastModified,
    changeFrequency: "monthly",
    priority,
  }));
}
