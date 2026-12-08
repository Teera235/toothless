import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/Kanit";
import type { Caption } from "./types";

const { fontFamily } = loadFont("normal", { weights: ["700"], subsets: ["thai", "latin"] });

/**
 * Safe zone: all three platforms leave roughly a 900x1400 box clear of UI.
 * Captions sit in the lower-middle of that box, above TikTok/Shorts bottom UI (~300-320px).
 */
const CAPTION_CENTER_Y = 1220;
const SAFE_WIDTH = 860;

export const Captions: React.FC<{ captions: Caption[] }> = ({ captions }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const active = captions.find((c) => frame >= c.startFrame && frame < c.endFrame);
  if (!active) return null;

  const pop = spring({ frame: frame - active.startFrame, fps, config: { damping: 12, stiffness: 220 } });
  const scale = 0.7 + 0.3 * pop;

  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          top: CAPTION_CENTER_Y,
          left: (1080 - SAFE_WIDTH) / 2,
          width: SAFE_WIDTH,
          transform: `translateY(-50%) scale(${scale})`,
          textAlign: "center",
          fontFamily,
          fontWeight: 700,
          fontSize: 96,
          lineHeight: 1.35,
          color: "#ffffff",
          WebkitTextStroke: "16px #1b1b2b",
          paintOrder: "stroke fill",
          textShadow: "0 8px 0 rgba(27,27,43,0.55)",
          wordBreak: "keep-all",
        }}
      >
        {active.text}
      </div>
    </AbsoluteFill>
  );
};
