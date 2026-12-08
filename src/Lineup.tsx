import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { loadFont } from "@remotion/google-fonts/Kanit";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import a from "../characters/cand-a.json";
import b from "../characters/cand-b.json";
import c from "../characters/cand-c.json";
import d from "../characters/cand-d.json";
import { Character, restPose } from "./scene/Character";
import { Pet, petRestPose } from "./scene/Pet";
import type { AnyCharacter, HumanoidConfig, PetConfig } from "./types";

const { fontFamily } = loadFont("normal", { weights: ["500", "700"], subsets: ["thai", "latin"] });

type Entry = { cfg: AnyCharacter & { label: string; role: string }; x: number };
const ENTRIES: Entry[] = [
  { cfg: a as unknown as Entry["cfg"], x: -4.5 },
  { cfg: b as unknown as Entry["cfg"], x: -1.5 },
  { cfg: c as unknown as Entry["cfg"], x: 1.5 },
  { cfg: d as unknown as Entry["cfg"], x: 4.5 },
];

/** Candidate line-up for the owner to pick the channel's regular cast. Frame 0 = 3/4 view still; full duration = turntable. */
export const Lineup: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames, width, height } = useVideoConfig();
  const spin = (frame / durationInFrames) * Math.PI * 2;
  const yaw = -0.45 + spin;

  return (
    <AbsoluteFill style={{ backgroundColor: "#ffeccf" }}>
      <ThreeCanvas width={width} height={height} camera={{ fov: 22, near: 0.1, far: 100, position: [0, 2.4, 16] }}>
        <LookAt />
        <color attach="background" args={["#ffeccf"]} />
        <hemisphereLight args={["#ffffff", "#e9c89a", 1.7]} />
        <directionalLight position={[4, 8, 7]} intensity={2.1} />
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[11, 48]} />
          <meshToonMaterial color="#f6d7a7" />
        </mesh>
        {ENTRIES.map(({ cfg, x }) =>
          cfg.kind === "pet" ? (
            <Pet
              key={cfg.id}
              cfg={cfg as PetConfig}
              position={[x, 0, 0]}
              pose={{ ...petRestPose, yaw, tailWag: 0.5 * Math.sin(frame * 0.5), bob: 0.02 * Math.abs(Math.sin(frame * 0.25)) }}
            />
          ) : (
            <Character
              key={cfg.id}
              cfg={cfg as HumanoidConfig}
              position={[x, 0, 0]}
              pose={{ ...restPose, yaw, bob: 0.02 * Math.sin(frame * 0.2 + x), armL: 0.08 * Math.sin(frame * 0.15 + x), armR: -0.08 * Math.sin(frame * 0.15 + x) }}
            />
          ),
        )}
      </ThreeCanvas>

      {ENTRIES.map(({ cfg, x }) => (
        <div
          key={cfg.id}
          style={{
            position: "absolute",
            bottom: 70,
            left: width / 2 + x * 205 - 260,
            width: 520,
            textAlign: "center",
            fontFamily,
            color: "#1b1b2b",
          }}
        >
          <div style={{ fontWeight: 700, fontSize: 72, lineHeight: 1 }}>{cfg.label}</div>
          <div style={{ fontWeight: 500, fontSize: 38, marginTop: 8 }}>{cfg.role}</div>
        </div>
      ))}
    </AbsoluteFill>
  );
};


const LookAt: React.FC = () => {
  const camera = useThree((s) => s.camera);
  camera.lookAt(0, 1.15, 0);
  return null;
};
