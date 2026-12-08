import type { PetConfig, Vec3 } from "../types";
import { Block } from "./Block";

export type PetPose = { yaw: number; bob: number; tailWag: number; headTilt: number };

export const petRestPose: PetPose = { yaw: 0, bob: 0, tailWag: 0, headTilt: 0 };

/** Blocky puppy: box body on four legs, floppy ears, collar with a bell. Faces +z. */
export const Pet: React.FC<{ cfg: PetConfig; pose: PetPose; position?: Vec3 }> = ({ cfg, pose, position = [0, 0, 0] }) => {
  const c = cfg.colors;
  const ol = c.outline;
  const k = cfg.scale ?? 1;
  return (
    <group position={position} rotation={[0, pose.yaw, 0]} scale={k}>
      <group position={[0, pose.bob, 0]}>
        {/* legs */}
        {[[-0.18, 0.28], [0.18, 0.28], [-0.18, -0.28], [0.18, -0.28]].map(([x, z]) => (
          <Block key={`${x}${z}`} size={[0.17, 0.34, 0.17]} color={c.body} position={[x, 0.17, z]} outline={0.025} outlineColor={ol} />
        ))}
        {/* body + back patch */}
        <Block size={[0.6, 0.42, 0.88]} color={c.body} position={[0, 0.54, 0]} outlineColor={ol} />
        <Block size={[0.62, 0.08, 0.4]} color={c.patch} position={[0, 0.77, -0.12]} outline={0} />
        {/* tail pivots at the rump */}
        <group position={[0, 0.66, -0.44]} rotation={[0.9, pose.tailWag, 0]}>
          <Block size={[0.1, 0.1, 0.36]} color={c.patch} position={[0, 0, -0.18]} outline={0.02} outlineColor={ol} />
        </group>

        {/* head */}
        <group position={[0, 0.92, 0.46]} rotation={[0, 0, pose.headTilt]}>
          <Block size={[0.56, 0.5, 0.5]} color={c.body} outlineColor={ol} />
          {/* snout + nose */}
          <Block size={[0.3, 0.2, 0.16]} color={c.patch} position={[0, -0.12, 0.32]} outline={0.025} outlineColor={ol} />
          <Block size={[0.12, 0.08, 0.04]} color={c.nose} position={[0, -0.06, 0.41]} outline={0} />
          {/* eyes */}
          {[-0.14, 0.14].map((x) => (
            <group key={x}>
              <mesh position={[x, 0.07, 0.256]}>
                <boxGeometry args={[0.1, 0.12, 0.01]} />
                <meshBasicMaterial color={c.eyes} />
              </mesh>
              <mesh position={[x + 0.025, 0.1, 0.262]}>
                <boxGeometry args={[0.035, 0.035, 0.01]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            </group>
          ))}
          {/* floppy ears hang from the top corners */}
          {[-1, 1].map((sx) => (
            <group key={sx} position={[sx * 0.29, 0.22, 0]} rotation={[0, 0, sx * -0.25]}>
              <Block size={[0.1, 0.32, 0.26]} color={c.ears} position={[0, -0.14, 0]} outline={0.025} outlineColor={ol} />
            </group>
          ))}
        </group>

        {/* collar + bell: the pet's signature item */}
        <Block size={[0.46, 0.09, 0.2]} color={c.collar} position={[0, 0.7, 0.42]} outline={0.02} outlineColor={ol} />
        <Block size={[0.1, 0.1, 0.1]} color={c.bell} position={[0, 0.62, 0.53]} outline={0.02} outlineColor={ol} />
      </group>
    </group>
  );
};
