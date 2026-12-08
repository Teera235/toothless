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
  /** head pitch, + looks down */
  headPitch?: number;
  /** leg swing in radians (walk), + swings forward */
  legL?: number;
  legR?: number;
  /** arms out to the side (radians), for cheering / balancing */
  armOutL?: number;
  armOutR?: number;
  /** "closed" draws happy ^^ eyes */
  eyes?: "open" | "closed";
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
export type CharacterProps = {
  cfg: HumanoidConfig;
  pose: Pose;
  position?: Vec3;
  /** extra whole-body rotation (e.g. lying in bed) applied around the feet */
  rotation?: Vec3;
  /** head plant state; overrides the config's sprout when given */
  plant?: PlantState;
  /** object held in the right / left hand (hand space: palm at origin, +z forward) */
  holdR?: React.ReactNode;
  holdL?: React.ReactNode;
  /** 0..1 dirt smudges after a fall */
  smudge?: number;
  /** extra things in head space (head center at origin, face toward +z): tears, sweat */
  onHead?: React.ReactNode;
};

export const Character: React.FC<CharacterProps> = ({
  cfg,
  pose,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  plant,
  holdR,
  holdL,
  smudge = 0,
  onHead,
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
    <group position={position} rotation={rotation}>
    <group rotation={[0, pose.yaw, 0]}>
      <group position={[0, pose.bob, 0]}>
        {/* legs */}
        {([[-legX, pose.legL ?? 0], [legX, pose.legR ?? 0]] as const).map(([x, swing]) => (
          <group key={x} position={[x, hipY, 0]} rotation={[-swing, 0, 0]}>
            <Block size={s.leg} color={c.pants} position={[0, -legH / 2, 0]} outlineColor={ol} />
            {/* shoe is larger than the leg on every side so no faces are coplanar (z-fighting) */}
            <Block size={[s.leg[0] + 0.04, 0.18, s.leg[2] + 0.08]} color={c.shoes} position={[0, -legH + 0.1, 0.02]} outlineColor={ol} />
          </group>
        ))}

        {/* torso */}
        <Block size={s.torso} color={c.shirt} position={[0, hipY + torsoH / 2, 0]} outlineColor={ol} />
        {smudge > 0 &&
          ([[-0.2, 0.3, 0.2], [0.22, 0.62, 0.14], [-0.05, 0.8, 0.12]] as const).map(([x, y, sz], i) => (
            <mesh key={i} position={[x, hipY + torsoH * y, s.torso[2] / 2 + 0.006]}>
              <boxGeometry args={[sz * smudge, sz * 0.7 * smudge, 0.01]} />
              <meshBasicMaterial color="#8a6a4a" />
            </mesh>
          ))}

        {/* arms pivot at the shoulder */}
        {([[-armX, pose.armL, -(pose.armOutL ?? 0), holdL], [armX, pose.armR, pose.armOutR ?? 0, holdR]] as const).map(([x, rot, out, held]) => (
          <group key={x} position={[x, shoulderY - 0.05, 0]} rotation={[rot, 0, out]}>
            {/* sleeve and hand must not overlap: coplanar faces z-fight and flicker */}
            <Block size={[s.arm[0], s.arm[1] * 0.55, s.arm[2]]} color={c.shirt} position={[0, -s.arm[1] * 0.275, 0]} outlineColor={ol} />
            <Block size={[s.arm[0] * 0.92, s.arm[1] * 0.45, s.arm[2] * 0.92]} color={c.skin} position={[0, -s.arm[1] * 0.775, 0]} outline={0.03} outlineColor={ol} />
            {held && <group position={[0, -s.arm[1] * 0.98, 0.05]}>{held}</group>}
          </group>
        ))}

        {acc.map((a, i) => (
          <BodyAccessory key={i} a={a} cfg={cfg} hipY={hipY} shoulderY={shoulderY} />
        ))}

        {/* head pivots at the neck */}
        <group position={[0, shoulderY, 0]} rotation={[pose.headPitch ?? 0, 0, pose.headTilt]}>
          <group position={[0, headY - shoulderY, 0]}>
            <Block size={s.head} color={c.skin} outlineColor={ol} />
            <FaceDecals cfg={cfg} mouth={pose.mouth} closed={pose.eyes === "closed"} />
            {smudge > 0.5 && (
              <mesh position={[0.24, 0.24, s.head[2] / 2 + 0.006]}>
                <boxGeometry args={[0.12, 0.08, 0.01]} />
                <meshBasicMaterial color="#8a6a4a" />
              </mesh>
            )}
            {acc.map((a, i) =>
              plant && a.type === "sprout" ? null : <HeadAccessory key={i} a={a} cfg={cfg} />,
            )}
            {onHead}
            {plant && (
              <group position={[0, s.head[1] / 2, 0]}>
                <Plant st={plant} ol={ol} />
              </group>
            )}
          </group>
        </group>
      </group>
    </group>
    </group>
  );
};

