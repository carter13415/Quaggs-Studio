import { ImageResponse } from "next/og";

export const alt = "Quaggy Studios: Building Better Gaming Experiences.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "linear-gradient(135deg, #0e0d12 0%, #16141c 60%, #2a1a52 100%)",
          color: "#ece8f2",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 36, fontWeight: 700 }}>
          <div style={{ width: 56, height: 56, background: "#7b4ae2", borderRadius: 4 }} />
          Quaggy Studios
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.05 }}>Building Better Gaming Experiences.</div>
          <div style={{ fontSize: 30, color: "#a59fb3" }}>Minecraft servers, Roblox development and gaming graphics</div>
        </div>
      </div>
    ),
    size,
  );
}
