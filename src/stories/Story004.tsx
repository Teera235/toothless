/**
 * story-004 "ทำไมหมาถึงกระดิกหาง" (an invented origin legend). Long ago every dog's tail glowed and
 * dogs walked people home at night. The dimmest tail belonged to a small dog that only guided one
 * scared boy. A storm blew every tail out except his: he had saved his light. He wagged it all night
 * to lead the lost villagers home and his light went out for good. Twist: the boy was the narrator's
 * great-grandfather, and the narrator's dog sometimes flickers when the power is out.
 *
 * Present day: HOME (x = 40) and A's bedroom (BEDROOM_X). Legend: a village at the origin with a
 * forest to the west (-x).
 */
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { Color } from "three";
import candA from "../../characters/cand-a.json";
import candB from "../../characters/cand-b.json";
import candC from "../../characters/cand-c.json";
import candD from "../../characters/cand-d.json";
import { lerp, lerp3, ramp, shotsAt, walk, type ShotSpec, type Timeline } from "../lib/timeline";
import { Block } from "../scene/Block";
import { Character, type Pose } from "../scene/Character";
import { Glow, Motes, Sparkles, hash } from "../scene/Fx";
import { Pet, type PetPose } from "../scene/Pet";
import { BEDROOM_X as BX, Bedroom, Ground, House, Rain, Tree } from "../scene/Sets";
import type { HumanoidConfig, PetConfig, Vec3 } from "../types";
import { idle, variant, type StoryDef } from "./common";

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
/** the legend's hero: same look as D (D is his descendant), a bit smaller */
const HERO: PetConfig = { ...D, scale: 0.95 };
const DOGS: PetConfig[] = [
  pet("lg1", "#ffffff", "#3b3b4a", "#3b3b4a", "#5a7be0", 1.25),
  pet("lg2", "#4a4a5a", "#ffffff", "#2a2a33", "#ffd23f", 1.2),
  pet("lg3", "#c9c9d6", "#9a9aab", "#7a7a8c", "#5ad1a8", 1.35),
  pet("lg4", "#e0a36a", "#ffffff", "#8a5a33", "#e8505b", 1.2),
];
const KID = variant(A, "kid-gg", { shirt: "#6f8fb8" }, [{ type: "hood", color: "#5a7ba8" }]);
const VILLAGERS: HumanoidConfig[] = [
  variant(B, "v1", { shirt: "#8a6a4a" }),
  variant(C, "v2", { shirt: "#a86a8a" }),
  variant(B, "v3", { shirt: "#5a7a6a" }),
  variant(C, "v4", { shirt: "#c98b4f" }),
];

const HX = 40; // present-day home
const HOME_DOOR: Vec3 = [HX, 0, -1.4];
const LEG_DOGS: Vec3[] = [
  [-1.6, 0, 0.6],
  [0.2, 0, 1.0],
  [2.0, 0, 0.6],
  [3.6, 0, 0.0],
];
const HERO_SIT: Vec3 = [-3.2, 0, 1.2];
const FOREST_IN: Vec3 = [-14, 0, 0.4];
const lost = (i: number): Vec3 => [-13 - 2.2 * i, 0, -2.4 + 1.6 * (i % 3)];

const mixHex = (a: string, b: string, t: number) => "#" + new Color(a).lerp(new Color(b), Math.max(0, Math.min(1, t))).getHexString();
const faceTo = (from: Vec3, to: Vec3) => Math.atan2(to[0] - from[0], to[2] - from[2]);

/* ------------------------------------------------------------------ shots */
const lift = (specs: ShotSpec[]): ShotSpec[] =>
  specs.map((s) => (s.close ? s : { ...s, target: s.target.map((t) => [t[0], t[1] + 0.7, t[2]]) as [Vec3, Vec3] }));

