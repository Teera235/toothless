import { BackSide } from "three";
import type { Vec3 } from "../types";
import { toonGradient } from "./toon";

type Props = {
  size: Vec3;
  color: string;
  position?: Vec3;
  rotation?: Vec3;
  /** outline thickness in world units (inverted hull); 0 disables */
  outline?: number;
  outlineColor?: string;
};

/** A toon-shaded box with an inverted-hull outline: the basic unit of every blocky thing. */
export const Block: React.FC<Props> = ({
  size,
  color,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  outline = 0.035,
  outlineColor = "#1b1b2b",
}) => {
  const [w, h, d] = size;
  return (
    <group position={position} rotation={rotation}>
      <mesh>
        <boxGeometry args={size} />
        <meshToonMaterial color={color} gradientMap={toonGradient()} />
      </mesh>
      {outline > 0 && (
        <mesh scale={[(w + outline * 2) / w, (h + outline * 2) / h, (d + outline * 2) / d]}>
          <boxGeometry args={size} />
          <meshBasicMaterial color={outlineColor} side={BackSide} />
        </mesh>
      )}
    </group>
  );
};
