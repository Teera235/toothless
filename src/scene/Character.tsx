import type { Accessory, HumanoidConfig, Vec3 } from "../types";
import { Block } from "./Block";

export type Pose = {
  /** 0..1 mouth openness */
  mouth: number;
  /** body yaw in radians (0 = facing camera) */
  yaw: number;
  /** vertical bob offset */
  bob: number;
  /** arm swing in radians, left/right */
  armL: number;
  armR: number;
  /** head tilt in radians */
  headTilt: number;
};

export const restPose: Pose = { mouth: 0, yaw: 0, bob: 0, armL: 0, armR: 0, headTilt: 0 };

/** A flat face decal: thin box just in front of the head surface (no z-fighting with the head). */
const Decal: React.FC<{ size: [number, number]; at: [number, number]; z: number; color: string }> = ({ size, at, z, color }) => (
  <mesh position={[at[0], at[1], z]}>
    <boxGeometry args={[size[0], size[1], 0.01]} />
    <meshBasicMaterial color={color} />
  </mesh>
);

/**
 * Rigid blocky rig: every limb is a group pivoting at its joint, so animation is
 * just rotations driven by frame number. No skinning, no external animation files.
 */
export const Character: React.FC<{ cfg: HumanoidConfig; pose: Pose; position?: Vec3 }> = ({
  cfg,
  pose,
  position = [0, 0, 0],
}) => {
  const { colors: c, size: s } = cfg;
  const acc = cfg.accessories ?? [];
  const legH = s.leg[1];
  const torsoH = s.torso[1];
  const hipY = legH;
  const shoulderY = hipY + torsoH;
  const headY = shoulderY + s.head[1] / 2 + 0.02;
  const armX = s.torso[0] / 2 + s.arm[0] / 2 + 0.01;
  const legX = s.torso[0] / 4;
  const ol = c.outline;

  return (
    <group position={position} rotation={[0, pose.yaw, 0]}>
      <group position={[0, pose.bob, 0]}>
        {/* legs */}
        {[-legX, legX].map((x) => (
          <group key={x} position={[x, hipY, 0]}>
            <Block size={s.leg} color={c.pants} position={[0, -legH / 2, 0]} outlineColor={ol} />
            {/* shoe is larger than the leg on every side so no faces are coplanar (z-fighting) */}
            <Block size={[s.leg[0] + 0.04, 0.18, s.leg[2] + 0.08]} color={c.shoes} position={[0, -legH + 0.1, 0.02]} outlineColor={ol} />
          </group>
        ))}

        {/* torso */}
        <Block size={s.torso} color={c.shirt} position={[0, hipY + torsoH / 2, 0]} outlineColor={ol} />

        {/* arms pivot at the shoulder */}
        {([[-armX, pose.armL], [armX, pose.armR]] as const).map(([x, rot]) => (
          <group key={x} position={[x, shoulderY - 0.05, 0]} rotation={[rot, 0, 0]}>
            {/* sleeve and hand must not overlap: coplanar faces z-fight and flicker */}
            <Block size={[s.arm[0], s.arm[1] * 0.55, s.arm[2]]} color={c.shirt} position={[0, -s.arm[1] * 0.275, 0]} outlineColor={ol} />
            <Block size={[s.arm[0] * 0.92, s.arm[1] * 0.45, s.arm[2] * 0.92]} color={c.skin} position={[0, -s.arm[1] * 0.775, 0]} outline={0.03} outlineColor={ol} />
          </group>
        ))}

        {acc.map((a, i) => (
          <BodyAccessory key={i} a={a} cfg={cfg} hipY={hipY} shoulderY={shoulderY} />
        ))}

        {/* head pivots at the neck */}
        <group position={[0, shoulderY, 0]} rotation={[0, 0, pose.headTilt]}>
          <group position={[0, headY - shoulderY, 0]}>
            <Block size={s.head} color={c.skin} outlineColor={ol} />
            <FaceDecals cfg={cfg} mouth={pose.mouth} />
            {acc.map((a, i) => (
              <HeadAccessory key={i} a={a} cfg={cfg} />
            ))}
          </group>
        </group>
      </group>
    </group>
  );
};

