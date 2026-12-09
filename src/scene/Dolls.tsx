/**
 * story-003 toys: small blocky dolls built on the humanoid rig (scaled down), plus the toy
 * props (train, rocking horse, music box) and night tools (flashlight beam, wall clock).
 */
import { AdditiveBlending } from "three";
import candA from "../../characters/cand-a.json";
import candC from "../../characters/cand-c.json";
import type { HumanoidConfig, Vec3 } from "../types";
import { Block } from "./Block";
import { Character, type Pose } from "./Character";

const OL = "#1b1b2b";
const A0 = candA as unknown as HumanoidConfig;
const C0 = candC as unknown as HumanoidConfig;

const doll = (id: string, base: HumanoidConfig, colors: Partial<HumanoidConfig["colors"]>, accessories: HumanoidConfig["accessories"] = [], face?: HumanoidConfig["face"]): HumanoidConfig => ({
  ...base,
  id,
  colors: { ...base.colors, ...colors },
  accessories,
  face: face ?? base.face,
});

export type DollKind = "bear" | "bunny" | "robot" | "soldier" | "rag";

export const DOLL_CFG: Record<DollKind, HumanoidConfig> = {
  // the old faded bear: A's from when he was little
  bear: doll("bear", A0, { skin: "#c9a27a", shirt: "#b8906a", pants: "#b8906a", shoes: "#a07a58", mouth: "#5a3d2b" }, [], { eyes: "square", cheeks: null }),
  bunny: doll("bunny", C0, { skin: "#fff4f8", shirt: "#ffc7dc", pants: "#ffc7dc", shoes: "#ffffff", mouth: "#ff7eb6" }, [], { eyes: "tall", cheeks: "#ffb3cf" }),
  robot: doll("robot", A0, { skin: "#cfd8e8", shirt: "#5a7be0", pants: "#3e4f9a", shoes: "#2c3566", mouth: "#2c3566", eyes: "#ff5c8a" }, [], { eyes: "square", cheeks: null }),
  soldier: doll("soldier", A0, { skin: "#f2c9a0", shirt: "#d9433f", pants: "#2c3566", shoes: "#1b1b2b" }, [], { eyes: "tall", cheeks: "#f0a0a0" }),
  rag: doll("rag", C0, { skin: "#ffe3c4", shirt: "#7fc8a9", pants: "#7fc8a9", shoes: "#5a3d2b" }, [{ type: "fringe", color: "#ffb43f" }], { eyes: "square", cheeks: "#ffaaa0" }),
};

