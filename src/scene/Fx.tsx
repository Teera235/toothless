/**
 * Frame-driven VFX: everything is a pure function of the frame, so renders stay deterministic.
 * Bright unlit materials with additive blending read as "glow" without a post-processing pass.
 */
import { AdditiveBlending } from "three";
import type { Vec3 } from "../types";

/** Stable pseudo-random 0..1 from integers (no Math.random: renders must repeat exactly). */
export const hash = (i: number, seed = 0) => {
  const x = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const PALETTE = ["#fff6a8", "#ffd23f", "#ff9ed2", "#a8f0ff", "#ffffff"];

/**
 * A burst of glowing bits flying out from `at`, starting on frame `start`.
 * Bits arc under light gravity, spin and shrink out over `life` frames.
 */
export const Sparkles: React.FC<{
  frame: number;
  start: number;
  at: Vec3;
  count?: number;
  speed?: number;
  life?: number;
  size?: number;
  seed?: number;
  colors?: string[];
  up?: number;
}> = ({ frame, start, at, count = 28, speed = 2.6, life = 40, size = 0.09, seed = 1, colors = PALETTE, up = 1.2 }) => {
  const t = frame - start;
  if (t < 0 || t > life) return null;
  const s = t / 30;
  return (
    <group position={at}>
      {Array.from({ length: count }, (_, i) => {
        const th = hash(i, seed) * Math.PI * 2;
        const el = (hash(i, seed + 1) - 0.25) * Math.PI * 0.8;
        const v = speed * (0.45 + 0.75 * hash(i, seed + 2));
        const dir: Vec3 = [Math.cos(th) * Math.cos(el), Math.sin(el) + up * 0.3, Math.sin(th) * Math.cos(el)];
        const x = dir[0] * v * s, y = dir[1] * v * s - 2.2 * s * s, z = dir[2] * v * s;
        const k = 1 - t / life;
        const sc = size * (0.6 + 0.8 * hash(i, seed + 3)) * Math.min(1, t / 3) * k;
        return (
          <mesh key={i} position={[x, y, z]} rotation={[t * 0.2 + i, t * 0.15, 0]} scale={sc}>
            <octahedronGeometry args={[1, 0]} />
            <meshBasicMaterial color={colors[i % colors.length]} transparent opacity={0.95} blending={AdditiveBlending} depthWrite={false} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Soft glow ball: nested additive spheres, `strength` 0..1 fades it. */
export const Glow: React.FC<{ at: Vec3; radius?: number; color?: string; strength: number }> = ({ at, radius = 0.6, color = "#fff3b0", strength }) => {
  if (strength <= 0.001) return null;
  return (
    <group position={at}>
      {[1, 0.66, 0.38].map((r, i) => (
        <mesh key={i} scale={radius * r * (0.85 + 0.15 * strength)}>
          <sphereGeometry args={[1, 20, 14]} />
          <meshBasicMaterial color={color} transparent opacity={0.16 * strength * (i + 1)} blending={AdditiveBlending} depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
};

/** Slow ambient motes drifting in a box around `center`: makes a whole scene feel magical. */
export const Motes: React.FC<{ frame: number; center: Vec3; spread?: Vec3; count?: number; color?: string; opacity?: number; seed?: number }> = ({
  frame, center, spread = [8, 4, 5], count = 40, color = "#fff6c2", opacity = 0.8, seed = 9,
}) => (
  <group position={center}>
    {Array.from({ length: count }, (_, i) => {
      const ph = hash(i, seed) * 100;
      const x = (hash(i, seed + 1) - 0.5) * spread[0] + 0.3 * Math.sin(frame * 0.02 + ph);
      const y = ((hash(i, seed + 2) * spread[1] + frame * 0.006 * (0.5 + hash(i, seed + 3))) % spread[1]);
      const z = (hash(i, seed + 4) - 0.5) * spread[2] + 0.3 * Math.cos(frame * 0.017 + ph);
      const tw = 0.5 + 0.5 * Math.sin(frame * 0.15 + ph);
      return (
        <mesh key={i} position={[x, y, z]} scale={0.035 + 0.03 * tw}>
          <sphereGeometry args={[1, 8, 6]} />
          <meshBasicMaterial color={color} transparent opacity={opacity * (0.35 + 0.65 * tw)} blending={AdditiveBlending} depthWrite={false} toneMapped={false} />
        </mesh>
      );
    })}
  </group>
);

/** Petals falling from above `center` from frame `start`. */
export const Petals: React.FC<{ frame: number; start: number; center: Vec3; count?: number; spread?: number; color?: string; seed?: number }> = ({
  frame, start, center, count = 30, spread = 4, color = "#ff9ec8", seed = 3,
}) => {
  const t = frame - start;
  if (t < 0) return null;
  return (
    <group position={center}>
      {Array.from({ length: count }, (_, i) => {
        const delay = hash(i, seed) * 40;
        const tt = Math.max(0, t - delay) / 30;
        if (t < delay) return null;
        const y = 4.2 - ((tt * (0.7 + 0.4 * hash(i, seed + 1))) % 4.6);
        const x = (hash(i, seed + 2) - 0.5) * spread + 0.35 * Math.sin(tt * 2.2 + i);
        const z = (hash(i, seed + 3) - 0.5) * spread * 0.6;
        return (
          <mesh key={i} position={[x, y, z]} rotation={[tt * 2 + i, tt * 1.3, tt]} scale={[0.09, 0.012, 0.06]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshBasicMaterial color={i % 3 ? color : "#ffffff"} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Expanding ring on the ground (a "magic happened here" ripple). */
export const Ripple: React.FC<{ frame: number; start: number; at: Vec3; life?: number; maxR?: number; color?: string }> = ({
  frame, start, at, life = 30, maxR = 2.4, color = "#fff3b0",
}) => {
  const t = frame - start;
  if (t < 0 || t > life) return null;
  const k = t / life;
  return (
    <mesh position={[at[0], at[1] + 0.03, at[2]]} rotation={[-Math.PI / 2, 0, 0]} scale={0.2 + maxR * k}>
      <ringGeometry args={[0.85, 1, 48]} />
      <meshBasicMaterial color={color} transparent opacity={0.8 * (1 - k)} blending={AdditiveBlending} depthWrite={false} toneMapped={false} />
    </mesh>
  );
};
