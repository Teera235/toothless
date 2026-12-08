export type Caption = { text: string; startFrame: number; endFrame: number };

export type EpisodeData = {
  id: string;
  fps: number;
  durationInFrames: number;
  tts: { provider: string; voice: string; pitch: number; pitchMethod: string };
  captions: Caption[];
  /** mouth openness 0..1, one value per video frame */
  mouth: number[];
};

export type CharacterConfig = {
  id: string;
  colors: Record<"skin" | "shirt" | "pants" | "shoes" | "cap" | "outline" | "eyes" | "mouth", string>;
  size: Record<"leg" | "torso" | "arm" | "head", [number, number, number]>;
  accessory?: "cap" | null;
};

export type Vec3 = [number, number, number];

/** One camera shot: position/target are interpolated from -> to across [from, to) frames. */
export type Shot = { from: number; to: number; pos: [Vec3, Vec3]; target: [Vec3, Vec3] };
