import type { PetConfig, Vec3 } from "../types";
import { Block } from "./Block";

export type PetPose = {
  yaw: number;
  bob: number;
  tailWag: number;
  headTilt: number;
  /** 0..1 jaw open (speaking) */
  mouth?: number;
  /** walk cycle leg swing in radians */
  legSwing?: number;
  /** bell swing in radians (the pet's "voice" in story-002) */
  bellSwing?: number;
  /** 0..1 sitting: front rises, rear stays down */
  sit?: number;
  /** head pitch, + looks down / - looks up */
  headPitch?: number;
  eyes?: "open" | "closed";
  /** 0..1 glowing tail tip (story-004 legend) */
  tailGlow?: number;
  tailGlowColor?: string;
};

export const petRestPose: PetPose = { yaw: 0, bob: 0, tailWag: 0, headTilt: 0 };

/** Blocky puppy: box body on four legs, floppy ears, collar with a bell. Faces +z. */
export const Pet: React.FC<{ cfg: PetConfig; pose: PetPose; position?: Vec3 }> = ({ cfg, pose, position = [0, 0, 0] }) => {
  const c = cfg.colors;
  const ol = c.outline;
  const k = cfg.scale ?? 1;
  const sit = pose.sit ?? 0;
  const sw = pose.legSwing ?? 0;
  const jaw = pose.mouth ?? 0;
  const closed = pose.eyes === "closed";
  return (
    <group position={position} rotation={[0, pose.yaw, 0]} scale={k}>
      <group position={[0, pose.bob, 0]}>
        {/* rear legs stay put; the rest pivots up around the hips when sitting */}
        {[-0.18, 0.18].map((x, i) => (
          <group key={`r${x}`} position={[x, 0.34, -0.28]} rotation={[(i ? -sw : sw) * (1 - sit), 0, 0]}>
            <Block size={[0.17, 0.34 - sit * 0.1, 0.17]} color={c.body} position={[0, -0.17 + sit * 0.05, 0]} outline={0.025} outlineColor={ol} />
          </group>
        ))}
        <group position={[0, 0.34 - sit * 0.08, -0.28]} rotation={[-sit * 0.55, 0, 0]}>
          <group position={[0, -0.34, 0.28]}>
            {[-0.18, 0.18].map((x, i) => (
              <group key={`f${x}`} position={[x, 0.34, 0.28]} rotation={[(i ? sw : -sw) * (1 - sit) + sit * 0.55, 0, 0]}>
                <Block size={[0.17, 0.34 + sit * 0.22, 0.17]} color={c.body} position={[0, -0.17 - sit * 0.11, 0]} outline={0.025} outlineColor={ol} />
              </group>
            ))}
            {/* body + back patch */}
            <Block size={[0.6, 0.42, 0.88]} color={c.body} position={[0, 0.54, 0]} outlineColor={ol} />
            <Block size={[0.62, 0.08, 0.4]} color={c.patch} position={[0, 0.77, -0.12]} outline={0} />
            {/* tail pivots at the rump */}
            <group position={[0, 0.66, -0.44]} rotation={[0.9 - sit * 0.9, pose.tailWag, 0]}>
              <Block size={[0.1, 0.1, 0.36]} color={c.patch} position={[0, 0, -0.18]} outline={0.02} outlineColor={ol} />
              {(pose.tailGlow ?? 0) > 0.01 && (
                <group position={[0, 0, -0.38]}>
                  <mesh>
                    <boxGeometry args={[0.13, 0.13, 0.13]} />
                    <meshBasicMaterial color={pose.tailGlowColor ?? "#fff3a8"} toneMapped={false} />
                  </mesh>
                  {[0.28, 0.55, 0.95].map((r, i) => (
                    <mesh key={r}>
                      <sphereGeometry args={[r * (0.6 + 0.4 * (pose.tailGlow ?? 0)), 16, 12]} />
                      <meshBasicMaterial color={pose.tailGlowColor ?? "#ffe27a"} transparent opacity={(0.32 - i * 0.09) * (pose.tailGlow ?? 0)} blending={2} depthWrite={false} toneMapped={false} />
                    </mesh>
                  ))}
                </group>
              )}
            </group>

            {/* head */}
            <group position={[0, 0.92, 0.46]} rotation={[(pose.headPitch ?? 0) + sit * 0.5, 0, pose.headTilt]}>
              <Block size={[0.56, 0.5, 0.5]} color={c.body} outlineColor={ol} />
              {/* snout (upper jaw) + nose */}
              <Block size={[0.3, 0.14, 0.16]} color={c.patch} position={[0, -0.09, 0.32]} outline={0.025} outlineColor={ol} />
              <Block size={[0.12, 0.08, 0.04]} color={c.nose} position={[0, -0.04, 0.41]} outline={0} />
              {/* lower jaw hinges open when speaking; dark mouth inside */}
              <group position={[0, -0.16, 0.25]} rotation={[jaw * 0.5, 0, 0]}>
                <Block size={[0.26, 0.06, 0.15]} color={c.patch} position={[0, -0.03, 0.07]} outline={0.02} outlineColor={ol} />
              </group>
              {jaw > 0.05 && (
                <mesh position={[0, -0.17, 0.33]}>
                  <boxGeometry args={[0.2, 0.08 * jaw + 0.01, 0.12]} />
                  <meshBasicMaterial color="#6b2a33" />
                </mesh>
              )}
              {/* eyes */}
              {[-0.14, 0.14].map((x) => (
                <group key={x}>
                  <mesh position={[x, closed ? 0.05 : 0.07, 0.256]}>
                    <boxGeometry args={closed ? [0.12, 0.03, 0.01] : [0.1, 0.12, 0.01]} />
                    <meshBasicMaterial color={c.eyes} />
                  </mesh>
                  {!closed && (
                    <mesh position={[x + 0.025, 0.1, 0.262]}>
                      <boxGeometry args={[0.035, 0.035, 0.01]} />
                      <meshBasicMaterial color="#ffffff" />
                    </mesh>
                  )}
                </group>
              ))}
              {/* floppy ears hang from the top corners */}
              {[-1, 1].map((sx) => (
                <group key={sx} position={[sx * 0.29, 0.22, 0]} rotation={[0, 0, sx * -0.25]}>
                  <Block size={[0.1, 0.32, 0.26]} color={c.ears} position={[0, -0.14, 0]} outline={0.025} outlineColor={ol} />
                </group>
              ))}
            </group>

            {/* collar + bell: the pet's signature item; bell hangs from the collar */}
            <Block size={[0.46, 0.09, 0.2]} color={c.collar} position={[0, 0.7, 0.42]} outline={0.02} outlineColor={ol} />
            <group position={[0, 0.67, 0.53]} rotation={[0, 0, pose.bellSwing ?? 0]}>
              <Block size={[0.1, 0.1, 0.1]} color={c.bell} position={[0, -0.05, 0]} outline={0.02} outlineColor={ol} />
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};