const FaceDecals: React.FC<{ cfg: HumanoidConfig; mouth: number }> = ({ cfg, mouth }) => {
  const z = cfg.size.head[2] / 2 + 0.006;
  const style = cfg.face?.eyes ?? "tall";
  const eye: [number, number] = style === "tall" ? [0.1, 0.16] : style === "square" ? [0.14, 0.14] : [0.15, 0.05];
  const mouthH = 0.04 + 0.14 * mouth;
  return (
    <group>
      {[-0.17, 0.17].map((x) => (
        <group key={x}>
          <Decal size={eye} at={[x, 0.08]} z={z} color={cfg.colors.eyes} />
          {style === "square" && <Decal size={[0.05, 0.05]} at={[x + 0.03, 0.11]} z={z + 0.006} color="#ffffff" />}
        </group>
      ))}
      {cfg.face?.cheeks && [-0.28, 0.28].map((x) => <Decal key={x} size={[0.1, 0.06]} at={[x, -0.08]} z={z} color={cfg.face!.cheeks!} />)}
      <Decal size={[0.26, mouthH]} at={[0, -0.17 + (0.18 - mouthH) / 4]} z={z} color={cfg.colors.mouth} />
    </group>
  );
};

/** Items attached to the head; the head is centered at the origin of this space. */
const HeadAccessory: React.FC<{ a: Accessory; cfg: HumanoidConfig }> = ({ a, cfg }) => {
  const [w, h, d] = cfg.size.head;
  const ol = cfg.colors.outline;
  switch (a.type) {
    case "cap":
      return (
        <group position={[0, h / 2, 0]}>
          <Block size={[w + 0.06, 0.2, d + 0.06]} color={a.color} position={[0, 0.08, 0]} outlineColor={ol} />
          <Block size={[w * 0.8, 0.06, 0.34]} color={a.color} position={[0, 0.0, d / 2 + 0.18]} outlineColor={ol} />
        </group>
      );
    case "fringe":
      return (
        <group>
          <Block size={[w + 0.06, 0.16, d + 0.06]} color={a.color} position={[0, h / 2 + 0.06, 0]} outlineColor={ol} />
          <Block size={[w + 0.06, 0.14, 0.1]} color={a.color} position={[0, h / 2 - 0.07, d / 2 + 0.04]} outline={0.025} outlineColor={ol} />
          <Block size={[0.1, h * 0.55, d + 0.06]} color={a.color} position={[-w / 2 - 0.02, h * 0.2, 0]} outline={0.025} outlineColor={ol} />
          <Block size={[0.1, h * 0.55, d + 0.06]} color={a.color} position={[w / 2 + 0.02, h * 0.2, 0]} outline={0.025} outlineColor={ol} />
        </group>
      );
    case "sprout":
      // a tiny plant growing from the head: can droop / bloom with emotion in stories
      return (
        <group position={[0, h / 2, 0]}>
          <Block size={[0.07, 0.26, 0.07]} color={a.stem} position={[0, 0.13, 0]} outline={0.02} outlineColor={ol} />
          <Block size={[0.24, 0.06, 0.14]} color={a.color} position={[-0.12, 0.26, 0]} rotation={[0, 0, 0.45]} outline={0.02} outlineColor={ol} />
          <Block size={[0.24, 0.06, 0.14]} color={a.color} position={[0.12, 0.3, 0]} rotation={[0, 0, -0.45]} outline={0.02} outlineColor={ol} />
        </group>
      );
    case "hood":
      return (
        <group>
          <Block size={[w + 0.14, h * 0.92, 0.16]} color={a.color} position={[0, -0.03, -d / 2 - 0.06]} outlineColor={ol} />
          <Block size={[w + 0.14, 0.14, d * 0.55]} color={a.color} position={[0, h / 2 + 0.05, -d * 0.2]} outlineColor={ol} />
          <Block size={[0.12, h * 0.8, d * 0.4]} color={a.color} position={[-w / 2 - 0.05, -0.05, -d * 0.3]} outline={0.025} outlineColor={ol} />
          <Block size={[0.12, h * 0.8, d * 0.4]} color={a.color} position={[w / 2 + 0.05, -0.05, -d * 0.3]} outline={0.025} outlineColor={ol} />
        </group>
      );
    case "glasses": {
      const z = d / 2 + 0.03;
      const bar = (size: Vec3, at: Vec3, k: string) => (
        <mesh key={k} position={at}>
          <boxGeometry args={size} />
          <meshBasicMaterial color={a.color} />
        </mesh>
      );
      return (
        <group position={[0, 0.08, z]}>
          {[-0.18, 0.18].flatMap((x) => [
            bar([0.3, 0.04, 0.03], [x, 0.13, 0], `t${x}`),
            bar([0.3, 0.04, 0.03], [x, -0.13, 0], `b${x}`),
            bar([0.04, 0.3, 0.03], [x - 0.13, 0, 0], `l${x}`),
            bar([0.04, 0.3, 0.03], [x + 0.13, 0, 0], `r${x}`),
          ])}
          {bar([0.1, 0.04, 0.03], [0, 0.04, 0], "bridge")}
        </group>
      );
    }
    case "bow":
      return (
        <group position={[w * 0.26, h / 2 + 0.07, 0.05]} rotation={[0, 0, -0.3]}>
          <Block size={[0.12, 0.12, 0.12]} color={a.color} outline={0.02} outlineColor={ol} />
          <Block size={[0.22, 0.2, 0.1]} color={a.color} position={[-0.17, 0, 0]} outline={0.02} outlineColor={ol} />
          <Block size={[0.22, 0.2, 0.1]} color={a.color} position={[0.17, 0, 0]} outline={0.02} outlineColor={ol} />
        </group>
      );
    default:
      return null;
  }
};