const shots = (tl: Timeline) =>
  shotsAt(
    tl,
    lift([
      // present: D bursts out of the door wagging; A arrives from the right
      { at: "hook", noPunch: true, pos: [[HX + 1.6, 1.4, 5.6], [HX + 2.4, 2.0, 7.4]], target: [[HX + 0.2, 0.7, 0.2], [HX + 0.6, 1.1, 0.2]] },
      // legend opens wide over the village at night
      { at: "long", noPunch: true, pos: [[0.5, 6.5, 16], [0.5, 4.2, 12]], target: [[0.5, 1.2, -1], [0.5, 1.0, 0]] },
      { at: "guide", pos: [[-3.0, 2.6, 9.0], [-1.0, 2.4, 8.4]], target: [[-6.0, 0.8, 0.5], [-3.0, 0.8, 0.5]] },
      { at: "small", close: true, noPunch: true, pos: [[-3.2, 1.0, 4.6], [-3.0, 0.9, 4.0]], target: [[-3.2, 0.55, 1.2], [-3.2, 0.5, 1.2]] },
      { at: "laugh", pos: [[0.4, 2.2, 8.0], [0.0, 2.0, 7.2]], target: [[-0.6, 0.7, 0.8], [-0.8, 0.7, 0.8]] },
      { at: "boy", pos: [[-6.0, 1.8, 7.0], [-7.6, 1.7, 6.6]], target: [[-7.5, 0.8, 0.4], [-9.0, 0.8, 0.4]] },
      { at: "storm", noPunch: true, pos: [[0.0, 3.4, 11], [0.6, 3.0, 10]], target: [[-1.0, 1.6, -2], [-0.6, 1.6, -2]] },
      { at: "out", pos: [[1.0, 2.0, 8.5], [0.8, 1.9, 7.8]], target: [[1.0, 0.7, 0.6], [1.0, 0.7, 0.6]] },
      { at: "lost", pos: [[-14, 6.0, 11], [-16, 5.5, 10.5]], target: [[-16, 0.6, -1.5], [-18, 0.6, -1.5]] },
      { at: "left", close: true, noPunch: true, pos: [[-3.0, 1.3, 5.6], [-3.1, 1.1, 4.6]], target: [[-3.2, 0.6, 1.2], [-3.2, 0.55, 1.2]] },
      { at: "saved", close: true, noPunch: true, pos: [[-4.6, 1.0, 3.4], [-4.9, 1.0, 2.8]], target: [[-3.2, 0.7, 1.0], [-3.2, 0.75, 1.0]] },
      { at: "run", pos: [[-7.0, 3.2, 8.5], [-12.0, 3.4, 8.6]], target: [[-8.0, 0.6, 0.4], [-13.5, 0.6, 0.4]] },
      // money shot: high crane over the forest, the line of people following the light home
      { at: "follow", noPunch: true, pos: [[-14, 8.5, 15], [-9, 7.5, 15]], target: [[-13, 0.6, 0.0], [-8, 0.6, 0.0]] },
      { at: "dawn", pos: [[2.0, 2.6, 10], [1.4, 2.4, 9.0]], target: [[-1.0, 1.0, -0.5], [-1.0, 1.0, -0.5]] },
      { at: "gone", close: true, noPunch: true, pos: [[-4.2, 1.8, 5.2], [-3.8, 1.5, 4.4]], target: [[-1.4, 0.5, 1.6], [-1.4, 0.5, 1.6]] },
      // present again
      { at: "meaning", pos: [[HX + 2.8, 2.2, 8.0], [HX + 2.0, 2.0, 7.2]], target: [[HX + 0.4, 0.9, 0.4], [HX + 0.4, 0.9, 0.4]] },
      { at: "twist", noPunch: true, pos: [[BX + 0.9, 2.3, 1.6], [BX + 1.6, 2.2, 5.2]], target: [[BX + 0.9, 2.2, -3.0], [BX + 0.3, 1.4, -1.2]] },
      { at: "blink", noPunch: true, pos: [[BX + 2.4, 2.2, 5.6], [BX + 1.8, 1.3, 3.2]], target: [[BX + 0.6, 0.6, -0.2], [BX + 0.9, 0.4, -0.4]] },
    ]),
    { punch: 90, minDist: 7, punchAmount: 0.15 },
  );

