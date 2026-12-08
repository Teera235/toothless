import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Audio, Easing, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import hero from "../characters/test-hero.json";
import { Captions } from "./Captions";
import { Character, Pose } from "./scene/Character";
import { GroundShadow, World } from "./scene/World";
import type { CharacterConfig, EpisodeData, Shot, Vec3 } from "./types";

export type EpisodeProps = { episodeFile: string; voiceFile: string; episode: EpisodeData | null };

const lerp3 = (a: Vec3, b: Vec3, t: number): Vec3 => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

/** Shot list as data. Frame ranges are derived from caption timing so they follow the voice. */
function buildShots(ep: EpisodeData): Shot[] {
  const end = ep.durationInFrames;
  const twist = ep.captions[ep.captions.length - 3]?.startFrame ?? Math.floor(end * 0.65);
  const hookEnd = Math.min(45, twist);
  return [
    // hook: fast push-in from wide so the first 1.5s already moves
    { from: 0, to: hookEnd, pos: [[0, 3.2, 11], [0.4, 2.3, 6.2]], target: [[0, 1.6, 0], [0, 1.9, 0]] },
    // setup: slow drift across the square
    { from: hookEnd, to: twist, pos: [[0.4, 2.3, 6.2], [-1.2, 2.0, 5.4]], target: [[0, 1.9, 0], [0, 1.6, 0]] },
    // turn: close on the face, then ease in for the whisper
    // 9:16 with fov 38 gives only ~22° horizontally: stay >= ~6.5 units away to keep the
    // whole body plus the leaning shadow in frame after the spin
    { from: twist, to: end, pos: [[1.4, 2.8, 7.6], [1.0, 2.3, 6.6]], target: [[0, 1.8, 0], [0, 1.3, 0.3]] },
  ];
}

const CameraRig: React.FC<{ shots: Shot[] }> = ({ shots }) => {
  const frame = useCurrentFrame();
  const camera = useThree((s) => s.camera);
  const shot = shots.find((s) => frame >= s.from && frame < s.to) ?? shots[shots.length - 1];
  const t = interpolate(frame, [shot.from, Math.max(shot.to - 1, shot.from + 1)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const p = lerp3(shot.pos[0], shot.pos[1], t);
  const q = lerp3(shot.target[0], shot.target[1], t);
  // frame-driven, so mutating during render is deterministic: Remotion re-renders every frame
  camera.position.set(p[0], p[1], p[2]);
  camera.lookAt(q[0], q[1], q[2]);
  return null;
};

export const Episode: React.FC<EpisodeProps> = ({ episode, voiceFile }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  if (!episode) return null;

  const shots = buildShots(episode);
  const caps = episode.captions;
  const whisper = caps[caps.length - 1]?.startFrame ?? episode.durationInFrames - 20;

  // twist: after "หันหลังสิ" the character spins around to look behind
  const turn = spring({ frame: frame - whisper - 6, fps, config: { damping: 14, stiffness: 90 } });
  const talking = episode.mouth[frame] ?? 0;
  const pose: Pose = {
    mouth: talking,
    yaw: turn * Math.PI * 0.95,
    bob: 0.03 * Math.sin(frame * 0.25) + 0.04 * talking,
    armL: 0.12 * Math.sin(frame * 0.17) - 0.25 * talking,
    armR: -0.12 * Math.sin(frame * 0.17 + 1),
    headTilt: 0.06 * Math.sin(frame * 0.09),
  };

  // the shadow stays still while everyone else's would chatter, then leans in for the whisper
  const lean = interpolate(frame, [whisper - 30, whisper], [0, 0.35], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const stretch = 1 + 0.25 * Math.sin(Math.max(0, frame - whisper + 30) * 0.12) * (lean / 0.35);

  return (
    <AbsoluteFill style={{ backgroundColor: "#a7dcff" }}>
      <ThreeCanvas width={width} height={height} camera={{ fov: 38, near: 0.1, far: 100, position: [0, 3, 11] }}>
        <CameraRig shots={shots} />
        <World />
        <GroundShadow stretch={stretch} lean={lean} />
        <Character cfg={hero as unknown as CharacterConfig} pose={pose} />
      </ThreeCanvas>
      <Captions captions={caps} />
      <Audio src={staticFile(voiceFile)} />
    </AbsoluteFill>
  );
};
