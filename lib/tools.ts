import type { IconName } from "@/components/Icon";

/** Every tool, in display order. Used by the header, footer, home page, /tools and the sitemap. */
export type Tool = { href: string; icon: IconName; title: string; short: string; text: string; group: "image" | "pdf" };

export const TOOLS: Tool[] = [
  { href: "/", icon: "image", title: "Photo & signature editor", short: "Photo editor", text: "Crop and resize your photo, signature or thumb impression to the exact px, cm and KB a form asks for.", group: "image" },
  { href: "/image-compressor", icon: "compress", title: "Image compressor", short: "Compress image", text: "Reduce JPG, PNG and WebP images to 20 KB, 50 KB, 100 KB or any size — many at once.", group: "image" },
  { href: "/image-resizer", icon: "crop", title: "Image resizer", short: "Resize image", text: "Resize in pixels, percent, cm, mm or inches, keep proportions and set the DPI.", group: "image" },
  { href: "/tools/remove-background", icon: "user", title: "Remove background", short: "Remove background", text: "White or transparent background for passport photos — or clean up a signature or handwritten page.", group: "image" },
  { href: "/tools/images-to-pdf", icon: "file", title: "Images to PDF", short: "Images to PDF", text: "Combine as many photos or scans as you like into one PDF.", group: "pdf" },
  { href: "/tools/pdf-compress", icon: "compress", title: "Compress PDF", short: "Compress PDF", text: "Shrink scanned PDFs so they fit the upload limit.", group: "pdf" },
  { href: "/tools/pdf-merge", icon: "merge", title: "Merge PDF", short: "Merge PDF", text: "Put certificates, mark sheets and ID proofs into one PDF, in your order.", group: "pdf" },
];
