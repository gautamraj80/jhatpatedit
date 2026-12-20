/** The live site. Used in robots.txt, sitemap.xml and page metadata. */
const PRODUCTION_URL = "https://www.jhatpatedit.in";

/**
 * 1. NEXT_PUBLIC_SITE_URL, if set (only needed to override the domain).
 * 2. Any production build (Vercel production and preview): the live domain, so search engines
 *    always see the one real address.
 * 3. Local development: localhost.
 */
function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/+$/, "");
  if (process.env.NODE_ENV === "production") return PRODUCTION_URL;
  return "http://localhost:3000";
}

export const SITE_URL = resolveSiteUrl();

/** Every public page, used by the sitemap. Add new tool pages here. */
export const PAGES: { path: string; priority: number }[] = [
  { path: "/", priority: 1 },
  { path: "/tools/remove-background", priority: 0.9 },
  { path: "/tools/images-to-pdf", priority: 0.9 },
  { path: "/tools/pdf-compress", priority: 0.9 },
  { path: "/tools/pdf-merge", priority: 0.9 },
  { path: "/tools", priority: 0.6 },
];
