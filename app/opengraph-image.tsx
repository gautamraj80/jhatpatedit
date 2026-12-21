import { ImageResponse } from "next/og";

// Preview image shown when a link is shared (WhatsApp, X, Facebook, LinkedIn). Generated at build time.
export const alt = "JhatpatEdit — free image compressor, resizer and PDF tools. Files never leave your device.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "72px 80px", background: "#1f1f21", color: "#fff" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <div style={{ width: 84, height: 84, borderRadius: 18, background: "#d7152f", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="56" height="56" viewBox="0 0 64 64">
              <path d="M35.5 9 16 36.5h14L27.5 55 48 27.5H34z" fill="#ffffff" />
            </svg>
          </div>
          <div style={{ display: "flex", fontSize: 54, fontWeight: 700, fontStyle: "italic" }}>
            Jhatpat<span style={{ color: "#ff4d63" }}>Edit</span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", fontSize: 74, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 }}>Compress &amp; resize images, make PDFs — free.</div>
          <div style={{ display: "flex", fontSize: 32, color: "#c9c9ce" }}>Photo &amp; signature resizer · Image compressor · Remove background · PDF tools</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14, alignSelf: "flex-start", padding: "14px 26px", borderRadius: 999, background: "#d7152f", fontSize: 30, fontWeight: 700 }}>
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="4" y="10" width="16" height="11" rx="2" />
            <path d="M8 10V7a4 4 0 0 1 8 0v3" />
          </svg>
          Your files never leave your device
        </div>
      </div>
    ),
    size,
  );
}
