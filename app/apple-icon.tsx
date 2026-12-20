import { ImageResponse } from "next/og";

// Home-screen icon for iPhone/iPad (180×180 PNG), generated at build time.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#d7152f" }}>
        <svg width="112" height="112" viewBox="0 0 64 64">
          <path d="M35.5 9 16 36.5h14L27.5 55 48 27.5H34z" fill="#ffffff" />
        </svg>
      </div>
    ),
    size,
  );
}