/** Ears, hats and antennae: drawn in head space (head center at origin, face toward +z). */
const DollHead: React.FC<{ kind: DollKind; cfg: HumanoidConfig; glow: number; stitch?: boolean }> = ({ kind, cfg, glow, stitch }) => {
  const [w, h, d] = cfg.size.head;
  const top = h / 2;
  const z = d / 2 + 0.02;
  return (
    <group>
      {kind === "bear" && (
        <>
          {[-1, 1].map((s) => (
            <group key={s} position={[s * w * 0.38, top + 0.08, 0]}>
              <Block size={[0.26, 0.24, 0.16]} color={cfg.colors.skin} outlineColor={OL} />
              <Block size={[0.14, 0.12, 0.02]} color="#8a6a4a" position={[0, -0.01, 0.08]} outline={0} />
            </group>
          ))}
          {/* snout + old patch */}
          <Block size={[0.3, 0.2, 0.1]} color="#e6cba8" position={[0, -0.14, d / 2 + 0.04]} outline={0.02} outlineColor={OL} />
          <Block size={[0.14, 0.14, 0.02]} color="#8fb8d9" position={[w * 0.32, 0.28, d / 2 + 0.01]} outline={0} />
        </>
      )}
      {kind === "bunny" &&
        [-1, 1].map((s) => (
          <group key={s} position={[s * w * 0.25, top + 0.34, 0]} rotation={[0, 0, -s * 0.12]}>
            <Block size={[0.18, 0.62, 0.12]} color={cfg.colors.skin} outlineColor={OL} />
            <Block size={[0.09, 0.46, 0.02]} color="#ffb3cf" position={[0, 0, 0.065]} outline={0} />
            {stitch && s === 1 &&
              [-0.1, 0, 0.1].map((y) => <Block key={y} size={[0.2, 0.025, 0.03]} color="#1b1b2b" position={[0, y, 0.08]} rotation={[0, 0, 0.3]} outline={0} />)}
          </group>
        ))}
      {kind === "robot" && (
        <>
          <Block size={[0.05, 0.3, 0.05]} color="#9aa6b8" position={[0, top + 0.15, 0]} outline={0.02} outlineColor={OL} />
          <Block size={[0.12, 0.12, 0.12]} color="#ffd23f" position={[0, top + 0.34, 0]} outline={0.02} outlineColor={OL} />
        </>
      )}
      {kind === "soldier" && (
        <>
          <Block size={[w + 0.04, 0.5, d + 0.04]} color="#1b1b2b" position={[0, top + 0.24, 0]} outline={0.02} outlineColor={OL} />
          <Block size={[0.12, 0.12, 0.02]} color="#ffd23f" position={[0, top + 0.2, d / 2 + 0.04]} outline={0} />
        </>
      )}
      {/* glowing eyes (night): additive dots over the eye decals */}
      {glow > 0.01 &&
        [-0.17, 0.17].map((x) => (
          <group key={x} position={[x, 0.08, z]}>
            <mesh>
              <planeGeometry args={[0.16, 0.2]} />
              <meshBasicMaterial color="#fff6a8" transparent opacity={glow} toneMapped={false} />
            </mesh>
            <mesh position={[0, 0, 0.005]}>
              <planeGeometry args={[0.55, 0.55]} />
              <meshBasicMaterial color="#ffe066" transparent opacity={0.28 * glow} blending={AdditiveBlending} depthWrite={false} toneMapped={false} />
            </mesh>
          </group>
        ))}
    </group>
  );
};

/** One doll: a scaled-down humanoid. `glow` lights its eyes; `held` goes in the right hand. */
export const Doll: React.FC<{
  kind: DollKind;
  pose: Pose;
  position: Vec3;
  scale?: number;
  glow?: number;
  holdR?: React.ReactNode;
  holdL?: React.ReactNode;
  stitch?: boolean;
  rotation?: Vec3;
}> = ({ kind, pose, position, scale = 0.32, glow = 0, holdR, holdL, stitch, rotation }) => {
  const cfg = DOLL_CFG[kind];
  return (
    <group position={position} scale={scale}>
      <Character cfg={cfg} pose={pose} rotation={rotation} holdR={holdR} holdL={holdL} onHead={<DollHead kind={kind} cfg={cfg} glow={glow} stitch={stitch} />} />
    </group>
  );
};

/* ------------------------------------------------------------------ props */

/** Wind-up toy train (engine + one car). `wheelSpin` turns the wheels. */
export const Train: React.FC<{ position: Vec3; yaw?: number; wheelSpin?: number; glow?: number; missingWheel?: boolean }> = ({ position, yaw = 0, wheelSpin = 0, glow = 0, missingWheel }) => (
  <group position={position} rotation={[0, yaw, 0]} scale={0.8}>
    <Block size={[0.34, 0.26, 0.6]} color="#d9433f" position={[0, 0.25, 0]} outline={0.02} />
    <Block size={[0.3, 0.24, 0.24]} color="#2c3566" position={[0, 0.5, -0.16]} outline={0.02} />
    <Block size={[0.1, 0.18, 0.1]} color="#1b1b2b" position={[0, 0.48, 0.2]} outline={0.015} />
    <Block size={[0.3, 0.22, 0.5]} color="#ffd23f" position={[0, 0.24, -0.62]} outline={0.02} />
    {[0.18, -0.12, -0.5, -0.74].map((z, i) =>
      [-0.19, 0.19].map((x) =>
        missingWheel && i === 0 && x > 0 ? null : (
          <group key={`${z}${x}`} position={[x, 0.1, z]} rotation={[wheelSpin, 0, 0]}>
            <Block size={[0.05, 0.16, 0.16]} color="#1b1b2b" outline={0} />
            <Block size={[0.055, 0.04, 0.12]} color="#cfd8e8" outline={0} />
          </group>
        ),
      ),
    )}
    {glow > 0.01 && (
      <mesh position={[0, 0.3, 0.31]}>
        <planeGeometry args={[0.14, 0.12]} />
        <meshBasicMaterial color="#fff6a8" transparent opacity={glow} toneMapped={false} />
      </mesh>
    )}
  </group>
);

