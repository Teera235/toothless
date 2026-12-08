/** test-001: the 10-second render spike (talking shadow). Kept so the spike still renders. */
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import hero from "../../characters/test-hero.json";
import type { Timeline } from "../lib/timeline";
import { Character } from "../scene/Character";
import { GroundShadow, World } from "../scene/World";
import type { CharacterConfig, Shot } from "../types";
import { idle, type StoryDef } from "./common";

const shots = (tl: Timeline): Shot[] => {
  const end = tl.end;
  const caps = tl.ep.captions;
  const twist = caps[caps.length - 3]?.startFrame ?? Math.floor(end * 0.65);
  const hookEnd = Math.min(45, twist);
  return [
    { from: 0, to: hookEnd, pos: [[0, 3.2, 11], [0.4, 2.3, 6.2]], target: [[0, 1.6, 0], [0, 1.9, 0]] },
    { from: hookEnd, to: twist, pos: [[0.4, 2.3, 6.2], [-1.2, 2.0, 5.4]], target: [[0, 1.9, 0], [0, 1.6, 0]] },
    { from: twist, to: end, pos: [[1.4, 2.8, 7.6], [1.0, 2.3, 6.6]], target: [[0, 1.8, 0], [0, 1.3, 0.3]] },
  ];
};

const Scene: React.FC<{ tl: Timeline }> = ({ tl }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const caps = tl.ep.captions;
  const whisper = caps[caps.length - 1]?.startFrame ?? tl.end - 20;
  const turn = spring({ frame: f - whisper - 6, fps, config: { damping: 14, stiffness: 90 } });
  const pose = { ...idle(f, tl.mouth("A", f)), yaw: turn * Math.PI * 0.95 };
  const lean = interpolate(f, [whisper - 30, whisper], [0, 0.35], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const stretch = 1 + 0.25 * Math.sin(Math.max(0, f - whisper + 30) * 0.12) * (lean / 0.35);
  return (
    <group>
      <World />
      <GroundShadow stretch={stretch} lean={lean} />
      <Character cfg={hero as unknown as CharacterConfig} pose={pose} />
    </group>
  );
};

export const testStory: StoryDef = { shots, Scene, background: "#a7dcff" };
