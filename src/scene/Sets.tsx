import type { Vec3 } from "../types";
import { Block } from "./Block";

/** Sets live at different x offsets in one world; a "scene change" is just a camera move. */
export const PLAYGROUND_X = 40;
export const BEDROOM_X = -40;

export const Ground: React.FC<{ color?: string }> = ({ color = "#8fd16a" }) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]}>
    <planeGeometry args={[200, 200]} />
    <meshToonMaterial color={color} />
  </mesh>
);

export const Tree: React.FC<{ at: Vec3; s?: number }> = ({ at, s = 1 }) => (
  <group position={at} scale={s}>
    <Block size={[0.4, 1.2, 0.4]} color="#8a5a3b" position={[0, 0.6, 0]} />
    <Block size={[1.5, 1.2, 1.5]} color="#4fbf5f" position={[0, 1.7, 0]} />
    <Block size={[1.0, 0.7, 1.0]} color="#6fd67a" position={[0, 2.6, 0]} />
  </group>
);

export const House: React.FC<{ at: Vec3; wall: string; roof: string }> = ({ at, wall, roof }) => (
  <group position={at}>
    <Block size={[3, 2.2, 2.6]} color={wall} position={[0, 1.1, 0]} />
    <Block size={[3.4, 0.5, 3.0]} color={roof} position={[0, 2.45, 0]} />
    <Block size={[2.4, 0.5, 2.2]} color={roof} position={[0, 2.95, 0]} />
    <Block size={[0.7, 1.2, 0.05]} color="#6b4a33" position={[0, 0.6, 1.31]} outline={0.02} />
    <Block size={[0.6, 0.55, 0.05]} color="#bfe8ff" position={[-0.95, 1.35, 1.31]} outline={0.02} />
    <Block size={[0.6, 0.55, 0.05]} color="#bfe8ff" position={[0.95, 1.35, 1.31]} outline={0.02} />
  </group>
);

/** Bakery with a striped awning low enough for a tall head-tree to bump into. */
export const Bakery: React.FC<{ at: Vec3; awningY?: number }> = ({ at, awningY = 3.3 }) => (
  <group position={at}>
    <Block size={[3.4, 3.6, 2.4]} color="#fff1d6" position={[0, 1.8, 0]} />
    <Block size={[3.8, 0.5, 2.8]} color="#c9705b" position={[0, 3.85, 0]} />
    <Block size={[1.4, 1.0, 0.05]} color="#bfe8ff" position={[-0.8, 1.5, 1.21]} outline={0.02} />
    <Block size={[0.8, 1.7, 0.05]} color="#6b4a33" position={[0.95, 0.85, 1.21]} outline={0.02} />
    {/* bread sign */}
    <Block size={[0.9, 0.4, 0.06]} color="#e7b066" position={[0, 2.75, 1.22]} outline={0.02} />
    {/* awning: alternating stripes, sticking out over the door */}
    {[0, 1, 2, 3, 4, 5, 6].map((i) => (
      <Block key={i} size={[0.5, 0.12, 1.3]} color={i % 2 ? "#ffffff" : "#e8505b"} position={[-1.5 + i * 0.5, awningY, 1.85]} rotation={[-0.18, 0, 0]} outline={0.02} />
    ))}
  </group>
);

/** The town square: A's street, the bakery, the post box, houses and trees (no lights). */
export const Town: React.FC = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
      <planeGeometry args={[2.6, 40]} />
      <meshToonMaterial color="#f0d9a8" />
    </mesh>
    <Bakery at={[-4.6, 0, -3.1]} />
    {/* red post box near the postman */}
    <group position={[5.6, 0, -1.6]}>
      <Block size={[0.6, 1.3, 0.5]} color="#e8505b" position={[0, 0.65, 0]} />
      <Block size={[0.4, 0.06, 0.05]} color="#1b1b2b" position={[0, 1.0, 0.26]} outline={0} />
    </group>
    <House at={[4.6, 0, -6.2]} wall="#cfe7ff" roof="#5a7be0" />
    <House at={[-1.0, 0, -9.0]} wall="#ffe6a6" roof="#e2574c" />
    <Tree at={[1.9, 0, -3.4]} s={0.9} />
    <Tree at={[-8.5, 0, -8]} s={1.3} />
    <Tree at={[9.0, 0, -10]} s={1.2} />
  </group>
);

/** Playground: one big climbing tree, a slide, a swing frame. Centered at PLAYGROUND_X. */
export const Playground: React.FC = () => (
  <group position={[PLAYGROUND_X, 0, 0]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.5, 0.005, -0.5]}>
      <planeGeometry args={[8, 6]} />
      <meshToonMaterial color="#f3dca0" />
    </mesh>
    {/* big tree, kite gets stuck at its right edge */}
    <group position={[-1.3, 0, -1.6]}>
      <Block size={[0.7, 4.2, 0.7]} color="#8a5a3b" position={[0, 2.1, 0]} />
      <Block size={[3.2, 1.9, 2.8]} color="#4fbf5f" position={[0, 4.7, 0]} />
      <Block size={[2.0, 1.0, 1.8]} color="#6fd67a" position={[0, 6.0, 0]} />
      {/* branch stubs = footholds */}
      <Block size={[0.5, 0.14, 0.3]} color="#8a5a3b" position={[0.55, 1.4, 0]} />
      <Block size={[0.5, 0.14, 0.3]} color="#8a5a3b" position={[-0.55, 2.4, 0]} />
    </group>
    {/* slide */}
    <group position={[3.0, 0, -2.6]}>
      <Block size={[0.9, 1.8, 0.9]} color="#5ad1a8" position={[0, 0.9, -0.8]} />
      <Block size={[0.9, 0.12, 2.4]} color="#ffd23f" position={[0, 1.0, 0.5]} rotation={[-0.62, 0, 0]} />
    </group>
    {/* swing frame */}
    <group position={[5.6, 0, -3.8]}>
      {[-0.9, 0.9].map((x) => (
        <Block key={x} size={[0.14, 2.4, 0.14]} color="#e8505b" position={[x, 1.2, 0]} />
      ))}
      <Block size={[2.0, 0.14, 0.14]} color="#e8505b" position={[0, 2.4, 0]} />
      <Block size={[0.7, 0.08, 0.35]} color="#5a7be0" position={[0, 0.6, 0]} />
    </group>
    <Tree at={[-6.5, 0, -5]} s={1.2} />
    <Tree at={[6.5, 0, -6]} s={1.1} />
  </group>
);

