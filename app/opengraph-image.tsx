import { ImageResponse } from "next/og";

export const alt = "YeahTube — Watch, Share & Collect Videos";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "linear-gradient(135deg, #090b10 0%, #0f172a 55%, #0c2742 100%)",
          color: "#f1f5f9",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        {/* Top YeahTube brand emblem */}
        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          <div
            style={{
              width: "68px",
              height: "68px",
              borderRadius: "18px",
              background: "linear-gradient(135deg, #1d4ed8 0%, #2563eb 52%, #06b6d4 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width="44" height="44" viewBox="0 0 40 40" fill="none">
              <path d="M10.5 11.5H16.2L20.5 19.2L17.6 24.2L10.5 11.5Z" fill="#ffffff" />
              <path d="M29.5 11.5H23.8L17.6 22.3V29.5H22.4V23.4L29.5 11.5Z" fill="#bae6fd" />
              <path d="M17.6 22.3L22.4 23.4V29.5H17.6V22.3Z" fill="#ffffff" />
            </svg>
          </div>
          <div style={{ display: "flex", fontSize: "48px", fontWeight: 800, letterSpacing: "-0.04em" }}>
            <span style={{ color: "#ffffff" }}>Yeah</span>
            <span style={{ color: "#38bdf8" }}>Tube</span>
          </div>
        </div>

        {/* Main headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "920px" }}>
          <div
            style={{
              fontSize: "62px",
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
              color: "#ffffff",
            }}
          >
            Watch, share, and collect videos &amp; playlists.
          </div>
          <div
            style={{
              fontSize: "27px",
              fontWeight: 400,
              lineHeight: 1.4,
              color: "#94a3b8",
            }}
          >
            Modern social video platform with 4K streaming, Shorts, photo collections, and curated playlists.
          </div>
        </div>

        {/* Bottom feature pills */}
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          {["4K Streaming", "Shorts", "Photo Galleries", "Playlists"].map((label) => (
            <div
              key={label}
              style={{
                padding: "10px 22px",
                borderRadius: "9999px",
                background: "rgba(56, 189, 248, 0.12)",
                border: "1px solid rgba(56, 189, 248, 0.28)",
                fontSize: "20px",
                fontWeight: 600,
                color: "#e0f2fe",
              }}
            >
              {label}
            </div>
          ))}
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
}
