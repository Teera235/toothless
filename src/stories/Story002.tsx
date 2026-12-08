/**
 * story-002 "พูดได้วันละคำ": every pet can say one word a day. A's dog never says anything,
 * only rings its bell. On a stormy night it speaks a whole sentence: it saved a year of words.
 */
import { AbsoluteFill, Easing, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/Kanit";
import candA from "../../characters/cand-a.json";
import candB from "../../characters/cand-b.json";
import candC from "../../characters/cand-c.json";
import candD from "../../characters/cand-d.json";
import { lerp, ramp, shotsAt, walk, type Timeline } from "../lib/timeline";
import { Character, type Pose } from "../scene/Character";
import { Pet, type PetPose } from "../scene/Pet";
import { Ball, Bone, Bowl, Tears, WordSparks } from "../scene/Props";
import { BEDROOM_X as BX, Bedroom, Ground, Town } from "../scene/Sets";
import type { HumanoidConfig, PetConfig, Vec3 } from "../types";
import { idle, type StoryDef } from "./common";

const { fontFamily } = loadFont("normal", { weights: ["700"], subsets: ["thai", "latin"] });

const A = candA as unknown as HumanoidConfig;
const B = candB as unknown as HumanoidConfig;
const C = candC as unknown as HumanoidConfig;
const D = candD as unknown as PetConfig;
const pet = (id: string, body: string, patch: string, ears: string, collar: string, scale: number): PetConfig => ({
  kind: "pet",
  id,
  colors: { ...D.colors, body, patch, ears, collar, bell: collar },
  scale,
});
const DOG1 = pet("dog1", "#ffffff", "#3b3b4a", "#3b3b4a", "#5a7be0", 1.05);
const DOG2 = pet("dog2", "#4a4a5a", "#ffffff", "#2a2a33", "#ffd23f", 0.85);
const DOG3 = pet("dog3", "#c9c9d6", "#9a9aab", "#7a7a8c", "#5ad1a8", 1.3);

const A_STREET: Vec3 = [0.3, 0, 0.6];
const D_STREET: Vec3 = [1.4, 0, 1.0];
const DOG1_AT: Vec3 = [-3.2, 0, -0.4];
const DOG2_AT: Vec3 = [3.6, 0, -0.2];
const DOG3_AT: Vec3 = [-6.8, 0, 1.6];
const BED_A: Vec3 = [BX - 0.8, 1.0, -0.3];
const D_BEDSIDE: Vec3 = [BX + 0.45, 0, -1.6];

const shots = (tl: Timeline) =>
  shotsAt(tl, [
    { at: "hook", pos: [[1.4, 1.3, 2.6], [0.6, 2.6, 9.5]], target: [[1.4, 1.0, 1.0], [0.5, 1.4, 0.4]] },
    { at: "n1", pos: [[-2.2, 1.8, 3.6], [-2.6, 1.6, 3.0]], target: [[-3.2, 0.9, -0.4], [-3.2, 0.9, -0.4]] },
    { at: "n2", pos: [[4.4, 2.0, 4.4], [4.0, 1.7, 3.6]], target: [[3.4, 1.0, -0.4], [3.6, 0.8, -0.2]] },
    { at: "n3", pos: [[-5.4, 2.2, 6.4], [-6.0, 1.7, 5.0]], target: [[-6.6, 1.2, 1.0], [-6.8, 1.0, 1.6]] },
    { at: "mine", pos: [[1.6, 2.4, 6.6], [1.0, 2.2, 5.6]], target: [[0.8, 1.2, 0.8], [0.8, 1.2, 0.8]] },
    { at: "bell", pos: [[2.6, 1.5, 5.4], [2.2, 1.4, 4.8]], target: [[1.2, 0.9, 1.0], [1.2, 1.0, 1.0]] },
    { at: "doubt", pos: [[1.2, 2.9, 5.2], [0.8, 2.8, 4.5]], target: [[0.3, 2.2, 0.6], [0.3, 2.3, 0.6]] },
    { at: "sick", pos: [[BX + 0.6, 3.6, 1.4], [BX + 0.1, 3.8, 0.2]], target: [[BX - 0.8, 0.9, -1.8], [BX - 0.8, 1.0, -2.2]] },
    { at: "dark", pos: [[BX + 1.8, 2.8, 4.6], [BX + 1.4, 2.6, 4.0]], target: [[BX + 0.6, 1.8, -2.4], [BX + 0.2, 1.6, -2.0]] },
    { at: "scared", pos: [[BX - 0.4, 3.9, -0.4], [BX - 0.5, 3.6, -0.8]], target: [[BX - 0.8, 1.0, -2.4], [BX - 0.8, 1.0, -2.45]] },
    { at: "ring", pos: [[BX + 2.0, 1.8, 5.2], [BX + 2.2, 1.9, 4.4]], target: [[BX - 2.4, 0.8, 1.0], [BX + 0.2, 0.8, -1.2]] },
    { at: "speak", pos: [[BX + 2.2, 1.6, 1.6], [BX + 1.9, 1.5, 1.0]], target: [[BX + 0.45, 1.05, -1.6], [BX + 0.45, 1.1, -1.6]] },
    { at: "whole", pos: [[BX + 1.4, 2.8, 2.6], [BX + 1.1, 2.6, 2.2]], target: [[BX - 0.3, 0.9, -1.8], [BX - 0.2, 0.9, -1.8]] },
    { at: "saved", pos: [[BX + 2.2, 1.6, 1.6], [BX + 0.6, 2.2, 2.4]], target: [[BX + 0.45, 1.3, -1.6], [BX + 0.3, 1.5, -1.6]] },
    { at: "forme", pos: [[BX - 0.4, 3.9, -0.4], [BX - 0.5, 3.7, -0.8]], target: [[BX - 0.8, 1.0, -2.4], [BX - 0.8, 1.0, -2.45]] },
    { at: "morning", pos: [[BX + 1.4, 2.6, 6.6], [BX + 1.2, 2.4, 5.8]], target: [[BX + 0.6, 1.5, -0.2], [BX + 0.6, 1.4, 0]] },
    { at: "ask", pos: [[BX + 3.0, 2.4, 5.8], [BX + 2.6, 2.2, 5.0]], target: [[BX + 0.8, 1.2, 0.3], [BX + 0.8, 1.1, 0.3]] },
    { at: "loop", pos: [[BX + 2.4, 1.5, 4.8], [BX + 2.1, 1.4, 4.2]], target: [[BX + 1.3, 0.9, 0.7], [BX + 1.3, 1.0, 0.7]] },
    { at: "end", pos: [[BX + 2.1, 1.4, 4.2], [BX + 1.8, 1.25, 3.1]], target: [[BX + 1.3, 1.0, 0.7], [BX + 1.3, 1.05, 0.7]] },
  ]);

/** Pet pose helper: breathing, a lazy tail wag, mouth from that speaker's track. */
const petIdle = (f: number, mouth: number, phase = 0): PetPose => ({
  yaw: 0,
  bob: 0.015 * Math.sin(f * 0.15 + phase),
  tailWag: 0.4 * Math.sin(f * 0.35 + phase),
  headTilt: 0.06 * Math.sin(f * 0.08 + phase),
  mouth,
});

/** Bell shake: a quick decaying jingle starting at t0. */
const jingle = (f: number, t0: number, len = 40) => (f >= t0 && f < t0 + len ? 0.7 * Math.sin((f - t0) * 1.3) * (1 - (f - t0) / len) : 0);

const Scene: React.FC<{ tl: Timeline }> = ({ tl }) => {
  const f = useCurrentFrame();
  const inRoom = f >= tl.s("sick") - 4;
  const aTalk = tl.mouth("A", f);

  /* ---------- lighting: day street -> fever night -> power cut -> morning ---------- */
  const night = inRoom && f < tl.s("morning") - 4 ? 1 : 0;
  const powerOff = night ? ramp(f, tl.s("dark") + 18, tl.s("dark") + 24) : 0;
  const flash = tl.between(f, "dark", "scared") && ((f - tl.s("dark")) % 40 < 3) ? 1 : 0;
  const warm = night ? ramp(f, tl.s("speak"), tl.s("speak") + 20) * (1 - ramp(f, tl.s("forme") + 40, tl.s("morning"))) : 0;
  const hemi = night ? lerp(1.3, 0.95, powerOff) + flash * 1.2 + warm * 0.3 : 1.6;
  const sun = night ? lerp(0.9, 0.6, powerOff) : 2.2;
  const bg = night ? "#141a33" : "#a7dcff";

  /* ---------- A ---------- */
  let aPose: Pose = { ...idle(f, aTalk), yaw: 0.35 };
  let aPos: Vec3 = A_STREET;
  let aRot: Vec3 = [0, 0, 0];
  let aOnHead: React.ReactNode = null;
  let aCfg = A;
  if (!inRoom) {
    if (tl.between(f, "bell", "doubt")) aPose = { ...aPose, yaw: 0.6, headPitch: 0.25, armOutL: 0.4, armOutR: 0.4 };
    if (tl.between(f, "doubt", "sick")) aPose = { ...aPose, yaw: 0.2, headPitch: 0.3, headTilt: 0.15 };
  } else if (night) {
    // in bed, face up; fever cheeks; tears while scared; calm (eyes closed) after the dog speaks
    aPos = BED_A;
    aRot = [-Math.PI / 2, 0, 0];
    aCfg = { ...A, face: { eyes: "square", cheeks: "#ff4d5e" } };
    const calm = f >= tl.s("forme");
    aPose = { ...idle(f, aTalk * 0.5), bob: 0, armL: 0, armR: 0, headTilt: 0.15 * Math.sin(f * 0.05), eyes: calm ? "closed" : "open", mouth: calm ? 0 : aTalk * 0.5 };
    if (tl.between(f, "scared", "speak")) aOnHead = <Tears frame={f} z={A.size.head[2] / 2 + 0.006} />;
  } else {
    // morning: up and well, stretching, then looking down at the dog
    const m = tl.s("morning");
    const stretch = f < tl.s("ask") ? Math.sin(ramp(f, m + 5, m + 60) * Math.PI) : 0;
    aPos = [BX + 0.2, 0, 0.1];
    aPose = { ...idle(f, aTalk), yaw: 0.7, armL: -2.8 * stretch, armR: -2.8 * stretch, headPitch: f >= tl.s("ask") ? 0.35 : 0 };
  }
  const aPlant = { stem: 0.26, canopy: 0, sway: 0.04 * Math.sin(f * 0.08) };

  /* ---------- D (A's dog) ---------- */
  let dPos: Vec3 = D_STREET;
  let dPose: PetPose = { ...petIdle(f, 0), yaw: -0.45, sit: 1, headPitch: -0.2 };
  let dVisible = true;
  if (!inRoom) {
    const ring = tl.between(f, "bell", "doubt") ? jingle(f, tl.s("bell") + 10) + jingle(f, tl.s("bell") + 55) : 0;
    dPose = { ...dPose, bellSwing: ring, headTilt: ring * 0.3 + dPose.headTilt };
  } else if (night) {
    dVisible = f >= tl.s("ring") - 2;
    const r = tl.s("ring");
    const w = walk(f, r, r + 70, [BX - 3.0, 0, 1.3], D_BEDSIDE);
    dPos = w.pos;
    const walking = f < r + 70;
    dPose = {
      ...petIdle(f, tl.mouth("D", f)),
      yaw: walking ? 0.9 : -0.75,
      legSwing: w.swing,
      bob: w.bob,
      sit: walking ? 0 : ramp(f, r + 70, r + 80),
      bellSwing: walking ? 0.5 * Math.sin(f * 0.9) : 0,
      headPitch: walking ? 0 : -0.2,
    };
    if (f >= tl.s("forme")) dPose = { ...dPose, eyes: "closed", tailWag: 0.2 * Math.sin(f * 0.2) };
  } else {
    dPos = [BX + 1.3, 0, 0.7];
    const ring = tl.between(f, "loop", "end") ? jingle(f, tl.s("loop") + 20) : tl.between(f, "end") ? jingle(f, tl.e("end") - 30, 30) : 0;
    dPose = { ...petIdle(f, 0), yaw: -0.7, sit: 1, headPitch: -0.3, bellSwing: ring, tailWag: 0.6 * Math.sin(f * 0.5) };
  }
  const sparks = night ? ramp(f, tl.s("speak") + 10, tl.s("saved") + 60, Easing.linear) * (1 - ramp(f, tl.s("forme") + 30, tl.s("morning") - 5)) : 0;

  /* ---------- neighbourhood dogs (each speaks on its own line) ---------- */
  const say = (id: string, phase: number): PetPose => {
    const t = tl.s(id);
    const hop = f >= t && f < t + 12 ? 0.12 * Math.sin(((f - t) / 12) * Math.PI) : 0;
    return { ...petIdle(f, tl.mouth(id === "w1" ? "dog1" : id === "w2" ? "dog2" : "dog3", f), phase), bob: hop, headPitch: -0.2 };
  };
  const passer = walk(f, tl.s("n3"), tl.s("w3") + 40, [-9.5, 0, 2.6], [-4.2, 0, 2.6]);

  return (
    <group>
      <color attach="background" args={[bg]} />
      <fog attach="fog" args={[bg, 30, 70]} />
      <hemisphereLight args={[night ? "#9fb0ff" : "#ffffff", night ? "#2b2f4a" : "#7fbf6a", hemi]} />
      <directionalLight position={[5, 9, 6]} intensity={sun} color={night ? "#b8c4ff" : "#ffffff"} />
      {night > 0 && powerOff < 1 && <pointLight position={[BX + 0.55, 1.4, -2.3]} intensity={6 * (1 - powerOff)} distance={6} color="#ffcf7a" />}
      {warm > 0 && <pointLight position={[BX + 0.4, 2.6, -0.6]} intensity={1.2 * warm} distance={5} color="#ffd98a" />}
      <Ground color={night ? "#2f3a2a" : "#8fd16a"} />

      <Town />
      <Pet cfg={DOG1} pose={{ ...say("w1", 0), yaw: 0.4 }} position={DOG1_AT} />
      <group position={[DOG1_AT[0] + 0.3, 0, DOG1_AT[2] + 1.0]}>
        <Bowl />
      </group>
      <Pet cfg={DOG2} pose={{ ...say("w2", 1), yaw: -0.5, tailWag: 0.9 * Math.sin(f * 0.6) }} position={DOG2_AT} />
      <group position={[DOG2_AT[0] - 0.7, 0, DOG2_AT[2] + 0.9]}>
        <Ball />
      </group>
      <Character cfg={C} pose={{ ...idle(f, 0, 2), yaw: -0.6, armR: tl.between(f, "n2", "n3") ? -1.2 : 0 }} position={[DOG2_AT[0] + 1.3, 0, DOG2_AT[2] - 0.3]} />
      <Pet cfg={DOG3} pose={{ ...say("w3", 2), yaw: 0.9 }} position={DOG3_AT} />
      <Character cfg={B} pose={{ ...idle(f, 0, 4), yaw: Math.PI / 2, legL: passer.swing, legR: -passer.swing, bob: passer.bob }} position={passer.pos} holdR={<Bone />} />

      <Bedroom frame={f} night={night} rain={night} lightning={flash} />
      {dVisible && <Pet cfg={D} pose={dPose} position={dPos} />}
      {sparks > 0 && (
        <group position={[D_BEDSIDE[0], 0, D_BEDSIDE[2]]}>
          <WordSparks frame={f} amount={sparks} radius={1.0} />
        </group>
      )}

      <Character cfg={aCfg} pose={aPose} position={aPos} rotation={aRot} plant={aPlant} onHead={aOnHead} />
      {inRoom && night > 0 && (
        // blanket over the patient
        <mesh position={[BX - 0.8, 1.0, -1.05]}>
          <boxGeometry args={[1.85, 0.7, 1.85]} />
          <meshToonMaterial color="#ff9aa2" />
        </mesh>
      )}
    </group>
  );
};

/** Word bubbles for the neighbourhood dogs: one word, popping in above the dog. */
const Overlay: React.FC<{ tl: Timeline }> = ({ tl }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const active = ["w1", "w2", "w3"].map((id) => tl.line(id)).find((l) => f >= l.startFrame - 2 && f < l.endFrame + 12);
  if (!active) return null;
  const pop = spring({ frame: f - active.startFrame + 2, fps, config: { damping: 10, stiffness: 240 } });
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          top: 220,
          left: 540,
          transform: `translateX(-50%) scale(${pop})`,
          background: "#ffffff",
          border: "10px solid #1b1b2b",
          borderRadius: 48,
          padding: "18px 56px",
          fontFamily,
          fontWeight: 700,
          fontSize: 120,
          color: "#1b1b2b",
        }}
      >
        {active.text}
      </div>
    </AbsoluteFill>
  );
};

export const story002: StoryDef = { shots, Scene, Overlay, background: "#a7dcff" };