/** Rain streaks: deterministic in frame. */
export const Rain: React.FC<{ frame: number; w: number; h: number; amount?: number }> = ({ frame, w, h, amount = 1 }) => (
  <group>
    {Array.from({ length: Math.round(40 * amount) }).map((_, i) => {
      const x = (((i * 0.618) % 1) - 0.5) * w;
      const y = h - (((i * 0.37 + frame * 0.06) % 1) * h);
      return (
        <mesh key={i} position={[x, y, (i % 3) * 0.05]}>
          <boxGeometry args={[0.02, 0.22, 0.02]} />
          <meshBasicMaterial color="#9fc4ff" transparent opacity={0.7} />
        </mesh>
      );
    })}
  </group>
);

/**
 * A's bedroom, open toward +z for the camera. Bed head against the back wall.
 * `night` 0..1 tints the window sky; `rain` shows rain behind the glass.
 */
export const Bedroom: React.FC<{ frame: number; night: number; rain: number; lightning?: number }> = ({ frame, night, rain, lightning = 0 }) => {
  const sky = night > 0.5 ? (lightning > 0 ? "#c9d6ff" : "#1d2650") : "#a7dcff";
  return (
    <group position={[BEDROOM_X, 0, 0]}>
      {/* floor + rug */}
      <Block size={[7, 0.1, 6]} color="#d9a873" position={[0, -0.05, 0]} outline={0} />
      <Block size={[2.4, 0.02, 1.6]} color="#9b8cf2" position={[0.8, 0.01, 0.9]} outline={0} />
      {/* back wall with a window */}
      <Block size={[7, 4.2, 0.2]} color="#ffe9c4" position={[0, 2.1, -3.1]} outline={0} />
      <group position={[1.4, 2.4, -2.98]}>
        <mesh position={[0, 0, -0.02]}>
          <planeGeometry args={[1.5, 1.3]} />
          <meshBasicMaterial color={sky} />
        </mesh>
        {rain > 0 && (
          <group position={[0, -0.65, 0]}>
            <Rain frame={frame} w={1.4} h={1.3} amount={rain} />
          </group>
        )}
        {/* window frame */}
        <Block size={[1.7, 0.12, 0.1]} color="#ffffff" position={[0, 0.7, 0.03]} outline={0.02} />
        <Block size={[1.7, 0.12, 0.1]} color="#ffffff" position={[0, -0.7, 0.03]} outline={0.02} />
        <Block size={[0.12, 1.5, 0.1]} color="#ffffff" position={[-0.8, 0, 0.03]} outline={0.02} />
        <Block size={[0.12, 1.5, 0.1]} color="#ffffff" position={[0.8, 0, 0.03]} outline={0.02} />
        <Block size={[0.06, 1.3, 0.08]} color="#ffffff" position={[0, 0, 0.03]} outline={0} />
      </group>
      {/* left wall with the door */}
      <Block size={[0.2, 4.2, 6]} color="#ffdcae" position={[-3.5, 2.1, 0]} outline={0} />
      <Block size={[0.06, 2.1, 1.0]} color="#a8754f" position={[-3.38, 1.05, 1.3]} outline={0.02} />
      {/* bed: frame, mattress, pillow; head against the back wall */}
      <group position={[-0.8, 0, -1.55]}>
        <Block size={[1.6, 0.35, 3.0]} color="#8a5a3b" position={[0, 0.2, 0]} />
        <Block size={[1.5, 0.22, 2.9]} color="#ffffff" position={[0, 0.48, 0]} outline={0.02} />
        <Block size={[1.6, 1.2, 0.14]} color="#8a5a3b" position={[0, 0.6, -1.5]} />
        <Block size={[1.0, 0.18, 0.5]} color="#cfe7ff" position={[0, 0.66, -1.12]} outline={0.02} />
      </group>
      {/* nightstand + lamp */}
      <group position={[0.55, 0, -2.5]}>
        <Block size={[0.7, 0.7, 0.6]} color="#c98b4f" position={[0, 0.35, 0]} />
        <Block size={[0.12, 0.4, 0.12]} color="#5a3d2b" position={[0, 0.9, 0]} outline={0.02} />
        <Block size={[0.44, 0.3, 0.44]} color={night > 0.5 ? "#c9a24a" : "#ffe08a"} position={[0, 1.2, 0]} outline={0.02} />
      </group>
    </group>
  );
};
