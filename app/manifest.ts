import type { MetadataRoute } from "next";

// Served at /manifest.webmanifest: name, colours and icons for Android "Add to Home screen".
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "JhatpatEdit — Free photo, signature & PDF tools",
    short_name: "JhatpatEdit",
    description: "Resize photos and signatures, remove backgrounds, make and compress PDFs — privately, in your browser.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#1f1f21",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
