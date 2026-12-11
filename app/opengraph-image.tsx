import { ImageResponse } from "next/og";

export const alt =
  "Faiz Syaiful Wafa, fullstack developer in training. I build web things by feel.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "#f7f5f0",
        color: "#171512",
        padding: "64px 72px",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", fontSize: 26, fontWeight: 700, letterSpacing: "-0.03em" }}>
          faiz<span style={{ color: "#bc3d18" }}>.</span>
        </div>
        <div style={{ display: "flex", fontSize: 18, color: "#6b675e", letterSpacing: "0.06em" }}>
          FAIZ SYAIFUL WAFA / INDONESIA / BUILDING IN PUBLIC
        </div>
      </div>

      <div
        style={{ display: "flex", gap: 56, alignItems: "center", justifyContent: "space-between" }}
      >
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 760 }}>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              fontSize: 84,
              lineHeight: 0.98,
              fontWeight: 700,
              letterSpacing: "-0.05em",
            }}
          >
            <span>I build web things by&nbsp;</span>
            <span style={{ fontFamily: "Georgia, serif", fontStyle: "italic", color: "#bc3d18" }}>
              feel
            </span>
            <span>.</span>
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 28,
              fontSize: 27,
              color: "#6b675e",
              maxWidth: 640,
            }}
          >
            Fullstack developer in training. Small tools, real repositories, and a public learning
            trail.
          </div>
        </div>

        <svg width="280" height="280" viewBox="0 0 480 480" style={{ flexShrink: 0 }}>
          <g fill="none" stroke="#171512" strokeWidth="1.4">
            <ellipse
              cx="240"
              cy="240"
              rx="212"
              ry="68"
              transform="rotate(-18 240 240)"
              opacity="0.22"
            />
            <ellipse
              cx="240"
              cy="240"
              rx="212"
              ry="68"
              transform="rotate(66 240 240)"
              opacity="0.14"
            />
            <polygon points="240,62 394,151 394,329 240,418 86,329 86,151" opacity="0.3" />
            <polygon points="240,112 352,176 352,304 240,368 128,304 128,176" opacity="0.45" />
            <path
              d="M240 62 128 176M240 62l112 114M394 151v178M394 329 240 368M240 418 86 329M86 151l42 153"
              opacity="0.18"
            />
            <path
              d="M240 112 352 304M240 112 128 304M352 176 240 368M128 176l224 128"
              opacity="0.18"
            />
          </g>
          <g fill="#171512">
            <polygon points="240,240 240,170 300,205" opacity="0.85" />
            <polygon points="240,240 300,205 300,275" opacity="0.7" />
            <polygon points="240,240 300,275 240,310" opacity="0.55" />
            <polygon points="240,240 240,310 180,275" opacity="0.45" />
            <polygon points="240,240 180,275 180,205" opacity="0.6" />
            <polygon points="240,240 180,205 240,170" opacity="0.75" />
          </g>
          <path d="M240 62A178 178 0 0 1 394 151" fill="none" stroke="#bc3d18" strokeWidth="2.2" />
          <circle cx="394" cy="151" r="6" fill="#bc3d18" />
        </svg>
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          borderTop: "1px solid #d4cec0",
          paddingTop: 24,
          fontSize: 19,
          color: "#6b675e",
        }}
      >
        <span>github.com/f-wafa</span>
        <span>f-wafa.vercel.app</span>
      </div>
    </div>,
    size,
  );
}
