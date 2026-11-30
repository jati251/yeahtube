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
          background: "linear-gradient(135deg, #0f0f0f 0%, #171717 55%, #241016 100%)",
          color: "#f1f1f1",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        {/* Top brand badge */}
        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          <div
            style={{
              width: "76px",
              height: "54px",
              borderRadius: "16px",
              background: "#ff2d55",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width="30" height="30" viewBox="0 0 24 24" fill="#ffffff">
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
          <span
            style={{
              fontSize: "44px",
              fontWeight: 800,
              letterSpacing: "-0.04em",
              color: "#ffffff",
            }}
          >
            YeahTube
          </span>
        </div>

        {/* Main headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "920px" }}>
          <div
            style={{
              fontSize: "64px",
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
              fontSize: "28px",
              fontWeight: 400,
              lineHeight: 1.4,
              color: "#aaaaaa",
            }}
          >
            Modern social video platform with 4K streaming, Shorts, photo collections, and curated playlists.
          </div>
        </div>

        {/* Bottom pill bar */}
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          {["4K Streaming", "Shorts", "Photo Galleries", "Playlists"].map((label) => (
            <div
              key={label}
              style={{
                padding: "10px 22px",
                borderRadius: "9999px",
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.12)",
                fontSize: "20px",
                fontWeight: 600,
                color: "#f1f1f1",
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
