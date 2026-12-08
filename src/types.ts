export type Caption = { text: string; startFrame: number; endFrame: number; speaker?: string };

/** One spoken line; frames are where its audio sits in voice.wav. Scenes key off these ids. */
export type Line = { id: string; speaker: string; text: string; startFrame: number; endFrame: number };

export type EpisodeData = {
  id: string;
  title?: string;
  fps: number;
  durationInFrames: number;
  tts: { provider: string; pitchMethod: string; voices?: Record<string, unknown> };
  lines: Line[];
  captions: Caption[];
  /** mouth openness 0..1 per video frame, one track per speaker */
  mouth: Record<string, number[]>;
};

export type Vec3 = [number, number, number];

/** Things a character wears. Head items attach in head space, body items in body space. */
export type Accessory =
  | { type: "cap"; color: string }
  | { type: "sprout"; color: string; stem: string }
  | { type: "hood"; color: string }
  | { type: "glasses"; color: string }
  | { type: "bow"; color: string }
  | { type: "fringe"; color: string }
  | { type: "scarf"; color: string; stripe: string }
  | { type: "backpack"; color: string; flap: string };

export type Face = {
  eyes: "tall" | "square" | "sleepy";
  cheeks?: string | null;
};

export type HumanoidConfig = {
  kind?: "humanoid";
  id: string;
  colors: Record<"skin" | "shirt" | "pants" | "shoes" | "outline" | "eyes" | "mouth", string>;
  size: Record<"leg" | "torso" | "arm" | "head", Vec3>;
  face?: Face;
  accessories?: Accessory[];
};

export type PetConfig = {
  kind: "pet";
  id: string;
  colors: Record<"body" | "patch" | "ears" | "nose" | "eyes" | "collar" | "bell" | "outline", string>;
  scale?: number;
};

export type CharacterConfig = HumanoidConfig;
export type AnyCharacter = HumanoidConfig | PetConfig;

/** One camera shot: position/target are interpolated from -> to across [from, to) frames. */
export type Shot = { from: number; to: number; pos: [Vec3, Vec3]; target: [Vec3, Vec3] };