/** Items attached to the body (body-space: feet at y=0, facing +z). */
const BodyAccessory: React.FC<{ a: Accessory; cfg: HumanoidConfig; hipY: number; shoulderY: number }> = ({
  a,
  cfg,
  hipY,
  shoulderY,
}) => {
  const [tw, th, td] = cfg.size.torso;
  const ol = cfg.colors.outline;
  switch (a.type) {
    case "scarf":
      return (
        <group>
          <Block size={[tw + 0.1, 0.2, td + 0.12]} color={a.color} position={[0, shoulderY - 0.1, 0]} outlineColor={ol} />
          <Block size={[0.24, th * 0.62, 0.1]} color={a.color} position={[tw * 0.24, shoulderY - 0.2 - th * 0.31, td / 2 + 0.08]} outline={0.025} outlineColor={ol} />
          <Block size={[0.25, 0.08, 0.11]} color={a.stripe} position={[tw * 0.24, shoulderY - 0.2 - th * 0.5, td / 2 + 0.085]} outline={0} />
          <Block size={[0.25, 0.08, 0.11]} color={a.stripe} position={[tw * 0.24, shoulderY - 0.2 - th * 0.3, td / 2 + 0.085]} outline={0} />
        </group>
      );
    case "backpack":
      return (
        <group>
          <Block size={[tw * 0.82, th * 0.86, 0.34]} color={a.color} position={[0, hipY + th * 0.5, -(td / 2 + 0.18)]} outlineColor={ol} />
          <Block size={[tw * 0.84, 0.2, 0.36]} color={a.flap} position={[0, hipY + th * 0.86, -(td / 2 + 0.18)]} outline={0.025} outlineColor={ol} />
          {[-tw * 0.3, tw * 0.3].map((x) => (
            <Block key={x} size={[0.09, th * 0.75, 0.03]} color={a.color} position={[x, hipY + th * 0.6, td / 2 + 0.018]} outline={0} />
          ))}
        </group>
      );
    default:
      return null;
  }
};
