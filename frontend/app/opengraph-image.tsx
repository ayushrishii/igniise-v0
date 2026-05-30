import { ImageResponse } from "next/og";

export const alt = "igniise — Not managed. Engineered.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0b1020",
          padding: "84px",
          color: "#ffffff",
        }}
      >
        <div
          style={{
            fontSize: 30,
            letterSpacing: "0.28em",
            textTransform: "uppercase",
            color: "#9aa6d6",
          }}
        >
          A Private Intelligence House
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 132, fontWeight: 700, letterSpacing: "-0.04em" }}>
            igniise
          </div>
          <div style={{ fontSize: 48, color: "#c9d2f0", marginTop: 8 }}>
            Not managed. Engineered.
          </div>
        </div>
        <div style={{ fontSize: 26, color: "#8b96c4" }}>
          Live cross-asset readings · architecture-grade intelligence
        </div>
      </div>
    ),
    { ...size }
  );
}
