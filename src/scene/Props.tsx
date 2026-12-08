import type { Vec3 } from "../types";
import { Block } from "./Block";

const OL = "#1b1b2b";

/** Three-scoop ice cream cone, held upright (hand space). */
export const IceCream: React.FC<{ scoops?: number }> = ({ scoops = 3 }) => (
  <group position={[0, 0.05, 0.12]}>
    <Block size={[0.18, 0.3, 0.18]} color="#d9a05b" position={[0, 0.12, 0]} outline={0.02} />
    {["#ffb3c7", "#fff1c9", "#8a5a3b"].slice(0, scoops).map((c, i) => (
      <Block key={i} size={[0.26, 0.2, 0.26]} color={c} position={[0, 0.37 + i * 0.2, 0]} outline={0.02} />
    ))}
  </group>
);

/** Small wind-up robot toy. */
export const ToyRobot: React.FC = () => (
  <group position={[0, 0.05, 0.14]}>
    <Block size={[0.3, 0.3, 0.22]} color="#5a7be0" position={[0, 0.2, 0]} outline={0.02} />
    <Block size={[0.24, 0.2, 0.2]} color="#cfd8e8" position={[0, 0.45, 0]} outline={0.02} />
    <Block size={[0.05, 0.05, 0.02]} color="#ff5c8a" position={[-0.05, 0.47, 0.11]} outline={0} />
    <Block size={[0.05, 0.05, 0.02]} color="#ff5c8a" position={[0.05, 0.47, 0.11]} outline={0} />
    <Block size={[0.03, 0.12, 0.03]} color="#ffd23f" position={[0, 0.61, 0]} outline={0.015} />
  </group>
);

/** Diamond kite facing +z, centered. */
export const Kite: React.FC<{ color?: string; flutter?: number }> = ({ color = "#ff5c8a", flutter = 0 }) => (
  <group rotation={[0, 0, flutter * 0.15]}>
    <group rotation={[0, 0, Math.PI / 4]}>
      <Block size={[0.55, 0.55, 0.04]} color={color} outline={0.02} />
      <Block size={[0.28, 0.28, 0.05]} color="#ffd23f" position={[0.14, 0.14, 0.01]} outline={0} />
    </group>
    {[0, 1, 2].map((i) => (
      <Block key={i} size={[0.14, 0.08, 0.03]} color={i % 2 ? "#5ad1a8" : "#ffd23f"} position={[Math.sin(i + flutter) * 0.06, -0.5 - i * 0.18, 0]} rotation={[0, 0, 0.5 * Math.sin(i * 2 + flutter)]} outline={0.015} />
    ))}
  </group>
);

/** A thin straight string from a to b (kite line). */
export const StringLine: React.FC<{ a: Vec3; b: Vec3; color?: string }> = ({ a, b, color = "#ffffff" }) => {
  const d: Vec3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const len = Math.hypot(...d);
  const mid: Vec3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  // rotate a Y-aligned box onto the direction vector
  const yaw = Math.atan2(d[0], d[2]);
  const pitch = Math.acos(Math.min(1, Math.max(-1, d[1] / (len || 1))));
  return (
    <group position={mid} rotation={[0, yaw, 0]}>
      <mesh rotation={[pitch, 0, 0]}>
        <boxGeometry args={[0.015, len, 0.015]} />
        <meshBasicMaterial color={color} />
      </mesh>
    </group>
  );
};

/** Tears for a face in head space: drops slide down from under the eyes. */
export const Tears: React.FC<{ frame: number; z: number; amount?: number }> = ({ frame, z, amount = 1 }) => (
  <group>
    {[-0.17, 0.17].map((x, i) => {
      const t = ((frame + i * 9) % 18) / 18;
      return (
        <group key={x}>
          <mesh position={[x, -0.02, z + 0.012]}>
            <boxGeometry args={[0.07, 0.04, 0.01]} />
            <meshBasicMaterial color="#7fd0ff" />
          </mesh>
          <mesh position={[x + (x > 0 ? 0.04 : -0.04), -0.06 - t * 0.3, z + 0.014]} scale={amount}>
            <boxGeometry args={[0.06, 0.09, 0.02]} />
            <meshBasicMaterial color="#7fd0ff" transparent opacity={1 - t * 0.7} />
          </mesh>
        </group>
      );
    })}
  </group>
);

export const Bowl: React.FC<{ full?: boolean }> = ({ full = true }) => (
  <group>
    <Block size={[0.5, 0.16, 0.5]} color="#5a7be0" position={[0, 0.08, 0]} outline={0.02} />
    {full && <Block size={[0.4, 0.06, 0.4]} color="#d9a05b" position={[0, 0.17, 0]} outline={0} />}
  </group>
);

export const Ball: React.FC<{ color?: string }> = ({ color = "#ff5c8a" }) => (
  <group>
    <Block size={[0.32, 0.32, 0.32]} color={color} position={[0, 0.16, 0]} outline={0.02} />
    <Block size={[0.33, 0.08, 0.33]} color="#ffffff" position={[0, 0.16, 0]} outline={0} />
  </group>
);

export const Bone: React.FC = () => (
  <group>
    <Block size={[0.4, 0.08, 0.1]} color="#fff6e0" outline={0.015} />
    {[-0.2, 0.2].map((x) => (
      <Block key={x} size={[0.1, 0.16, 0.12]} color="#fff6e0" position={[x, 0, 0]} outline={0.015} />
    ))}
  </group>
);

/**
 * Story-002's "saved words": small glowing cubes that rise and swirl around a point.
 * Seeded deterministically by index, so frames are reproducible.
 */
export const WordSparks: React.FC<{ frame: number; count?: number; amount: number; radius?: number }> = ({ frame, count = 36, amount, radius = 1.2 }) => (
  <group>
    {Array.from({ length: count }).map((_, i) => {
      const seed = (i * 97.13) % 1;
      const a = i * 2.39996 + frame * 0.03 * (1 + seed);
      const r = radius * (0.5 + ((i * 0.618) % 1) * 0.6);
      const y = 0.3 + ((i * 0.37 + frame * 0.012) % 1) * 2.2;
      const vis = Math.min(1, Math.max(0, amount * count - i));
      if (vis <= 0) return null;
      return (
        <mesh key={i} position={[Math.cos(a) * r, y, Math.sin(a) * r]} scale={0.6 + 0.4 * vis}>
          <boxGeometry args={[0.09, 0.09, 0.09]} />
          <meshBasicMaterial color={i % 3 ? "#ffe066" : "#fff6c2"} transparent opacity={vis} />
        </mesh>
      );
    })}
  </group>
);

export { OL };
