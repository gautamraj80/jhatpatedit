import { TOOLS } from "./tools";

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

/** Every public page, used by the sitemap: every tool (see lib/tools.ts), the tools index, about and privacy. */
export const PAGES: { path: string; priority: number }[] = [
  ...TOOLS.map((tool) => ({ path: tool.href, priority: tool.href === "/" ? 1 : 0.9 })),
  { path: "/tools", priority: 0.7 },
  { path: "/faq", priority: 0.6 },
  { path: "/about", priority: 0.5 },
  { path: "/privacy", priority: 0.5 },
];
