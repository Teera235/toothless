import { useThree } from "@react-three/fiber";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import type { Pose } from "../scene/Character";
import type { Timeline } from "../lib/timeline";
import { lerp3 } from "../lib/timeline";
import type { HumanoidConfig, Shot } from "../types";

/** Idle + talking pose: breathing bob, small arm sway, talking pulses the body. */
export const idle = (f: number, talking: number, phase = 0): Pose => ({
  mouth: talking,
  yaw: 0,
  bob: 0.02 * Math.sin(f * 0.12 + phase) + 0.03 * talking,
  armL: 0.08 * Math.sin(f * 0.1 + phase) - 0.2 * talking,
  armR: -0.08 * Math.sin(f * 0.1 + phase + 1),
  headTilt: 0.05 * Math.sin(f * 0.07 + phase),
});

/** Camera shake 0..1 per frame (impacts, magic moments); deterministic wobble. */
export const shakeOffset = (f: number, amount: number): [number, number] =>
  amount <= 0 ? [0, 0] : [amount * 0.12 * Math.sin(f * 2.3) * Math.cos(f * 0.7), amount * 0.1 * Math.sin(f * 3.1 + 1)];

export const CameraRig: React.FC<{ shots: Shot[]; shake?: (f: number) => number }> = ({ shots, shake }) => {
  const frame = useCurrentFrame();
  const camera = useThree((s) => s.camera);
  const shot = shots.find((s) => frame >= s.from && frame < s.to) ?? shots[shots.length - 1];
  const t = interpolate(frame, [shot.from, Math.max(shot.to - 1, shot.from + 1)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.sin),
  });
  const p = lerp3(shot.pos[0], shot.pos[1], t);
  const q = lerp3(shot.target[0], shot.target[1], t);
  // frame-driven, so mutating during render is deterministic: Remotion re-renders every frame
  const [sx, sy] = shakeOffset(frame, shake ? shake(frame) : 0);
  camera.position.set(p[0] + sx, p[1] + sy, p[2]);
  camera.lookAt(q[0] + sx * 0.5, q[1] + sy * 0.5, q[2]);
  return null;
};

/** Recolor a character config for an extra (keeps the rig, swaps colors/accessories). */
export const variant = (base: HumanoidConfig, id: string, colors: Partial<HumanoidConfig["colors"]>, accessories?: HumanoidConfig["accessories"]): HumanoidConfig => ({
  ...base,
  id,
  colors: { ...base.colors, ...colors },
  accessories: accessories ?? base.accessories,
});

export type StoryDef = {
  shots: (tl: Timeline) => Shot[];
  Scene: React.FC<{ tl: Timeline }>;
  Overlay?: React.FC<{ tl: Timeline }>;
  /** camera shake amount 0..1 at a frame */
  shake?: (tl: Timeline, f: number) => number;
  background: string;
  /** vertical field of view in degrees (default 38; 9:16 frames need ~52 to fit a full scene) */
  fov?: number;
};
