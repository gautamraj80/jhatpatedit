import type { NextConfig } from "next";

/**
 * Content Security Policy. `connect-src 'self'` means the browser itself refuses to send data to any
 * other server — this enforces "your files never leave your device", not just promises it.
 *  - 'unsafe-inline' scripts/styles: needed by Next.js hydration and React inline styles.
 *  - 'wasm-unsafe-eval': lets the MediaPipe background-removal model (WebAssembly) run.
 *  - blob:/data:: local object URLs for previews, downloads and the pdf.js worker.
 */
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "font-src 'self'",
  "connect-src 'self' blob: data:",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const SECURITY_HEADERS = [
  { key: "Content-Security-Policy", value: CSP },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "no-referrer" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

// Large tool assets (model, WASM, PDF worker) rarely change: let browsers cache them for a week.
const ASSET_CACHE = [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  async headers() {
    // The dev server needs eval for hot reload, so the strict policy is applied to production builds only.
    if (process.env.NODE_ENV !== "production") return [];
    return [
      { source: "/:path*", headers: SECURITY_HEADERS },
      { source: "/models/:path*", headers: ASSET_CACHE },
      { source: "/mediapipe/:path*", headers: ASSET_CACHE },
      { source: "/pdf.worker.min.mjs", headers: ASSET_CACHE },
    ];
  },
  webpack: (config) => {
    // pdfjs-dist has an optional Node-only "canvas" dependency that must not be bundled for the browser.
    config.resolve.alias = { ...config.resolve.alias, canvas: false };
    return config;
  },
};

export default nextConfig;