/* ------------------------------------------------------------------ helpers */
const dogIdle = (f: number, phase: number): PetPose => ({
  yaw: 0,
  bob: 0.012 * Math.sin(f * 0.15 + phase),
  tailWag: 0.35 * Math.sin(f * 0.3 + phase),
  headTilt: 0.05 * Math.sin(f * 0.08 + phase),
});
const walkPose = (p: Pose, f: number, swing: number): Pose =>
  swing ? { ...p, legL: swing, legR: -swing, armL: -0.7 * swing, armR: 0.7 * swing, bob: 0.04 * Math.abs(Math.sin(f * 0.45)) } : p;

/** Sky with a dawn sweep; legend night is deep blue, present is late afternoon. */
const LegendSky: React.FC<{ dawn: number }> = ({ dawn }) => (
  <mesh position={[-6, 10, -30]}>
    <planeGeometry args={[120, 40]} />
    <meshBasicMaterial color={mixHex("#0e1433", "#ffb782", dawn)} toneMapped={false} fog={false} />
  </mesh>
);

/** The legend village + forest. `sway` bends the trees in the storm. */
const Legend: React.FC<{ frame: number; sway: number; dark: number; dawn: number }> = ({ frame, sway, dark, dawn }) => {
  const trees: { at: Vec3; s: number }[] = [];
  for (let i = 0; i < 26; i++) {
    const x = -9 - (i % 9) * 2.1 - hash(i, 3) * 1.2;
    const z = -6 + Math.floor(i / 9) * 4.4 + hash(i, 7) * 1.8 - (Math.abs(-6 + Math.floor(i / 9) * 4.4) < 1.5 ? 2.6 : 0);
    if (z > 1.8 && x > -21) continue; // keep the camera side of the path open
    trees.push({ at: [x, 0, z], s: 0.9 + hash(i, 11) * 0.6 });
  }
  const win = mixHex("#ffd27a", "#3a3f5a", dark);
  return (
    <group>
      <LegendSky dawn={dawn} />
      {/* dirt path from the forest to the village */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-10, 0.006, 0.4]}>
        <planeGeometry args={[26, 1.6]} />
        <meshToonMaterial color="#b89a6a" />
      </mesh>
      {[
        { at: [-4.2, 0, -6.2] as Vec3, wall: "#e9d3b0", roof: "#8a4a3a" },
        { at: [1.0, 0, -7.4] as Vec3, wall: "#d9c3a0", roof: "#6a5a7a" },
        { at: [5.8, 0, -5.4] as Vec3, wall: "#e2cda8", roof: "#7a4a2a" },
      ].map((h, i) => (
        <group key={i}>
          <House at={h.at} wall={h.wall} roof={h.roof} />
          {/* window light (out in the storm, back at dawn) */}
          {[-0.95, 0.95].map((x) => (
            <mesh key={x} position={[h.at[0] + x, 1.35, h.at[2] + 1.34]}>
              <planeGeometry args={[0.6, 0.55]} />
              <meshBasicMaterial color={win} toneMapped={false} />
            </mesh>
          ))}
        </group>
      ))}
      {trees.map((t, i) => (
        <group key={i} position={t.at} rotation={[0, 0, sway * (0.6 + 0.4 * Math.sin(frame * 0.35 + i))]}>
          <Tree at={[0, 0, 0]} s={t.s} />
        </group>
      ))}
    </group>
  );
};