const FaceDecals: React.FC<{ cfg: HumanoidConfig; mouth: number; closed?: boolean }> = ({ cfg, mouth, closed }) => {
  const z = cfg.size.head[2] / 2 + 0.006;
  const style = cfg.face?.eyes ?? "tall";
  const eye: [number, number] = style === "tall" ? [0.1, 0.16] : style === "square" ? [0.14, 0.14] : [0.15, 0.05];
  const mouthH = 0.04 + 0.14 * mouth;
  return (
    <group>
      {[-0.17, 0.17].map((x) => (
        <group key={x}>
          <Decal size={closed ? [eye[0] * 1.3, 0.04] : eye} at={[x, closed ? 0.06 : 0.08]} z={z} color={cfg.colors.eyes} />
          {style === "square" && !closed && <Decal size={[0.05, 0.05]} at={[x + 0.03, 0.11]} z={z + 0.006} color="#ffffff" />}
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

/**
 * The head plant (story-001's world rule). One component covers every state:
 * a two-leaf sprout (canopy 0), a growing bush (canopy > 0), wilted (droop), and flowers.
 */
export type PlantState = {
  /** stem height in units */
  stem: number;
  /** 0 = two leaves; > 0 = box canopy of that width */
  canopy: number;
  /** 0..1: leaves fall flat and fade to brown */
  droop?: number;
  /** 0..1: the single top flower opens */
  bloom?: number;
  /** extra flowers scattered on the canopy */
  flowers?: number;
  flowerColor?: string;
  leaf?: string;
  stemColor?: string;
  /** side-to-side sway in radians */
  sway?: number;
};

const mix = (a: string, b: string, t: number) => {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = (sh: number) => Math.round(((pa >> sh) & 255) * (1 - t) + ((pb >> sh) & 255) * t);
  return `#${((ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).padStart(6, "0")}`;
};

const FLOWER_SPOTS: Vec3[] = [
  [-0.3, 0.2, 0.32], [0.28, 0.05, 0.33], [0.05, 0.38, 0.3], [-0.12, -0.15, 0.34],
  [0.36, 0.33, 0.1], [-0.36, 0.0, -0.05], [0.2, 0.42, -0.2], [-0.2, 0.42, -0.1],
];

export const Plant: React.FC<{ st: PlantState; ol?: string }> = ({ st, ol = "#1b1b2b" }) => {
  const droop = st.droop ?? 0;
  const leaf = mix(st.leaf ?? "#5fd068", "#b08a4a", droop);
  const stemC = mix(st.stemColor ?? "#3e9e4a", "#8a6a3a", droop);
  const bloom = st.bloom ?? 0;
  const fc = st.flowerColor ?? "#ff7eb6";
  const top = st.stem;
  return (
    <group rotation={[0, 0, st.sway ?? 0]}>
      <Block size={[0.07 + st.canopy * 0.08, top, 0.07 + st.canopy * 0.08]} color={stemC} position={[0, top / 2, 0]} outline={0.02} outlineColor={ol} />
      {st.canopy <= 0 ? (
        <>
          <Block size={[0.24, 0.06, 0.14]} color={leaf} position={[-0.12, top, 0]} rotation={[0, 0, 0.45 - droop * 1.3]} outline={0.02} outlineColor={ol} />
          <Block size={[0.24, 0.06, 0.14]} color={leaf} position={[0.12, top + 0.04 - droop * 0.06, 0]} rotation={[0, 0, -0.45 + droop * 1.3]} outline={0.02} outlineColor={ol} />
        </>
      ) : (
        <group position={[0, top + st.canopy * 0.4 - droop * 0.15, 0]}>
          <Block size={[st.canopy, st.canopy * 0.8 * (1 - droop * 0.35), st.canopy]} color={leaf} outlineColor={ol} />
          <Block size={[st.canopy * 0.62, st.canopy * 0.4, st.canopy * 0.62]} color={mix(leaf, "#ffffff", 0.15)} position={[0, st.canopy * 0.55, 0]} outlineColor={ol} />
          {Array.from({ length: Math.min(st.flowers ?? 0, FLOWER_SPOTS.length) }).map((_, i) => {
            const [x, y, z] = FLOWER_SPOTS[i];
            return (
              <Block key={i} size={[0.16, 0.16, 0.06]} color={i % 2 ? "#fff27a" : fc} position={[x * st.canopy, y * st.canopy, z * st.canopy * 1.6]} outline={0.015} outlineColor={ol} />
            );
          })}
        </group>
      )}
      {bloom > 0.01 && (
        <group position={[0, top + (st.canopy > 0 ? st.canopy * 1.0 : 0.12), 0]} scale={bloom}>
          <Flower color={fc} ol={ol} />
        </group>
      )}
    </group>
  );
};

/** A blocky five-petal flower facing +z, centered at its stem base. */
export const Flower: React.FC<{ color?: string; ol?: string; stem?: number }> = ({ color = "#ff7eb6", ol = "#1b1b2b", stem = 0 }) => (
  <group>
    {stem > 0 && <Block size={[0.05, stem, 0.05]} color="#3e9e4a" position={[0, stem / 2, 0]} outline={0.015} outlineColor={ol} />}
    <group position={[0, stem + 0.1, 0]}>
      <Block size={[0.12, 0.12, 0.1]} color="#ffd23f" position={[0, 0, 0.02]} outline={0.015} outlineColor={ol} />
      {[0, 1, 2, 3].map((i) => {
        const a = (i * Math.PI) / 2 + Math.PI / 4;
        return (
          <Block key={i} size={[0.14, 0.14, 0.06]} color={color} position={[Math.cos(a) * 0.12, Math.sin(a) * 0.12, 0]} outline={0.015} outlineColor={ol} />
        );
      })}
    </group>
  </group>
);
