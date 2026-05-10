"use client";

export default function GlobalError({
  reset,
}: {
  reset: () => void;
}) {
  return (
    <html lang="en-CA">
      <body
        style={{
          background: "#fcfffc",
          color: "#041007",
          fontFamily: "system-ui, sans-serif",
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px",
          textAlign: "center",
        }}
      >
        <p
          style={{
            fontSize: "11px",
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: "#18206f",
            marginBottom: "24px",
          }}
        >
          Critical Error
        </p>
        <h1
          style={{
            fontSize: "clamp(22px, 4vw, 36px)",
            fontWeight: 600,
            lineHeight: 1.2,
            marginBottom: "16px",
            maxWidth: "480px",
          }}
        >
          A component failed. Not the thesis. The system.
        </h1>
        <button
          onClick={reset}
          style={{
            marginTop: "32px",
            padding: "12px 24px",
            background: "#18206f",
            color: "#fcfffc",
            border: "none",
            cursor: "pointer",
            fontSize: "11px",
            letterSpacing: "0.18em",
            textTransform: "uppercase",
          }}
        >
          Try again
        </button>
      </body>
    </html>
  );
}