/** A framed old photo: a sepia card with a tiny boy and dog. */
const OldPhoto: React.FC<{ at: Vec3 }> = ({ at }) => (
  <group position={at}>
    <Block size={[1.1, 0.9, 0.06]} color="#6b4a33" outline={0.02} />
    <mesh position={[0, 0, 0.035]}>
      <planeGeometry args={[0.92, 0.72]} />
      <meshBasicMaterial color="#d9b98a" toneMapped={false} />
    </mesh>
    {/* boy */}
    <Block size={[0.16, 0.16, 0.01]} color="#8a6a4a" position={[-0.12, 0.1, 0.04]} outline={0} />
    <Block size={[0.18, 0.22, 0.01]} color="#6a4a33" position={[-0.12, -0.1, 0.04]} outline={0} />
    {/* dog */}
    <Block size={[0.26, 0.12, 0.01]} color="#8a6a4a" position={[0.16, -0.16, 0.04]} outline={0} />
    <Block size={[0.12, 0.12, 0.01]} color="#8a6a4a" position={[0.3, -0.06, 0.04]} outline={0} />
  </group>
);

/* ------------------------------------------------------------------ scene */
const Scene: React.FC<{ tl: Timeline }> = ({ tl }) => {
  const f = useCurrentFrame();
  const b = (a: string, c?: string) => tl.between(f, a, c);
  const legend = b("long", "meaning");
  const room = b("twist");
  const home = !legend && !room;
  const aTalk = tl.mouth("A", f);

  /* ---------- legend light state ---------- */
  const storm = legend && b("storm", "dawn") ? 1 : 0;
  const flash = storm && b("storm", "lost") && (f - tl.s("storm")) % 46 < 3 ? 1 : 0;
  const dawn = legend ? ramp(f, tl.s("dawn") - 10, tl.s("gone") + 20) : 0;
  const othersOut = (i: number) => ramp(f, tl.s("out") + 8 + i * 12, tl.s("out") + 16 + i * 12);
  const otherGlow = (i: number) => (b("long", "out") ? 1 : b("out", "meaning") ? 1 - othersOut(i) : 0) * (0.85 + 0.15 * Math.sin(f * 0.2 + i));
  // hero: dim, then the saved light swells, pulses with every wag, flickers out at the end
  let heroGlow = 0.28;
  if (b("left", "saved")) heroGlow = 0.28 + 0.1 * Math.sin(f * 0.2);
  if (b("saved", "run")) heroGlow = lerp(0.3, 1, ramp(f, tl.s("saved") + 10, tl.e("saved")));
  if (b("run", "gone")) heroGlow = 1 + 0.6 * Math.abs(Math.sin(f * 0.55));
  if (b("dawn", "gone")) heroGlow = lerp(1.2, 0.6, ramp(f, tl.s("dawn"), tl.e("dawn")));
  if (b("gone", "meaning")) {
    const g = tl.s("gone");
    const flick = f > g + 20 && f < g + 46 ? (Math.floor((f - g) / 3) % 2 ? 0.15 : 0.5) : 0.5;
    heroGlow = f >= g + 46 ? 0 : flick;
  }

  /* ---------- hero dog + boy ---------- */
  let heroPos: Vec3 = HERO_SIT;
  let heroPose: PetPose = { ...dogIdle(f, 0), yaw: 0.2, sit: 1 };
  let kidPos: Vec3 = [-10, 0, 0.4];
  let kidPose: Pose = idle(f, 0, 3);
  let kidVisible = false;
  if (b("laugh", "boy")) heroPose = { ...heroPose, headPitch: 0.45, tailWag: 0.08 * Math.sin(f * 0.2), sit: 1, yaw: 0.6 };
  if (b("boy", "storm")) {
    const w = walk(f, tl.s("boy"), tl.e("boy") + 10, [-5.0, 0, 0.4], [-11.5, 0, 0.4]);
    heroPos = w.pos;
    heroPose = { ...dogIdle(f, 0), yaw: -Math.PI / 2, legSwing: w.swing, bob: w.bob };
    kidVisible = true;
    const kw = walk(f, tl.s("boy"), tl.e("boy") + 10, [-3.8, 0, 0.5], [-10.3, 0, 0.5]);
    kidPos = kw.pos;
    kidPose = { ...walkPose(idle(f, 0, 3), f, kw.swing), yaw: -Math.PI / 2, armL: -1.2, armR: -1.2, armOutL: -0.35, armOutR: -0.35, headPitch: 0.2 };
  }
  if (b("storm", "run")) {
    heroPos = HERO_SIT;
    heroPose = { ...dogIdle(f, 0), yaw: -0.4, sit: b("saved", "run") ? 0 : 1, headPitch: b("left", "saved") ? -0.2 : 0.1, tailWag: b("saved", "run") ? 0.6 * Math.sin(f * 0.6) : 0.1 * Math.sin(f * 0.2) };
  }
  if (b("run", "follow")) {
    const w = walk(f, tl.s("run"), tl.e("run") - 10, HERO_SIT, FOREST_IN);
    heroPos = w.pos;
    const moving = f < tl.e("run") - 10;
    heroPose = { ...dogIdle(f, 0), yaw: moving ? -Math.PI / 2 : Math.PI / 2, legSwing: moving ? w.swing * 1.4 : 0, bob: w.bob, tailWag: 1.1 * Math.sin(f * 1.1) };
  }
  // follow + dawn: the hero leads the line home (forest -> village)
  const lead = b("follow", "gone") ? ramp(f, tl.s("follow"), tl.e("dawn"), Easing.linear) : 0;
  if (b("follow", "gone")) {
    heroPos = lerp3(FOREST_IN, [-1.2, 0, 1.0], lead);
    heroPose = { ...dogIdle(f, 0), yaw: Math.PI / 2 + 0.2, legSwing: 0.5 * Math.sin(f * 0.45), tailWag: 1.1 * Math.sin(f * 1.1) };
  }
  if (b("gone", "meaning")) {
    heroPos = [-1.6, 0, 1.6];
    heroPose = { ...dogIdle(f, 0), yaw: 0.6, sit: 1, headPitch: 0.35 * ramp(f, tl.s("gone") + 40, tl.s("gone") + 60), tailWag: f < tl.s("gone") + 46 ? 0.3 * Math.sin(f * 0.4) : 0.15 * Math.sin(f * 0.15), eyes: f > tl.s("gone") + 60 ? "closed" : "open" };
    kidVisible = true;
    kidPos = [-0.95, 0, 1.6];
    kidPose = { ...idle(f, 0, 3), yaw: -1.4, armL: -1.3, armR: -1.3, armOutL: -0.25, armOutR: -0.25, legL: 1.45, legR: 1.45 };
  }
  if (b("boy", "storm") === false && b("long", "boy")) kidVisible = false;

  /* ---------- villagers ---------- */
  const villagers = VILLAGERS.map((cfg, i) => {
    let pos: Vec3 = [-8 + i * 1.1, 0, -0.2 + (i % 2) * 0.9];
    let pose: Pose = idle(f, 0, i);
    let show = false;
    if (b("guide", "small")) {
      show = i < 2;
      const w = walk(f, tl.s("guide") - 4, tl.e("guide"), [-9.5 - i * 1.2, 0, 0.2 + i * 0.5], [-5.0 - i * 1.2, 0, 0.2 + i * 0.5]);
      pos = w.pos;
      pose = { ...walkPose(pose, f, w.swing), yaw: Math.PI / 2 };
    }
    if (b("lost", "left")) {
      show = true;
      pos = lost(i);
      pose = { ...pose, yaw: Math.sin(f * 0.04 + i * 2) * 1.5, armL: -0.6, armOutL: 0.5, headPitch: -0.1 };
    }
    if (b("follow", "gone")) {
      show = true;
      const t = Math.max(0, lead - 0.07 * (i + 1));
      pos = lerp3([FOREST_IN[0] - 1.4 * (i + 1), 0, 0.4 + (i % 2 ? 0.3 : -0.3)], [-2.5 - 1.2 * i, 0, 0.6 + (i % 2) * 0.8], t);
      pose = { ...walkPose(pose, f + i * 7, t > 0 && t < 1 ? 0.55 * Math.sin((f + i * 7) * 0.45) : 0), yaw: Math.PI / 2 };
    }
    return { cfg, pos, pose, show };
  });

  /* ---------- present day ---------- */
  let dPos: Vec3 = HOME_DOOR;
  let dPose: PetPose = dogIdle(f, 1);
  let aPos: Vec3 = [HX + 2.6, 0, 1.4];
  let aPose: Pose = { ...idle(f, aTalk), yaw: -1.2 };
  if (home && b("hook", "long")) {
    const dw = walk(f, 2, 34, HOME_DOOR, [HX + 0.5, 0, 0.2]);
    dPos = dw.pos;
    dPose = { ...dogIdle(f, 1), yaw: 0.9, legSwing: dw.swing * 1.3, bob: dw.bob + (f > 34 ? 0.06 * Math.abs(Math.sin(f * 0.5)) : 0), tailWag: 1.2 * Math.sin(f * 1.2), headPitch: -0.25 };
    const aw = walk(f, 0, 40, [HX + 3.4, 0, 1.6], [HX + 1.5, 0, 0.6]);
    aPos = aw.pos;
    aPose = { ...walkPose(idle(f, aTalk), f, aw.swing), yaw: -1.2, armR: f > 50 ? -1.6 : aPose.armR, armOutR: f > 50 ? 0.4 : 0 };
  }
  if (home && b("meaning", "twist")) {
    dPos = [HX + 0.4, 0, 0.3];
    dPose = { ...dogIdle(f, 1), yaw: 0.8, tailWag: 1.1 * Math.sin(f * 1.1), headPitch: -0.3, bob: 0.05 * Math.abs(Math.sin(f * 0.5)) };
    aPos = [HX + 1.4, 0, 0.6];
    aPose = { ...idle(f, aTalk), yaw: -1.3, legL: 1.2, legR: 1.2, armR: -1.4 + 0.2 * Math.sin(f * 0.3), headPitch: 0.3 };
  }

  /* ---------- bedroom (twist + blink) ---------- */
  const powerOff = room && b("blink") ? ramp(f, tl.s("blink") + 6, tl.s("blink") + 10) : 0;
  const tailBlink = room && f > tl.e("blink") - 46 && f < tl.e("blink") - 30 ? Math.sin(((f - (tl.e("blink") - 46)) / 16) * Math.PI) : 0;

  /* ---------- light ---------- */
  const legendHemi = legend ? lerp(0.85, 1.5, dawn) * (b("lost", "follow") ? 0.7 : b("follow", "dawn") ? 1.25 : 1) + flash * 1.2 : 0;
  const hemi = legend ? legendHemi : room ? lerp(1.2, 0.35, powerOff) : 1.55;
  const sunC = legend ? mixHex("#9fb0ff", "#ffc48a", dawn) : room ? "#ffd9a0" : "#ffd6a0";
  const sunI = legend ? lerp(0.35, 1.6, dawn) : room ? lerp(0.8, 0.15, powerOff) : 2.0;
  const bg = legend ? mixHex("#0e1433", "#ffb782", dawn) : room ? mixHex("#2a2440", "#0b0c18", powerOff) : "#ffc79a";

  return (
    <group>
      <color attach="background" args={[bg]} />
      <fog attach="fog" args={[bg, 22, 60]} />
      <hemisphereLight args={[legend ? "#9fb0ff" : "#fff3e0", legend ? "#2b2f4a" : "#c9a07a", hemi]} />
      <directionalLight position={[6, 9, 6]} intensity={sunI} color={sunC} />

      {/* ----- present: home ----- */}
      {home && (
        <group>
          <group position={[HX, 0, 0]}>
            <Ground color="#9fd37a" />
          </group>
          <House at={[HX, 0, -2.7]} wall="#ffe6a6" roof="#e2574c" />
          <Tree at={[HX - 3.4, 0, -2.4]} s={1.1} />
          <Tree at={[HX + 4.0, 0, -4.0]} s={1.3} />
          <Block size={[0.12, 0.7, 4]} color="#ffffff" position={[HX - 2.3, 0.35, 1.0]} outline={0.02} />
          <Pet cfg={D} pose={dPose} position={dPos} />
          <Character cfg={A} pose={aPose} position={aPos} />
          {b("meaning", "twist") && (
            <>
              <Character cfg={C} pose={{ ...idle(f, 0, 2), yaw: -0.5, armR: -1.0 + 0.3 * Math.sin(f * 0.3) }} position={[HX - 1.4, 0, -0.2]} />
              <Pet cfg={DOGS[0]} pose={{ ...dogIdle(f, 2), yaw: 1.4, tailWag: 1.0 * Math.sin(f * 1.0 + 1), headPitch: -0.3 }} position={[HX - 2.4, 0, 0.2]} />
            </>
          )}
        </group>
      )}

      {/* ----- legend ----- */}
      {legend && (
        <group>
          <Ground color={mixHex("#26301f", "#6f9a55", dawn)} />
          <Legend frame={f} sway={storm ? 0.12 : 0} dark={b("storm", "dawn") ? 1 : 0} dawn={dawn} />
          {storm > 0 &&
            [-12, -6, 0, 4].map((x) => (
              <group key={x} position={[x, 0, 3.5]}>
                <Rain frame={f + x * 7} w={7} h={7} amount={1.4} />
              </group>
            ))}
          {/* the other dogs sit in a row in the village */}
          {DOGS.map((cfg, i) => {
            const barking = b("laugh", "boy") && Math.sin(f * 0.5 + i * 1.7) > 0.2;
            const pose: PetPose = {
              ...dogIdle(f, i + 1),
              yaw: b("laugh", "boy") ? faceTo(LEG_DOGS[i], HERO_SIT) : 0.1,
              sit: 1,
              mouth: barking ? 0.6 : 0,
              tailGlow: otherGlow(i),
              tailGlowColor: "#ffe27a",
            };
            // guide: two of them walk the villagers in from the forest
            let at = LEG_DOGS[i];
            if (b("guide", "small") && i < 2) {
              const w = walk(f, tl.s("guide") - 4, tl.e("guide"), [-8.6 - i * 1.2, 0, 0.9 + i * 0.4], [-4.1 - i * 1.2, 0, 0.9 + i * 0.4]);
              at = w.pos;
              Object.assign(pose, { yaw: Math.PI / 2, sit: 0, legSwing: w.swing, tailWag: 0.6 * Math.sin(f * 0.6) });
            }
            if (b("lost", "follow") || b("follow", "meaning")) return null;
            return <Pet key={cfg.id} cfg={cfg} pose={pose} position={at} />;
          })}
          <Pet cfg={HERO} pose={{ ...heroPose, tailGlow: Math.min(1, heroGlow), tailGlowColor: "#fff0a0" }} position={heroPos} />
          {heroGlow > 0.4 && <pointLight position={[heroPos[0] - 0.4, 1.0, heroPos[2]]} intensity={4 * heroGlow} distance={6 + 4 * heroGlow} color="#ffe08a" />}
          {heroGlow > 1 && <Glow at={[heroPos[0] + (heroPose.yaw > 0 ? -0.6 : 0.6), 0.9, heroPos[2]]} radius={0.5 * heroGlow} strength={0.55} color="#ffe27a" />}
          {kidVisible && (
            <group position={kidPos} scale={0.72}>
              <Character cfg={KID} pose={kidPose} />
            </group>
          )}
          {villagers.map((v, i) => v.show && <Character key={i} cfg={v.cfg} pose={v.pose} position={v.pos} />)}

          {/* the river of light: motes trail behind the hero along the path */}
          {b("follow", "gone") && (
            <group>
              {Array.from({ length: 16 }, (_, j) => {
                const x = heroPos[0] - 0.9 - j * 0.85;
                if (x < FOREST_IN[0] - 6) return null;
                const pulse = 0.5 + 0.5 * Math.sin(f * 0.25 - j * 0.7);
                return <Glow key={j} at={[x, 0.35 + 0.15 * pulse, 0.4 + 0.25 * Math.sin(j * 1.3)]} radius={0.32 + 0.12 * pulse} strength={0.55 * (1 - j / 18)} color="#ffe08a" />;
              })}
              <Motes frame={f} center={[lerp(FOREST_IN[0], -1.2, lead) - 4, 0.5, 0.4]} spread={[9, 1.0, 1.4]} count={120} color="#ffe08a" opacity={1} seed={9} />
              <Sparkles frame={f} start={tl.s("follow")} at={[heroPos[0], 0.9, heroPos[2]]} count={40} seed={21} speed={2.0} life={40} size={0.05} colors={["#fff3a8", "#ffd27a"]} />
            </group>
          )}
          <Sparkles frame={f} start={tl.s("saved") + 20} at={[HERO_SIT[0] - 0.6, 0.9, HERO_SIT[2]]} count={24} seed={22} speed={1.2} size={0.04} colors={["#fff3a8"]} />
          <Sparkles frame={f} start={tl.s("long") + 10} at={[1.0, 1.0, 0.6]} count={30} seed={23} speed={1.0} size={0.04} colors={["#fff3a8", "#ffd27a"]} />
          {!storm && !dawn && <Motes frame={f} center={[0, 3, -2]} spread={[24, 6, 10]} count={30} color="#c9d4ff" opacity={0.3} seed={5} />}
        </group>
      )}

      {/* ----- present: A's bedroom ----- */}
      {room && (
        <group>
          <Bedroom frame={f} night={1} rain={0} />
          <OldPhoto at={[BX + 0.9, 2.2, -3.0]} />
          {powerOff < 1 && <pointLight position={[BX + 0.55, 1.4, -2.3]} intensity={5 * (1 - powerOff)} distance={6} color="#ffcf7a" />}
          <Character cfg={A} pose={{ ...idle(f, aTalk), yaw: 0.3, legL: 1.45, legR: 1.45, headPitch: b("blink") ? 0.25 : -0.1 }} position={[BX + 0.2, 0.62 - A.size.leg[1] + 0.08, -0.6]} />
          <Pet cfg={D} pose={{ ...dogIdle(f, 1), yaw: -0.9, sit: 0, eyes: b("blink") ? "closed" : "open", tailWag: b("blink") ? 0.1 * Math.sin(f * 0.1) : 0.6 * Math.sin(f * 0.5), tailGlow: tailBlink, tailGlowColor: "#fff0a0" }} position={[BX + 1.2, 0, 0.3]} />
          {tailBlink > 0.05 && <pointLight position={[BX + 1.5, 0.7, 0.6]} intensity={2.5 * tailBlink} distance={3} color="#ffe08a" />}
        </group>
      )}
    </group>
  );
};