/** Rocking horse; `rock` -1..1 tilts it on its rockers, `broken` sags one leg. */
export const RockingHorse: React.FC<{ position: Vec3; yaw?: number; rock?: number; broken?: boolean; glow?: number }> = ({ position, yaw = 0, rock = 0, broken, glow = 0 }) => (
  <group position={position} rotation={[0, yaw, 0]} scale={0.75}>
    <group rotation={[rock * 0.18, 0, broken ? 0.18 : 0]}>
      {/* rockers */}
      {[-0.2, 0.2].map((x) => (
        <Block key={x} size={[0.06, 0.06, 1.1]} color="#8a5a3b" position={[x, 0.04, 0]} outline={0.015} />
      ))}
      {/* legs */}
      {[-0.2, 0.2].map((x) => [-0.3, 0.3].map((z) => <Block key={`${x}${z}`} size={[0.08, 0.36, 0.08]} color="#c98b4f" position={[x, 0.24, z]} outline={0.015} />))}
      <Block size={[0.4, 0.3, 0.8]} color="#fff1c9" position={[0, 0.55, 0]} outline={0.02} />
      <Block size={[0.24, 0.44, 0.24]} color="#fff1c9" position={[0, 0.82, 0.38]} rotation={[0.35, 0, 0]} outline={0.02} />
      <Block size={[0.22, 0.2, 0.36]} color="#fff1c9" position={[0, 1.0, 0.55]} outline={0.02} />
      <Block size={[0.06, 0.4, 0.3]} color="#ff7eb6" position={[0, 0.95, 0.3]} outline={0.015} />
      <Block size={[0.3, 0.06, 0.3]} color="#d9433f" position={[0, 0.72, -0.05]} outline={0.015} />
      {[-0.115, 0.115].map((x) => (
        <mesh key={x} position={[x, 1.04, 0.62]} rotation={[0, x > 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
          <planeGeometry args={[0.06, 0.06]} />
          <meshBasicMaterial color={glow > 0.01 ? "#fff6a8" : "#1b1b2b"} toneMapped={false} />
        </mesh>
      ))}
    </group>
  </group>
);

/**
 * Music box: lid hinges open (0..1), a tiny dancer spins on top, crank on the side turns.
 * `dull` greys it out (broken).
 */
export const MusicBox: React.FC<{ position: Vec3; open: number; spin: number; crank: number; dull?: number; scale?: number }> = ({ position, open, spin, crank, dull = 0, scale = 1 }) => {
  const body = dull > 0.5 ? "#a89aa8" : "#ff9ec8";
  return (
    <group position={position} scale={scale}>
      <Block size={[0.7, 0.36, 0.5]} color={body} position={[0, 0.18, 0]} outline={0.025} />
      <Block size={[0.72, 0.04, 0.52]} color="#ffd23f" position={[0, 0.36, 0]} outline={0.015} />
      {/* lid hinged at the back edge */}
      <group position={[0, 0.38, -0.25]} rotation={[-open * 1.9, 0, 0]}>
        <Block size={[0.7, 0.08, 0.5]} color={body} position={[0, 0.04, 0.25]} outline={0.025} />
        <Block size={[0.5, 0.02, 0.32]} color="#cfe7ff" position={[0, 0.0, 0.25]} outline={0} />
      </group>
      {/* dancer rises with the lid */}
      <group position={[0, 0.38 + 0.12 * open, 0]} rotation={[0, spin, 0]} scale={open}>
        <Block size={[0.04, 0.16, 0.04]} color="#ffd23f" position={[0, 0.08, 0]} outline={0} />
        <Block size={[0.2, 0.06, 0.2]} color="#ffffff" position={[0, 0.17, 0]} outline={0.01} />
        <Block size={[0.08, 0.14, 0.06]} color="#ff7eb6" position={[0, 0.27, 0]} outline={0.01} />
        <Block size={[0.07, 0.07, 0.07]} color="#ffe3c4" position={[0, 0.38, 0]} outline={0.01} />
      </group>
      {/* crank */}
      <group position={[0.38, 0.18, 0]} rotation={[crank, 0, 0]}>
        <Block size={[0.04, 0.04, 0.04]} color="#ffd23f" outline={0} />
        <Block size={[0.03, 0.2, 0.03]} color="#ffd23f" position={[0.03, 0.08, 0]} outline={0} />
        <Block size={[0.06, 0.06, 0.06]} color="#ffffff" position={[0.06, 0.18, 0]} outline={0.01} />
      </group>
    </group>
  );
};

/** Hand flashlight (hand space) with an optional light cone pointing along +z. */
export const Flashlight: React.FC<{ on: number; length?: number }> = ({ on, length = 4.5 }) => (
  <group position={[0, -0.02, 0.1]} rotation={[Math.PI / 2, 0, 0]}>
    <Block size={[0.1, 0.32, 0.1]} color="#3e4f9a" outline={0.015} />
    <Block size={[0.16, 0.1, 0.16]} color="#cfd8e8" position={[0, 0.2, 0]} outline={0.015} />
    {on > 0.01 && (
      <mesh position={[0, 0.25 + length / 2, 0]}>
        <coneGeometry args={[0.9, length, 24, 1, true]} />
        <meshBasicMaterial color="#fff3c4" transparent opacity={0.12 * on} blending={AdditiveBlending} depthWrite={false} toneMapped={false} side={2} />
      </mesh>
    )}
  </group>
);

/** Small hand items. */
export const Needle: React.FC = () => (
  <group position={[0, 0.05, 0.1]}>
    <Block size={[0.03, 0.5, 0.03]} color="#e8eef5" position={[0, 0.25, 0]} outline={0.012} />
    <Block size={[0.02, 0.6, 0.02]} color="#d9433f" position={[0.08, 0.05, 0]} rotation={[0, 0, 0.5]} outline={0} />
  </group>
);
export const Screwdriver: React.FC = () => (
  <group position={[0, 0.05, 0.1]}>
    <Block size={[0.1, 0.22, 0.1]} color="#ffd23f" position={[0, 0.1, 0]} outline={0.015} />
    <Block size={[0.03, 0.3, 0.03]} color="#cfd8e8" position={[0, 0.36, 0]} outline={0.012} />
  </group>
);
export const Blueprint: React.FC = () => (
  <group position={[0, 0.1, 0.15]} rotation={[0.3, 0, 0]}>
    <Block size={[0.6, 0.45, 0.02]} color="#4f7fd9" outline={0.015} />
    {[-0.1, 0, 0.1].map((y) => <Block key={y} size={[0.42, 0.02, 0.025]} color="#ffffff" position={[0, y, 0.01]} outline={0} />)}
  </group>
);
export const Glass: React.FC<{ level?: number }> = ({ level = 1 }) => (
  <group position={[0, 0.05, 0.14]}>
    <Block size={[0.18, 0.28, 0.18]} color="#e8f4ff" position={[0, 0.14, 0]} outline={0.015} />
    {level > 0 && <Block size={[0.15, 0.24 * level, 0.15]} color="#8a5a3b" position={[0, 0.02 + 0.12 * level, 0]} outline={0} />}
  </group>
);

/** Wall clock: hands set from minutes past 11 pm (0..60 = 23:00..00:00). */
export const WallClock: React.FC<{ position: Vec3; minutes: number; swing?: number }> = ({ position, minutes, swing = 0 }) => {
  const m = (minutes / 60) * Math.PI * 2;
  const h = ((11 + minutes / 60) / 12) * Math.PI * 2;
  return (
    <group position={position}>
      <Block size={[0.9, 0.9, 0.12]} color="#8a5a3b" outline={0.03} />
      <Block size={[0.74, 0.74, 0.04]} color="#fff8e7" position={[0, 0, 0.07]} outline={0} />
      {Array.from({ length: 12 }, (_, i) => (
        <Block key={i} size={[0.04, 0.08, 0.02]} color="#1b1b2b" position={[0.3 * Math.sin((i / 12) * Math.PI * 2), 0.3 * Math.cos((i / 12) * Math.PI * 2), 0.1]} rotation={[0, 0, -(i / 12) * Math.PI * 2]} outline={0} />
      ))}
      <group position={[0, 0, 0.11]} rotation={[0, 0, -h]}>
        <Block size={[0.05, 0.2, 0.02]} color="#1b1b2b" position={[0, 0.09, 0]} outline={0} />
      </group>
      <group position={[0, 0, 0.12]} rotation={[0, 0, -m]}>
        <Block size={[0.03, 0.3, 0.02]} color="#d9433f" position={[0, 0.14, 0]} outline={0} />
      </group>
      {/* pendulum */}
      <group position={[0, -0.45, 0]} rotation={[0, 0, swing]}>
        <Block size={[0.03, 0.5, 0.03]} color="#c9a24a" position={[0, -0.25, 0]} outline={0} />
        <Block size={[0.18, 0.18, 0.05]} color="#ffd23f" position={[0, -0.52, 0]} outline={0.015} />
      </group>
    </group>
  );
};

/** Glowing music notes drifting up around `center` from frame `start`. */
export const MusicNotes: React.FC<{ frame: number; start: number; center: Vec3; count?: number; spread?: number }> = ({ frame, start, center, count = 22, spread = 3 }) => {
  const t = frame - start;
  if (t < 0) return null;
  const cols = ["#fff6a8", "#ff9ed2", "#a8f0ff", "#ffd23f"];
  return (
    <group position={center}>
      {Array.from({ length: count }, (_, i) => {
        const delay = (i * 7) % 50;
        const tt = (t - delay) / 30;
        if (tt < 0) return null;
        const life = (tt % 3.2) / 3.2;
        const a = i * 2.39;
        const r = 0.3 + spread * 0.5 * life * (0.5 + ((i * 0.37) % 0.5));
        const x = Math.cos(a + tt * 0.6) * r;
        const z = Math.sin(a + tt * 0.6) * r * 0.7;
        const y = 0.4 + life * 2.6;
        const op = Math.sin(Math.PI * life);
        const c = cols[i % cols.length];
        return (
          <group key={i} position={[x, y, z]} rotation={[0, 0, 0.2 * Math.sin(tt * 3 + i)]} scale={0.9}>
            {/* ♪: head + stem + flag */}
            <mesh position={[0, 0, 0]}>
              <boxGeometry args={[0.13, 0.1, 0.03]} />
              <meshBasicMaterial color={c} transparent opacity={op} toneMapped={false} />
            </mesh>
            <mesh position={[0.055, 0.16, 0]}>
              <boxGeometry args={[0.025, 0.3, 0.03]} />
              <meshBasicMaterial color={c} transparent opacity={op} toneMapped={false} />
            </mesh>
            <mesh position={[0.1, 0.28, 0]} rotation={[0, 0, -0.6]}>
              <boxGeometry args={[0.1, 0.04, 0.03]} />
              <meshBasicMaterial color={c} transparent opacity={op} toneMapped={false} />
            </mesh>
            <mesh>
              <sphereGeometry args={[0.22, 10, 8]} />
              <meshBasicMaterial color={c} transparent opacity={0.18 * op} blending={AdditiveBlending} depthWrite={false} toneMapped={false} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};
