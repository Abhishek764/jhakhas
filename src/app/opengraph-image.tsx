import { ImageResponse } from "next/og";
import { site } from "@/data/site";

export const alt = `${site.name}: pick a vibe, play its top 50`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/* Link-preview card. Colours mirror the logo tokens in globals.css (an image route cannot read CSS). */
const INK = "#02030c";
const WHITE = "#ffffff";
const GOLD = "#ffcf1a";

function Dots() {
  const dot = (filled: boolean) => ({
    width: 64,
    height: 64,
    borderRadius: 999,
    background: filled ? WHITE : "transparent",
    border: filled ? "none" : `8px solid ${WHITE}`,
  });
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div style={{ display: "flex", gap: 18 }}>
        <div style={dot(true)} />
        <div style={dot(false)} />
      </div>
      <div style={{ display: "flex", gap: 18 }}>
        <div style={dot(true)} />
        <div style={dot(true)} />
      </div>
    </div>
  );
}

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
          padding: 80,
          color: WHITE,
          backgroundColor: INK,
          backgroundImage:
            "radial-gradient(circle at 20% 20%, #1ab8ff 0%, transparent 45%), radial-gradient(circle at 80% 70%, #ffcf1a 0%, transparent 45%), radial-gradient(circle at 60% 10%, #ff4fb3 0%, transparent 35%)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 36 }}>
          <Dots />
          <div style={{ fontSize: 150, fontWeight: 600, letterSpacing: -8 }}>jhakhas</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ fontSize: 56, fontWeight: 600 }}>Pick a vibe. Play its top 50.</div>
          <div style={{ fontSize: 32, color: GOLD }}>Ranked by YouTube views, with what&rsquo;s viral on Reels.</div>
        </div>
      </div>
    ),
    size,
  );
}