/* ------------------------------------------------------------------ overlay */
const Overlay: React.FC<{ tl: Timeline }> = ({ tl }) => {
  const f = useCurrentFrame();
  const b = (a: string, c?: string) => tl.between(f, a, c);
  const legend = b("long", "meaning");
  const flash = b("storm", "lost") && (f - tl.s("storm")) % 46 < 3 ? 0.5 : 0;
  // dip to black at the two time jumps (present -> legend -> present)
  const dip = (at: number) => interpolate(f, [at - 8, at - 1, at + 8], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const black = Math.max(dip(tl.s("long")), dip(tl.s("meaning")), dip(tl.s("twist")));
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {legend && <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 50%, rgba(60,35,10,0.55) 100%)" }} />}
      {legend && <AbsoluteFill style={{ backgroundColor: "#c9904f", opacity: 0.12, mixBlendMode: "multiply" }} />}
      {flash > 0 && <AbsoluteFill style={{ backgroundColor: "#eef2ff", opacity: flash }} />}
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: black }} />
    </AbsoluteFill>
  );
};

const shake = (tl: Timeline, f: number) => (tl.between(f, "storm", "lost") ? 0.18 + ((f - tl.s("storm")) % 46 < 6 ? 0.4 : 0) : 0);

export const story004: StoryDef = { shots, Scene, Overlay, shake, background: "#0e1433", fov: 52 };
