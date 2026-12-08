import type { CharacterConfig, Vec3 } from "../types";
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

/**
 * Rigid blocky rig: every limb is a group pivoting at its joint, so animation is
 * just rotations driven by frame number. No skinning, no external animation files.
 */
export const Character: React.FC<{ cfg: CharacterConfig; pose: Pose; position?: Vec3 }> = ({
  cfg,
  pose,
  position = [0, 0, 0],
}) => {
  const { colors: c, size: s } = cfg;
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

        {/* head pivots at the neck */}
        <group position={[0, shoulderY, 0]} rotation={[0, 0, pose.headTilt]}>
          <group position={[0, headY - shoulderY, 0]}>
            <Block size={s.head} color={c.skin} outlineColor={ol} />
            {/* face lives on the +z side of the head */}
            <Face cfg={cfg} mouth={pose.mouth} />
            {cfg.accessory === "cap" && <Cap cfg={cfg} />}
          </group>
        </group>
      </group>
    </group>
  );
};

const Face: React.FC<{ cfg: CharacterConfig; mouth: number }> = ({ cfg, mouth }) => {
  const z = cfg.size.head[2] / 2 + 0.006;
  const mouthH = 0.04 + 0.14 * mouth;
  return (
    <group position={[0, 0, z]}>
      {[-0.17, 0.17].map((x) => (
        <mesh key={x} position={[x, 0.08, 0]}>
          <boxGeometry args={[0.1, 0.16, 0.01]} />
          <meshBasicMaterial color={cfg.colors.eyes} />
        </mesh>
      ))}
      <mesh position={[0, -0.17 + (0.18 - mouthH) / 4, 0]}>
        <boxGeometry args={[0.26, mouthH, 0.01]} />
        <meshBasicMaterial color={cfg.colors.mouth} />
      </mesh>
    </group>
  );
};

const Cap: React.FC<{ cfg: CharacterConfig }> = ({ cfg }) => {
  const [w, h, d] = cfg.size.head;
  return (
    <group position={[0, h / 2, 0]}>
      <Block size={[w + 0.06, 0.2, d + 0.06]} color={cfg.colors.cap} position={[0, 0.08, 0]} outlineColor={cfg.colors.outline} />
      <Block size={[w * 0.8, 0.06, 0.34]} color={cfg.colors.cap} position={[0, 0.0, d / 2 + 0.18]} outlineColor={cfg.colors.outline} />
    </group>
  );
};
