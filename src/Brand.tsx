/** Channel branding stills: Avatar (800x800 profile picture) and Banner (2560x1440, safe area 1546x423 in the middle). */
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { loadFont } from "@remotion/google-fonts/Kanit";
import { AbsoluteFill, useVideoConfig } from "remotion";
import a from "../characters/cand-a.json";
import c from "../characters/cand-c.json";
import d from "../characters/cand-d.json";
import { Character, restPose } from "./scene/Character";
import { Pet, petRestPose } from "./scene/Pet";
import type { HumanoidConfig, PetConfig, Vec3 } from "./types";

const { fontFamily } = loadFont("normal", { weights: ["500", "800"], subsets: ["thai", "latin"] });
const A = a as unknown as HumanoidConfig;
const C = c as unknown as HumanoidConfig;
const D = d as unknown as PetConfig;

const Look: React.FC<{ at: Vec3 }> = ({ at }) => {
  const camera = useThree((s) => s.camera);
  camera.lookAt(...at);
  return null;
};

const Lights = () => (
  <>
    <hemisphereLight args={["#ffffff", "#e9c89a", 1.8]} />
    <directionalLight position={[4, 8, 7]} intensity={2.0} />
  </>
);

export const Avatar: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #ffd88a 0%, #ff9f43 75%)" }}>
      <ThreeCanvas width={width} height={height} camera={{ fov: 20, near: 0.1, far: 100, position: [0.6, 2.2, 7.5] }} gl={{ alpha: true }}>
        <Look at={[0.35, 1.75, 0]} />
        <Lights />
        <Character cfg={A} position={[0, 0, 0]} pose={{ ...restPose, yaw: 0.25, headTilt: -0.12, mouth: 0.45, armR: -2.6, armOutR: -0.3 }} />
        <Pet cfg={D} position={[1.15, 0.55, 0.7]} pose={{ ...petRestPose, yaw: -0.5, headTilt: 0.2, mouth: 0.3 }} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

export const Banner: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #ffe7b8 0%, #ffc9a8 55%, #f6a6c8 100%)" }}>
      {/* soft dots */}
      {Array.from({ length: 40 }, (_, i) => (
        <div key={i} style={{ position: "absolute", left: (i * 397) % width, top: (i * 233) % height, width: 26 + (i % 4) * 10, height: 26 + (i % 4) * 10, borderRadius: 6, background: ["#ffffff", "#ffe066", "#9b8cf2", "#7fc8a9"][i % 4], opacity: 0.35, transform: `rotate(${i * 17}deg)` }} />
      ))}
      <ThreeCanvas width={width} height={height} camera={{ fov: 14, near: 0.1, far: 100, position: [0, 1.3, 40] }} gl={{ alpha: true }}>
        <Look at={[0, 1.3, 0]} />
        <Lights />
        <Character cfg={A} position={[-4.0, 0, 0]} pose={{ ...restPose, yaw: 0.35, mouth: 0.4, armR: -2.7, armOutR: -0.3 }} />
        <Character cfg={C} position={[4.1, 0, 0]} pose={{ ...restPose, yaw: -0.35, mouth: 0.3, armL: -2.6, armOutL: -0.3 }} />
        <Pet cfg={D} position={[-3.35, 0, 1.4]} pose={{ ...petRestPose, yaw: 0.4, tailWag: 0.5, mouth: 0.3 }} />
      </ThreeCanvas>
      <div style={{ position: "absolute", left: 0, right: 0, top: height / 2 - 120, textAlign: "center", fontFamily, color: "#2b1d3a" }}>
        <div style={{ fontWeight: 800, fontSize: 130, lineHeight: 1, letterSpacing: 4, color: "#ff7a1a", WebkitTextStroke: "8px #2b1d3a", paintOrder: "stroke fill" }}>Toothless</div>
        <div style={{ fontWeight: 500, fontSize: 40, marginTop: 18 }}>การ์ตูนสั้น นิทานก่อนนอน เรื่องใหม่ทุกสัปดาห์</div>
      </div>
    </AbsoluteFill>
  );
};
