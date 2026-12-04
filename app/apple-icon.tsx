import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// PNG version of app/icon.svg for Safari and iOS home screens (no SVG icon support there).
export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#C2410C",
      }}
    >
      <svg width="120" height="120" viewBox="0 0 64 64" aria-hidden="true">
        <path d="M32 6 54 17 32 28 10 17z" fill="#fff" />
        <path
          d="m10 30 22 11 22-11"
          fill="none"
          stroke="#fff"
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.75"
        />
        <path
          d="m10 42 22 11 22-11"
          fill="none"
          stroke="#fff"
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.5"
        />
      </svg>
    </div>,
    size,
  );
}
