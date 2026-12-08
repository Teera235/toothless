import { Block } from "./Block";
import type { Vec3 } from "../types";

const Tree: React.FC<{ at: Vec3; s?: number }> = ({ at, s = 1 }) => (
  <group position={at} scale={s}>
    <Block size={[0.4, 1.2, 0.4]} color="#8a5a3b" position={[0, 0.6, 0]} />
    <Block size={[1.5, 1.2, 1.5]} color="#4fbf5f" position={[0, 1.7, 0]} />
    <Block size={[1.0, 0.7, 1.0]} color="#6fd67a" position={[0, 2.6, 0]} />
  </group>
);

const House: React.FC<{ at: Vec3; wall: string; roof: string }> = ({ at, wall, roof }) => (
  <group position={at}>
    <Block size={[3, 2.2, 2.6]} color={wall} position={[0, 1.1, 0]} />
    <Block size={[3.4, 0.5, 3.0]} color={roof} position={[0, 2.45, 0]} />
    <Block size={[2.4, 0.5, 2.2]} color={roof} position={[0, 2.95, 0]} />
    <Block size={[0.7, 1.2, 0.05]} color="#6b4a33" position={[0, 0.6, 1.31]} outline={0.02} />
    <Block size={[0.6, 0.55, 0.05]} color="#bfe8ff" position={[-0.95, 1.35, 1.31]} outline={0.02} />
    <Block size={[0.6, 0.55, 0.05]} color="#bfe8ff" position={[0.95, 1.35, 1.31]} outline={0.02} />
  </group>
);

/** A small sunny blocky town square. Everything is original geometry; no external assets. */
export const World: React.FC = () => (
  <group>
    <color attach="background" args={["#a7dcff"]} />
    <fog attach="fog" args={["#a7dcff", 18, 42]} />
    <hemisphereLight args={["#ffffff", "#7fbf6a", 1.6]} />
    <directionalLight position={[5, 9, 6]} intensity={2.2} />

    {/* ground + path */}
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[80, 80]} />
      <meshToonMaterial color="#8fd16a" />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
      <planeGeometry args={[2.6, 40]} />
      <meshToonMaterial color="#f0d9a8" />
    </mesh>

    <House at={[-4.2, 0, -5]} wall="#ffe6a6" roof="#e2574c" />
    <House at={[4.4, 0, -6.5]} wall="#cfe7ff" roof="#5a7be0" />
    <Tree at={[-2.6, 0, -2.2]} s={0.9} />
    <Tree at={[3.0, 0, -2.8]} />
    <Tree at={[-7.5, 0, -9]} s={1.3} />
    <Tree at={[8.5, 0, -11]} s={1.2} />
  </group>
);

/**
 * The character's shadow as a flat dark shape on the ground. Kept separate (not a
 * real shadow map) so a story can animate it: it is the "talking shadow" here.
 */
export const GroundShadow: React.FC<{ stretch: number; lean: number }> = ({ stretch, lean }) => (
  <group rotation={[-Math.PI / 2, 0, lean]} position={[0, 0.01, 0]}>
    <mesh position={[0, -0.9 * stretch, 0]} scale={[1, stretch, 1]}>
      <planeGeometry args={[1.3, 1.8]} />
      <meshBasicMaterial color="#2b3a4a" transparent opacity={0.45} />
    </mesh>
  </group>
);
