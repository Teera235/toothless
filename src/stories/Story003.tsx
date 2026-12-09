/**
 * story-003 "ตุ๊กตาลืมตาคืนวันศุกร์": every Friday at midnight the toys wake up. A stakes out
 * his little sister's room and finds they come to repair broken toys. The foreman is A's own
 * old bear. Together they fix C's music box just before sunrise.
 */
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { AdditiveBlending, Color } from "three";
import candA from "../../characters/cand-a.json";
import candC from "../../characters/cand-c.json";
import candD from "../../characters/cand-d.json";
import { lerp, lerp3, ramp, shotsAt, type Timeline } from "../lib/timeline";
import { Block } from "../scene/Block";
import { Character, type Pose } from "../scene/Character";
import { Blueprint, Doll, Flashlight, Glass, MusicBox, MusicNotes, Needle, RockingHorse, Screwdriver, Train, WallClock, type DollKind } from "../scene/Dolls";
import { Glow, Motes, Sparkles } from "../scene/Fx";
import { Pet, type PetPose } from "../scene/Pet";
import { StringLine, Tears, ToyRobot } from "../scene/Props";
import type { HumanoidConfig, PetConfig, Vec3 } from "../types";
import { idle, type StoryDef } from "./common";

const A = candA as unknown as HumanoidConfig;
const C = candC as unknown as HumanoidConfig;
const D = candD as unknown as PetConfig;

/* ------------------------------------------------------------------ layout */
const SHELF_Z = -3.0;
const SHELF_X = 0.6;
const TIER = [0.08, 1.08, 2.08];
const WINDOW: Vec3 = [3.2, 2.5, -3.38];
const CLOCK: Vec3 = [-1.0, 3.5, -3.36];
const NIGHTSTAND: Vec3 = [-1.4, 0, -2.9];
const BED: Vec3 = [-2.7, 0, -1.9];
const FUTON: Vec3 = [1.9, 0, 1.0];
const FLOUR: Vec3 = [0.5, 0, 0.6];
const MBOX_FLOOR: Vec3 = [0.6, 0, 0.3];

const DOLLS: DollKind[] = ["bear", "bunny", "robot", "soldier", "rag"];
const SHELF: Record<DollKind, Vec3> = {
  bear: [0.6, TIER[1], SHELF_Z],
  bunny: [1.4, TIER[1], SHELF_Z],
  robot: [-0.2, TIER[0], SHELF_Z],
  soldier: [0.6, TIER[0], SHELF_Z],
  rag: [0.2, TIER[2], SHELF_Z],
};
const MOVED: Record<DollKind, Vec3> = {
  bear: [0.2, 0, -0.5],
  bunny: [1.0, 0, -0.2],
  robot: [-0.6, 0, 0.0],
  soldier: [1.7, 0, 0.3],
  rag: [-2.5, 0.62, -0.6],
};
const NIGHT: Record<DollKind, Vec3> = {
  bear: [0.7, 0, 1.0],
  bunny: [1.15, 0, 0.75],
  robot: [0.05, 0, 0.75],
  soldier: [0.35, 0, 0.3],
  rag: [1.35, 0, 0.25],
};
const WORK: Record<DollKind, Vec3> = {
  bear: [0.5, 0.2, -1.1],
  bunny: [1.4, 0, -0.1],
  robot: [2.05, 0, -0.95],
  soldier: [-0.15, 0, 0.35],
  rag: [1.0, 0, 0.75],
};
const RING: Record<DollKind, Vec3> = {
  bear: [0.6, 0, -0.35],
  bunny: [1.3, 0, 0.05],
  robot: [-0.1, 0, 0.05],
  soldier: [1.25, 0, 0.7],
  rag: [-0.05, 0, 0.7],
};
const TRAIN_WORK: Vec3 = [-0.55, 0, 0.6];
const HORSE_HOME: Vec3 = [2.7, 0, -2.6];
const HORSE_WORK: Vec3 = [2.55, 0, -1.0];
const MINIS: { at: Vec3; color: string }[] = [
  { at: [-0.4, TIER[2], SHELF_Z], color: "#ffd23f" },
  { at: [1.0, TIER[2], SHELF_Z], color: "#7fc8a9" },
  { at: [1.6, TIER[2], SHELF_Z], color: "#ff9ec8" },
  { at: [-0.2, TIER[1], SHELF_Z], color: "#9b8cf2" },
];

const faceTo = (from: Vec3, to: Vec3) => Math.atan2(to[0] - from[0], to[2] - from[2]);

const mixHex = (a: string, b: string, t: number) => "#" + new Color(a).lerp(new Color(b), Math.min(1, Math.max(0, t))).getHexString();

/* ------------------------------------------------------------------ time of day */
/** 0 = day, 1 = deep night */
const nightAt = (tl: Timeline, f: number) => {
  const b = (a: string, c?: string) => tl.between(f, a, c);
  if (b("hook", "doubt")) return 1;
  if (b("doubt", "plan")) return 0;
  if (b("plan", "fail")) return 0.45;
  if (b("fail", "fail2")) return 1;
  if (b("fail2", "trap")) return 0;
  if (b("trap", "coffee")) return 0.45;
  if (b("coffee", "quiet")) return 0.8;
  if (b("quiet", "dawn")) return 1;
  if (b("mine", "together")) return 0; // flashbacks are daylight (tinted by the overlay)
  if (b("dawn", "together")) return 1 - 0.45 * ramp(f, tl.s("dawn"), tl.s("mine"));
  if (b("together", "play")) return 0.55 - 0.55 * ramp(f, tl.s("together"), tl.e("together"));
  if (b("play", "end")) return 0;
  return ramp(f, tl.s("end") + 20, tl.e("end") - 10); // the end slides back into night: loop to the hook
};
const sunsetAt = (tl: Timeline, f: number) => (tl.between(f, "plan", "fail") || tl.between(f, "trap", "coffee") ? 1 : tl.between(f, "dawn", "play") && !tl.between(f, "mine", "together") ? 0.8 : 0);
const flashback = (tl: Timeline, f: number) => (tl.between(f, "mine", "together") ? "sepia" : tl.between(f, "cry", "cryline") ? "blue" : null);

/* ------------------------------------------------------------------ room */
const KidRoom: React.FC<{ night: number; sunset: number; flour: number; bells: number }> = ({ night, sunset, flour, bells }) => {
  const daySky = mixHex("#a7dcff", "#ffb07a", sunset);
  const sky = mixHex(daySky, "#16204a", night);
  const wall = mixHex("#ffe3ec", "#5a5f8a", night * 0.75);
  return (
    <group>
      <Block size={[9, 0.1, 8]} color={mixHex("#e0b285", "#6a5a6a", night * 0.6)} position={[0, -0.05, 0]} outline={0} />
      <Block size={[3.2, 0.02, 2.6]} color="#9b8cf2" position={[0.6, 0.01, -0.3]} outline={0} />
      {/* back wall + window */}
      <Block size={[9, 4.6, 0.2]} color={wall} position={[0, 2.3, -3.5]} outline={0} />
      <group position={WINDOW}>
        <mesh position={[0, 0, -0.03]}>
          <planeGeometry args={[1.5, 1.3]} />
          <meshBasicMaterial color={sky} toneMapped={false} />
        </mesh>
        {night > 0.6 && (
          <mesh position={[0.35, 0.3, -0.02]}>
            <circleGeometry args={[0.16, 20]} />
            <meshBasicMaterial color="#fff6d0" toneMapped={false} />
          </mesh>
        )}
        <Block size={[1.7, 0.12, 0.1]} color="#ffffff" position={[0, 0.7, 0.03]} outline={0.02} />
        <Block size={[1.7, 0.12, 0.1]} color="#ffffff" position={[0, -0.7, 0.03]} outline={0.02} />
        <Block size={[0.12, 1.5, 0.1]} color="#ffffff" position={[-0.8, 0, 0.03]} outline={0.02} />
        <Block size={[0.12, 1.5, 0.1]} color="#ffffff" position={[0.8, 0, 0.03]} outline={0.02} />
        <Block size={[0.06, 1.3, 0.08]} color="#ffffff" position={[0, 0, 0.03]} outline={0} />
      </group>
      {/* side walls, door on the left */}
      <Block size={[0.2, 4.6, 8]} color={mixHex("#ffd6e2", "#4f5480", night * 0.75)} position={[-4.5, 2.3, 0]} outline={0} />
      <Block size={[0.06, 2.2, 1.1]} color="#a8754f" position={[-4.38, 1.1, 1.5]} outline={0.02} />
      <Block size={[0.2, 4.6, 8]} color={mixHex("#ffd6e2", "#4f5480", night * 0.75)} position={[4.5, 2.3, 0]} outline={0} />
      {/* toy shelf: three tiers */}
      <group position={[SHELF_X, 0, SHELF_Z]}>
        {[0.05, 1.05, 2.05, 3.05].map((y) => (
          <Block key={y} size={[2.9, 0.06, 0.62]} color="#c98b4f" position={[0, y, 0]} outline={0.02} />
        ))}
        {[-1.45, 1.45].map((x) => (
          <Block key={x} size={[0.08, 3.1, 0.62]} color="#a8754f" position={[x, 1.55, 0]} outline={0.02} />
        ))}
      </group>
      {/* C's bed: head at the back wall */}
      <group position={BED}>
        <Block size={[1.6, 0.35, 3.0]} color="#ff9ec8" position={[0, 0.2, 0]} />
        <Block size={[1.5, 0.22, 2.9]} color="#ffffff" position={[0, 0.48, 0]} outline={0.02} />
        <Block size={[1.6, 1.2, 0.14]} color="#ff9ec8" position={[0, 0.6, -1.5]} />
        <Block size={[1.0, 0.18, 0.5]} color="#fff1c9" position={[0, 0.66, -1.12]} outline={0.02} />
      </group>
      {/* nightstand */}
      <group position={NIGHTSTAND}>
        <Block size={[0.8, 0.7, 0.6]} color="#c98b4f" position={[0, 0.35, 0]} />
      </group>
      {/* A's futon on the floor */}
      <Block size={[1.3, 0.1, 2.6]} color="#5a7be0" position={[FUTON[0], 0.05, FUTON[2]]} outline={0.02} />
      <Block size={[0.9, 0.14, 0.4]} color="#cfe7ff" position={[FUTON[0], 0.15, FUTON[2] - 1.05]} outline={0.02} />
      {/* the trap: flour on the floor, bells on a string */}
      {flour > 0 && <Block size={[2.4 * flour, 0.012, 1.8 * flour]} color="#fbf7ef" position={[FLOUR[0], 0.016, FLOUR[2]]} outline={0} />}
      {bells > 0 && (
        <group>
          <StringLine a={[-1.6, 0.42, 1.9]} b={[-1.6 + 4.2 * bells, 0.42, 1.9]} color="#d9433f" />
          {[0, 1, 2, 3, 4].filter((i) => i / 4 <= bells).map((i) => (
            <Block key={i} size={[0.1, 0.1, 0.1]} color="#ffd23f" position={[-1.5 + i * 1.0, 0.34, 1.9]} outline={0.015} />
          ))}
        </group>
      )}
    </group>
  );
};

/** A small unnamed toy on the shelf whose eyes glow ("ten pairs of eyes"). */
const MiniToy: React.FC<{ at: Vec3; color: string; glow: number }> = ({ at, color, glow }) => (
  <group position={at}>
    <Block size={[0.34, 0.3, 0.3]} color={color} position={[0, 0.15, 0]} outline={0.02} />
    {[-0.07, 0.07].map((x) => (
      <mesh key={x} position={[x, 0.2, 0.16]}>
        <planeGeometry args={[0.05, 0.06]} />
        <meshBasicMaterial color={glow > 0.01 ? "#fff6a8" : "#1b1b2b"} toneMapped={false} />
      </mesh>
    ))}
    {glow > 0.01 && (
      <mesh position={[0, 0.2, 0.17]}>
        <planeGeometry args={[0.36, 0.2]} />
        <meshBasicMaterial color="#ffe066" transparent opacity={0.3 * glow} blending={AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
    )}
  </group>
);

/** Light cone from `from` toward `to` (apex at `from`). */
const Beam: React.FC<{ from: Vec3; to: Vec3; radius: number; opacity: number; color?: string }> = ({ from, to, radius, opacity, color = "#fff3c4" }) => {
  if (opacity <= 0.001) return null;
  const d: Vec3 = [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
  const len = Math.hypot(...d);
  const mid: Vec3 = [from[0] + d[0] / 2, from[1] + d[1] / 2, from[2] + d[2] / 2];
  // align the cone's +y (apex) with -d so the apex sits at `from`
  const yaw = Math.atan2(-d[0], -d[2]);
  const pitch = Math.acos(Math.min(1, Math.max(-1, -d[1] / (len || 1))));
  return (
    <group position={mid} rotation={[0, yaw, 0]}>
      <mesh rotation={[pitch, 0, 0]}>
        <coneGeometry args={[radius, len, 28, 1, true]} />
        <meshBasicMaterial color={color} transparent opacity={opacity} blending={AdditiveBlending} depthWrite={false} toneMapped={false} side={2} />
      </mesh>
    </group>
  );
};

/* ------------------------------------------------------------------ motion helpers */
/** shelf -> floor (hop down, front of the shelf) -> walk to `to`; t in 0..1 */
const descend = (from: Vec3, to: Vec3, t: number): { pos: Vec3; walking: boolean } => {
  const floorPt: Vec3 = [from[0], 0, SHELF_Z + 0.7];
  if (t < 0.35) {
    const k = t / 0.35;
    const hops = Math.abs(Math.sin(k * Math.PI * 2)) * 0.25 * (from[1] > 0.5 ? 1 : 0.4);
    return { pos: [lerp(from[0], floorPt[0], k), lerp(from[1], 0, Easing.in(Easing.quad)(k)) + hops, lerp(from[2], floorPt[2], k)], walking: false };
  }
  const k = (t - 0.35) / 0.65;
  return { pos: lerp3(floorPt, to, Easing.inOut(Easing.sin)(k)), walking: k > 0 && k < 1 };
};
/** floor -> shelf (run back, then hop up); t in 0..1 */
const ascend = (from: Vec3, to: Vec3, t: number) => {
  const floorPt: Vec3 = [to[0], 0, SHELF_Z + 0.7];
  if (t < 0.65) return { pos: lerp3(from, floorPt, Easing.inOut(Easing.sin)(t / 0.65)), walking: true };
  const k = (t - 0.65) / 0.35;
  const hop = Math.sin(k * Math.PI) * (to[1] + 0.4);
  return { pos: [lerp(floorPt[0], to[0], k), lerp(0, to[1], k) + hop * (1 - k * 0.6), lerp(floorPt[2], to[2], k)] as Vec3, walking: false };
};
const walkPose = (p: Pose, f: number, on: boolean, speed = 0.7): Pose =>
  on ? { ...p, legL: 0.6 * Math.sin(f * speed), legR: -0.6 * Math.sin(f * speed), armL: 0.5 * Math.sin(f * speed), armR: -0.5 * Math.sin(f * speed), bob: 0.05 * Math.abs(Math.sin(f * speed)) } : p;

/* ------------------------------------------------------------------ shots */
const SH: Vec3 = [SHELF_X, 1.4, SHELF_Z];
const shots = (tl: Timeline) => {
  const w = tl.s("work");
  const wl = tl.e("work") - w;
  return shotsAt(
    tl,
    [
      { at: "hook", noPunch: true, pos: [[0.6, 1.5, 1.6], [0.6, 1.5, -0.4]], target: [SH, SH] },
      { at: "doubt", pos: [[-1.2, 2.4, 5.8], [-1.5, 2.3, 5.2]], target: [[-3.5, 1.7, 1.3], [-3.6, 1.8, 1.3]] },
      { at: "moved", pos: [[0.4, 4.8, 7.0], [0.2, 4.3, 6.2]], target: [[0.0, 0.4, -0.8], [0.0, 0.5, -0.8]] },
      { at: "robot", pos: [[-0.2, 0.65, 1.5], [-0.3, 0.6, 1.2]], target: [[-0.6, 0.45, 0], [-0.6, 0.45, 0]] },
      { at: "bunny", pos: [[1.5, 0.95, 1.3], [1.35, 1.0, 1.05]], target: [[1.0, 0.8, -0.2], [1.0, 0.85, -0.2]] },
      { at: "heard", pos: [[-0.9, 1.9, 4.6], [-1.1, 1.85, 4.0]], target: [[-1.7, 1.55, 0.6], [-1.7, 1.6, 0.6]] },
      { at: "notme", pos: [[-0.3, 2.4, 6.6], [-0.6, 2.3, 6.0]], target: [[-1.1, 1.5, 0.8], [-1.1, 1.5, 0.8]] },
      { at: "week2", pos: [[2.0, 1.1, 2.8], [1.6, 1.0, 2.3]], target: [[0.6, 0.2, -0.2], [0.6, 0.2, -0.2]] },
      { at: "week3", pos: [[3.4, 1.2, 1.2], [3.1, 1.1, 0.8]], target: [[2.0, 0.55, -1.0], [2.0, 0.55, -1.0]] },
      { at: "sniff", pos: [[2.2, 1.4, 0.4], [1.9, 1.5, -0.4]], target: [[0.8, 1.0, -2.8], [0.6, 1.6, -3.0]] },
      { at: "plan", pos: [[1.5, 2.3, 4.6], [1.3, 2.3, 4.0]], target: [[0.8, 2.0, 1.4], [0.8, 2.05, 1.4]] },
      { at: "fail", pos: [[2.8, 4.8, 3.8], [2.5, 4.4, 3.2]], target: [[2.0, 0.3, 1.0], [2.0, 0.3, 0.9]] },
      { at: "fail2", pos: [[3.6, 2.0, 4.2], [3.2, 1.9, 3.6]], target: [[1.8, 0.9, 1.2], [1.0, 0.7, 0.2]] },
      { at: "trap", noPunch: true, pos: [[0.6, 3.6, 7.0], [0.6, 3.2, 6.2]], target: [[0.4, 0.5, 0.6], [0.4, 0.5, 0.6]] },
      { at: "coffee", noPunch: true, pos: [[-0.4, 1.8, 4.2], [-0.2, 1.75, 3.8]], target: [[1.9, 1.1, 1.6], [1.9, 1.15, 1.6]] },
      { at: "quiet", pos: [[-1.0, 3.3, -0.4], [-1.0, 3.4, -1.3]], target: [CLOCK, CLOCK] },
      { at: "midnight", noPunch: true, pos: [[-1.0, 3.2, -1.2], [-1.0, 3.3, -1.9]], target: [CLOCK, CLOCK] },
      { at: "eyes", noPunch: true, pos: [[0.6, 1.3, 1.0], [0.6, 1.4, 0.2]], target: [SH, SH] },
      { at: "walk", pos: [[1.3, 0.4, 2.8], [1.2, 0.35, 2.3]], target: [[0.5, 0.35, -1.6], [0.6, 0.35, -0.4]] },
      { at: "prints", pos: [[0.6, 2.8, 2.4], [0.6, 2.5, 2.1]], target: [[0.5, 0, 0.6], [0.6, 0, 0.75]] },
      { at: "growl", pos: [[-0.2, 1.4, 2.6], [0.1, 1.3, 2.4]], target: [[1.9, 1.0, 1.6], [1.9, 1.0, 1.6]] },
      { at: "freeze", pos: [[0.7, 1.7, 3.1], [0.7, 1.6, 2.8]], target: [[0.7, 0.3, 0.6], [0.7, 0.3, 0.6]] },
      { at: "needle", pos: [[1.5, 0.75, 2.1], [1.4, 0.8, 1.8]], target: [[1.15, 0.6, 0.75], [1.15, 0.65, 0.75]] },
      { at: "repair", pos: [[0.6, 3.3, 5.6], [0.6, 2.9, 4.8]], target: [[0.8, 0.3, -0.3], [0.8, 0.3, -0.3]] },
      { at: w, pos: [[3.2, 0.9, 0.4], [3.0, 0.85, 0.2]], target: [[2.4, 0.4, -1.0], [2.4, 0.4, -1.0]] },
      { at: w + Math.round(wl * 0.33), pos: [[-0.9, 0.9, 2.2], [-0.8, 0.85, 2.0]], target: [[-0.45, 0.25, 0.55], [-0.45, 0.25, 0.55]] },
      { at: w + Math.round(wl * 0.66), pos: [[1.3, 0.8, 2.1], [1.2, 0.75, 1.9]], target: [[1.0, 0.35, 0.75], [1.0, 0.35, 0.75]] },
      { at: "lead", pos: [[0.95, 1.0, 0.7], [0.85, 0.95, 0.4]], target: [[0.5, 0.8, -1.1], [0.5, 0.85, -1.1]] },
      { at: "problem", pos: [[1.9, 1.9, 3.2], [1.5, 1.7, 2.6]], target: [[-0.4, 0.7, -1.4], [-1.2, 0.8, -2.6]] },
      { at: "musicbox", pos: [[-0.9, 1.4, -1.5], [-1.0, 1.3, -1.8]], target: [[-1.4, 0.9, -2.9], [-1.4, 0.9, -2.9]] },
      { at: "cry", pos: [[-1.5, 2.8, 0.4], [-1.6, 2.6, 0.0]], target: [[-2.7, 0.8, -2.2], [-2.7, 0.8, -2.3]] },
      { at: "cryline", pos: [[3.0, 1.8, 3.0], [2.8, 1.7, 2.6]], target: [[-1.8, 0.8, -1.8], [-2.2, 0.8, -1.9]] },
      { at: "dawn", pos: [[1.2, 1.0, 1.6], [1.4, 1.2, 1.1]], target: [[3.2, 2.0, -3.4], [3.2, 2.3, -3.4]] },
      { at: "help", noPunch: true, pos: [[0.9, 2.3, -1.9], [0.8, 2.1, -1.6]], target: [[0.8, 0.6, 0.7], [0.7, 0.7, 0.8]] },
      { at: "bearlook", noPunch: true, pos: [[-0.2, 1.7, 1.2], [-0.1, 1.6, 1.0]], target: [[0.6, 0.4, -0.35], [0.6, 0.45, -0.35]] },
      { at: "mine", pos: [[-0.6, 1.6, 4.2], [-0.7, 1.55, 3.5]], target: [[-0.8, 1.2, 0.8], [-0.8, 1.25, 0.8]] },
      { at: "remember", pos: [[-1.3, 2.7, 1.0], [-1.5, 2.5, 0.5]], target: [[-2.5, 0.8, -1.6], [-2.4, 0.8, -1.4]] },
      { at: "together", noPunch: true, pos: [[1.2, 2.1, -2.3], [1.0, 2.0, -2.1]], target: [[0.6, 0.5, 0.5], [0.6, 0.55, 0.5]] },
      { at: "play", noPunch: true, pos: [[-1.4, 1.2, -1.4], [2.4, 1.9, -1.3]], target: [[0.6, 0.7, 0.5], [0.6, 1.1, 0.5]] },
      { at: "back", noPunch: true, pos: [[2.8, 3.2, 3.6], [2.6, 3.0, 3.2]], target: [[0.6, 0.7, -2.2], [0.6, 0.8, -2.4]] },
      { at: "wake", pos: [[-1.4, 2.0, 1.4], [-1.6, 1.9, 1.0]], target: [[-2.7, 1.3, -2.2], [-2.7, 1.35, -2.2]] },
      { at: "shh", pos: [[0.6, 1.85, -1.2], [0.6, 1.85, -1.6]], target: [[0.6, 1.65, SHELF_Z], [0.6, 1.65, SHELF_Z]] },
      { at: "end", noPunch: true, pos: [[0.6, 1.6, -1.0], [0.6, 1.5, 1.6]], target: [SH, SH] },
    ],
    { punch: 80 },
  );
};

/* ------------------------------------------------------------------ scene */
const Scene: React.FC<{ tl: Timeline }> = ({ tl }) => {
  const f = useCurrentFrame();
  const b = (a: string, c?: string) => tl.between(f, a, c);
  const night = nightAt(tl, f);
  const sunset = sunsetAt(tl, f);
  const fb = flashback(tl, f);

  /* ---------- dolls ---------- */
  const eyesOn = (i: number) => {
    // hook: eyes click on one by one; "eyes" line: all of them, quickly
    if (b("hook", "doubt")) return ramp(f, tl.s("hook") + 14 + i * 9, tl.s("hook") + 18 + i * 9);
    if (b("eyes", "freeze")) return ramp(f, tl.s("eyes") + 4 + i * 3, tl.s("eyes") + 8 + i * 3);
    if (b("freeze", "needle")) return 1;
    if (b("needle", "dawn") && !b("cry", "cryline")) return 0.35;
    return 0;
  };
  const dollState = (k: DollKind, i: number) => {
    let pos: Vec3 = SHELF[k];
    let pose: Pose = { ...idle(f, 0, i * 1.3), bob: 0 };
    let yaw = 0;
    let holdR: React.ReactNode = null;
    let visible = !fb;
    if (b("doubt", "notme")) pos = MOVED[k];
    if (k === "rag" && b("doubt", "notme")) pose = { ...pose, headTilt: 0.4 };
    if (b("walk", "freeze")) {
      const st = descend(SHELF[k], NIGHT[k], ramp(f, tl.s("walk") + i * 8, tl.s("prints") + 40 + i * 6, Easing.linear));
      pos = st.pos;
      yaw = st.walking ? faceTo(pos, NIGHT[k]) * 0.4 : 0;
      pose = walkPose(pose, f + i * 3, st.walking);
    }
    if (b("freeze", "repair")) {
      pos = NIGHT[k];
      yaw = 0.5;
      // frozen mid-step, trembling slightly in the light
      pose = { ...pose, legL: 0.5, legR: -0.5, armL: -0.4, armR: 0.4, bob: 0.008 * Math.sin(f * 2.1 + i), headTilt: 0.05 * Math.sin(f * 1.7 + i) };
      if (k === "bunny" && f >= tl.s("needle") + 8) {
        pose = { ...pose, armR: -2.8 + 0.1 * Math.sin(f * 0.4), legL: 0, legR: 0 };
        holdR = <Needle />;
      }
    }
    if (b("repair", "help")) {
      pos = WORK[k];
      const work = Math.sin(f * 0.5 + i);
      if (k === "robot") { yaw = faceTo(WORK.robot, HORSE_WORK); pose = { ...pose, armR: -1.4 + 0.2 * work, armL: -1.2 }; }
      if (k === "soldier") { yaw = faceTo(WORK.soldier, TRAIN_WORK); pose = { ...pose, armR: -1.3 + 0.25 * work }; holdR = <Screwdriver />; }
      if (k === "rag") { pose = { ...pose, armR: -1.1 + 0.4 * Math.max(0, work), armL: -0.9, headPitch: 0.3 }; holdR = <Needle />; }
      if (k === "bunny") { yaw = -0.6; pose = { ...pose, armR: -1.0, armL: -1.0, bob: 0.03 * Math.abs(work) }; }
      if (k === "bear") {
        yaw = 0.2;
        pose = { ...pose, armL: -1.2, armR: b("lead", "problem") ? -1.7 + 0.15 * Math.sin(f * 0.3) : -0.4 };
        if (b("repair", "problem")) holdR = <Blueprint />;
      }
      if (b("problem", "help") && !b("cry", "cryline")) {
        yaw = faceTo(pos, NIGHTSTAND);
        pose = { ...pose, armR: 0, armL: 0, headPitch: -0.15 };
      }
      if (b("dawn", "help")) pose = { ...pose, headPitch: -0.35, bob: 0.02 * Math.sin(f * 0.9 + i) };
    }
    if (b("help", "back")) {
      pos = RING[k];
      yaw = faceTo(pos, MBOX_FLOOR);
      if (k === "bear" && b("bearlook", "mine")) {
        yaw = faceTo(pos, [0.6, 0, 1.3]);
        pose = { ...pose, armR: f > tl.s("bearlook") + 40 ? -1.4 : 0, headPitch: -0.2 };
        if (f > tl.s("bearlook") + 40) holdR = <Screwdriver />;
      }
      if (b("together", "play")) pose = { ...pose, armR: -1.3 + 0.3 * Math.sin(f * 0.35 + i), armL: -1.3 + 0.3 * Math.sin(f * 0.35 + i) };
      if (b("play", "back")) {
        const hop = Math.abs(Math.sin(f * 0.3 + i));
        pos = [pos[0], 0.12 * hop, pos[2]];
        pose = { ...pose, armR: -2.8, armL: -2.8, armOutL: 0.3, armOutR: 0.3, eyes: "closed" };
      }
    }
    if (b("back", "wake")) {
      const st = ascend(RING[k], SHELF[k], ramp(f, tl.s("back") + i * 5, tl.e("back") - 12 + i * 2, Easing.linear));
      pos = st.pos;
      pose = walkPose(pose, f + i * 3, st.walking, 1.0);
      yaw = st.walking ? faceTo(RING[k], [SHELF[k][0], 0, SHELF_Z + 0.7]) : 0;
    }
    if (f >= tl.s("shh") && k === "bear") {
      const s0 = tl.s("shh") + 18;
      const turn = ramp(f, s0, s0 + 10);
      pose = { ...pose, headTilt: 0.2 * turn, armR: -2.5 * ramp(f, s0 + 14, s0 + 26), armOutR: -0.5 * ramp(f, s0 + 14, s0 + 26), eyes: f > s0 + 40 && f < s0 + 48 ? "closed" : "open" };
    }
    if (k === "bear" && b("sniff", "plan")) {
      // the bear's head turns, just a little, while the dog sniffs
      pose = { ...pose, headTilt: 0, headPitch: 0.1 };
      yaw = 0.35 * ramp(f, tl.s("sniff") + 40, tl.s("sniff") + 52) * (1 - ramp(f, tl.e("sniff") - 12, tl.e("sniff") - 4));
    }
    let glow = eyesOn(i);
    if (k === "bear" && b("end")) glow = f > tl.e("end") - 40 && f < tl.e("end") - 30 ? 0 : ramp(f, tl.e("end") - 60, tl.e("end") - 52); // the last blink
    return { pos, pose: { ...pose, yaw }, holdR, visible, glow };
  };

  /* ---------- A ---------- */
  const aTalk = tl.mouth("A", f);
  let aPos: Vec3 = [-0.6, 0, 1.0];
  let aRot: Vec3 = [0, 0, 0];
  let aPose: Pose = idle(f, 0);
  let aHold: React.ReactNode = null;
  let aVisible = true;
  const sitY = 0.2 - A.size.leg[1];
  const sitPose = (p: Pose): Pose => ({ ...p, legL: 1.45, legR: 1.45, bob: 0 });
  if (b("hook", "doubt") || b("moved", "heard") || b("week2", "plan") || b("quiet", "growl") || b("cry", "cryline") || b("mine", "together") || b("wake", "end") || b("needle", "lead")) aVisible = false;
  if (b("doubt", "moved")) {
    aPos = [-3.6, 0, 1.3];
    aPose = { ...aPose, yaw: 1.2, armR: f < tl.s("doubt") + 40 ? -2.8 : 0, mouth: f < tl.s("doubt") + 40 ? 0.8 : 0 }; // yawn
  }
  if (b("heard", "week2")) {
    aPos = [-0.55, 0, 0.0];
    aPose = { ...aPose, yaw: -0.9 };
    if (b("notme")) aPose = { ...aPose, armR: -2.2 + 0.15 * Math.sin(f * 0.5) };
  }
  if (b("plan", "fail")) {
    aPos = [0.8, 0, 1.4];
    aPose = { ...aPose, armR: -1.9, armOutR: 0.2, headPitch: -0.05 };
  }
  if (b("fail", "fail2")) {
    aPos = [FUTON[0], 0.38, FUTON[2] + 1.1];
    aRot = [-Math.PI / 2, 0, 0];
    aPose = { ...idle(f, 0), eyes: "closed", mouth: 0.15 + 0.1 * Math.sin(f * 0.1) };
  }
  if (b("fail2", "trap")) {
    // sits up, puzzled
    aPos = [FUTON[0], sitY, FUTON[2] - 0.6];
    aPose = { ...sitPose(aPose), yaw: -0.3, headTilt: 0.25 * Math.sin(f * 0.15), armR: -0.6 };
  }
  if (b("trap", "coffee")) {
    aPos = [0.6 + 0.8 * Math.sin((f - tl.s("trap")) * 0.03), 0, 1.6];
    aPose = { ...aPose, yaw: Math.PI * 0.85, armR: -1.2 + 0.4 * Math.sin(f * 0.6), headPitch: 0.35 };
  }
  if (b("coffee", "quiet") || b("growl", "needle") || b("repair", "help") || b("cryline", "dawn")) {
    aPos = [FUTON[0], sitY, FUTON[2] + 0.6];
    aPose = { ...sitPose(aPose), yaw: -1.25 };
    if (b("coffee", "quiet")) {
      aHold = <Glass level={1 - ramp(f, tl.s("coffee"), tl.e("coffee"))} />;
      aPose = { ...aPose, armR: -1.6 + 0.4 * ramp(f, tl.s("coffee") + 10, tl.s("coffee") + 30) };
    }
    if (b("growl", "needle")) {
      aHold = <Flashlight on={0} />;
      aPose = { ...aPose, armR: f > tl.e("growl") - 20 ? -1.45 : -0.8, headPitch: 0.1 };
    }
    if (b("repair", "help")) aPose = { ...aPose, yaw: -0.9 + 0.3 * Math.sin(f * 0.02) };
    if (b("cryline", "dawn")) aPose = { ...aPose, yaw: -2.2 };
  }
  if (b("dawn", "help")) {
    aPos = [FUTON[0], sitY, FUTON[2] + 0.6];
    aPose = { ...sitPose(aPose), yaw: -0.6, headPitch: -0.2 };
  }
  if (b("help", "mine") || b("together", "wake")) {
    const t = b("help", "bearlook") ? ramp(f, tl.s("help") + 6, tl.e("help") - 6) : 1;
    aPos = lerp3([FUTON[0], sitY, FUTON[2] + 0.6], [0.6, sitY, 1.3], t);
    aPose = { ...sitPose(aPose), yaw: Math.PI, armR: b("together", "play") ? -1.0 + 0.3 * Math.sin(f * 0.35) : -0.3 };
    if (b("play", "wake")) aPose = { ...aPose, headPitch: -0.3 - 0.1 * Math.sin(f * 0.1), eyes: b("back", "wake") ? "open" : "closed" };
  }
  aPose = { ...aPose, mouth: Math.max(aPose.mouth, aTalk * (aRot[0] === 0 ? 1 : 0.3)) };

  /* ---------- kid A (flashbacks) ---------- */
  const kidVisible = b("mine", "together");
  const kidInBed = b("remember", "together");

  /* ---------- C ---------- */
  const cTalk = tl.mouth("C", f);
  let cPos: Vec3 = [BED[0], 0.84, BED[2] + 1.3];
  let cRot: Vec3 = [-Math.PI / 2, 0, 0];
  let cPose: Pose = { ...idle(f, cTalk), eyes: "closed" };
  let cVisible = !(b("doubt", "heard") || b("week2", "plan") || b("fail2", "trap") || b("mine", "together"));
  let cTears = false;
  if (b("heard", "week2")) {
    cPos = [-1.7, 0, 0.6];
    cRot = [0, 0, 0];
    cPose = { ...idle(f, cTalk, 2), yaw: 0.35, eyes: "open", headPitch: b("notme") ? 0.25 : -0.05, armR: b("heard") ? -0.6 + 0.3 * Math.sin(f * 0.3) : 0 };
  }
  if (b("plan", "fail")) cVisible = false;
  if (b("cry", "cryline")) {
    cPose = { ...cPose, eyes: "open", mouth: Math.max(cTalk, 0.2) };
    cTears = true;
  }
  if (b("wake", "end") || (b("end") && f < tl.s("end") + 30)) {
    const up = ramp(f, tl.s("wake"), tl.s("wake") + 16);
    cPos = [BED[0], lerp(0.84, 0.62 - C.size.leg[1] + 0.12, up), lerp(BED[2] + 1.3, BED[2] - 0.6, up)];
    cRot = [lerp(-Math.PI / 2, 0, up), 0, 0];
    cPose = { ...idle(f, cTalk, 2), legL: 1.45 * up, legR: 1.45 * up, eyes: f > tl.s("wake") + 20 ? "closed" : "open", armR: -2.6 * ramp(f, tl.s("wake") + 20, tl.s("wake") + 30), armL: -2.6 * ramp(f, tl.s("wake") + 20, tl.s("wake") + 30) };
  }

  /* ---------- D ---------- */
  let dPos: Vec3 = [FUTON[0] + 1.0, 0, FUTON[2] + 0.2];
  let dPose: PetPose = { yaw: -1.2, bob: 0.01 * Math.sin(f * 0.12), tailWag: 0.4 * Math.sin(f * 0.3), headTilt: 0 };
  let dVisible = !(b("hook", "sniff") || b("plan", "fail") || b("quiet", "growl") || b("mine", "together") || b("cry", "cryline"));
  if (b("sniff", "plan")) {
    dPos = [0.9, 0, -2.25];
    dPose = { ...dPose, yaw: Math.PI, headPitch: 0.15 + 0.12 * Math.sin(f * 0.8), tailWag: 0.6 * Math.sin(f * 0.5) };
  }
  if (b("fail", "fail2") || b("wake")) dPose = { ...dPose, yaw: -1.6, headPitch: 0.5, eyes: "closed", tailWag: 0, sit: 0 };
  if (b("growl", "needle")) dPose = { ...dPose, yaw: -1.6, headPitch: 0.3, mouth: 0.35 + 0.2 * Math.abs(Math.sin(f * 0.9)), tailWag: 0, bob: -0.04 };
  if (b("needle", "back")) dPose = { ...dPose, yaw: -1.5, sit: 1, tailWag: 0.7 * Math.sin(f * 0.45), headTilt: 0.2 * Math.sin(f * 0.05) };
  if (b("play", "back")) dPose = { ...dPose, bob: 0.1 * Math.abs(Math.sin(f * 0.3)), tailWag: Math.sin(f * 1.1) };

  /* ---------- toys ---------- */
  const trainPos: Vec3 = b("week2", "week3")
    ? [0.6 + 0.85 * Math.sin((f - tl.s("week2")) * 0.06), 0, -0.2 + 0.85 * Math.cos((f - tl.s("week2")) * 0.06)]
    : b("repair", "help") ? TRAIN_WORK : b("doubt", "notme") ? [0.4, 0, 0.6] : [1.5, TIER[0], SHELF_Z];
  const trainYaw = b("week2", "week3") ? (f - tl.s("week2")) * 0.06 + Math.PI / 2 : b("repair", "help") ? 0.6 : Math.PI / 2;
  const workT = ramp(f, tl.s("work"), tl.e("work"));
  const horsePos: Vec3 = b("repair", "help") ? HORSE_WORK : b("doubt", "notme") || b("week3", "sniff") ? [2.0, 0, -1.0] : HORSE_HOME;
  const mboxPos: Vec3 = b("help", "back") || b("back", "wake") ? MBOX_FLOOR : [NIGHTSTAND[0], 0.7, NIGHTSTAND[2]];
  const mboxOpen = b("play", "end") ? ramp(f, tl.s("play"), tl.s("play") + 14, Easing.out(Easing.back(1.6))) : 0;
  const mboxDull = b("problem", "play") ? 1 : 0;

  /* ---------- light ---------- */
  const hemiI = lerp(1.55, 0.75, night);
  const sunC = sunset > 0 ? "#ffb36b" : "#fff3dc";
  const workLamp = b("repair", "help") && !b("cry", "cryline") ? 1 : 0;
  const torch = b("growl", "needle") ? ramp(f, tl.e("growl") - 12, tl.e("growl") - 6) : 0;
  const sunbeam = b("together", "back") ? ramp(f, tl.s("together") + 20, tl.e("together")) : b("back", "wake") ? 1 : 0;
  const beamTarget: Vec3 = b("back", "wake") ? lerp3(MBOX_FLOOR, [SHELF_X, 0.4, SHELF_Z + 0.4], ramp(f, tl.s("back"), tl.e("back"))) : MBOX_FLOOR;
  const shelfToys = !fb;

  return (
    <group>
      <color attach="background" args={[mixHex("#ffe3ec", "#0d1230", night)]} />
      <hemisphereLight args={[mixHex("#ffffff", "#8f9fe6", night), mixHex("#d9b48a", "#262a48", night), hemiI]} />
      <directionalLight position={[WINDOW[0] + 1, 6, 4]} intensity={lerp(1.9, 0.45, night)} color={night > 0.7 ? "#9fb0ff" : sunC} />
      {workLamp > 0 && <pointLight position={[0.7, 1.1, -0.1]} intensity={3.2} distance={5} color="#ffc56b" />}
      {torch > 0 && <pointLight position={[1.0, 0.9, 1.3]} intensity={5 * torch} distance={4} color="#fff3c4" />}
      {sunbeam > 0 && <pointLight position={[beamTarget[0], 0.8, beamTarget[2]]} intensity={3 * sunbeam} distance={3} color="#ffd27a" />}

      <KidRoom night={night} sunset={sunset} flour={b("trap", "end") && !fb ? ramp(f, tl.s("trap") + 30, tl.s("trap") + 70) : 0} bells={b("trap", "end") && !fb ? ramp(f, tl.s("trap"), tl.s("trap") + 50) : 0} />
      <WallClock position={CLOCK} minutes={b("quiet", "midnight") ? 59 : b("midnight", "eyes") ? lerp(59, 60, ramp(f, tl.s("midnight") + 30, tl.s("midnight") + 34)) : 25} swing={0.25 * Math.sin(f * 0.18)} />

      {/* footprints in the flour */}
      {b("prints", "repair") &&
        DOLLS.map((k, i) =>
          Array.from({ length: 7 }, (_, j) => {
            const t = j / 7;
            const start: Vec3 = [SHELF[k][0], 0, SHELF_Z + 0.7];
            const p = lerp3(start, NIGHT[k], t);
            const inFlour = Math.abs(p[0] - FLOUR[0]) < 1.2 && Math.abs(p[2] - FLOUR[2]) < 0.9;
            const shown = f > tl.s("prints") + 6 + j * 9 + i * 3;
            return inFlour && shown ? <Block key={`${k}${j}`} size={[0.08, 0.004, 0.11]} color="#b8a48e" position={[p[0] + (j % 2 ? 0.05 : -0.05), 0.024, p[2]]} outline={0} /> : null;
          }),
        )}

      {/* toys */}
      {shelfToys && MINIS.map((m, i) => <MiniToy key={i} at={m.at} color={m.color} glow={eyesOn(5 + i)} />)}
      {shelfToys && <Train position={trainPos} yaw={trainYaw} wheelSpin={b("week2", "week3") ? f * 0.4 : 0} glow={eyesOn(9)} missingWheel={b("repair", "help") && workT < 0.55} />}
      {shelfToys && <RockingHorse position={horsePos} yaw={b("repair", "help") ? -0.9 : -0.5} rock={b("week3", "sniff") ? Math.sin(f * 0.15) : 0} broken={b("repair", "help") && workT < 0.3} glow={eyesOn(10)} />}
      {(shelfToys || b("remember", "together")) && <MusicBox position={mboxPos} open={mboxOpen} spin={f * 0.12} crank={b("together", "end") ? f * 0.25 : 0} dull={mboxDull} scale={b("help", "wake") ? 1.15 : 0.8} />}
      {/* the book the foreman bear stands on, and the cloth the rag doll mends */}
      {b("repair", "help") && <Block size={[0.6, 0.2, 0.5]} color="#5a7be0" position={[0.5, 0.1, -1.1]} outline={0.02} />}
      {b("repair", "help") && <Block size={[0.5, 0.03, 0.4]} color="#ffd23f" position={[1.0, 0.03, 1.0]} outline={0.015} />}

      {DOLLS.map((k, i) => {
        const st = dollState(k, i);
        if (!st.visible) return null;
        return <Doll key={k} kind={k} pose={st.pose} position={st.pos} glow={st.glow} holdR={st.holdR} stitch={k === "bunny" && !b("hook", "doubt")} />;
      })}

      {/* VFX */}
      {b("work") && f < tl.e("work") && (
        <>
          {Array.from({ length: 6 }, (_, j) => (
            <Sparkles key={j} frame={f} start={tl.s("work") + j * 7} at={[2.35, 0.35, -1.0]} count={14} seed={40 + j} speed={1.4} life={18} size={0.035} colors={["#ffd27a", "#fff6a8", "#ff9a3c"]} />
          ))}
          <Sparkles frame={f} start={tl.s("work") + Math.round((tl.e("work") - tl.s("work")) * 0.5)} at={[-0.4, 0.2, 0.6]} count={16} seed={50} speed={1.2} size={0.04} />
        </>
      )}
      <Sparkles frame={f} start={tl.s("robot") + 10} at={[-0.6, 0.6, 0.05]} count={14} seed={31} speed={1.0} size={0.035} />
      <Sparkles frame={f} start={tl.s("bunny") + 10} at={[1.1, 1.0, -0.15]} count={12} seed={32} speed={0.9} size={0.03} />
      <Sparkles frame={f} start={tl.s("week3") + 10} at={[2.0, 0.9, -0.9]} count={14} seed={33} speed={1.1} size={0.04} />
      <Sparkles frame={f} start={tl.s("fail2") + 20} at={[1.5, 0.6, -2.8]} count={18} seed={34} speed={1.3} size={0.04} />
      {b("help", "wake") && <Glow at={[MBOX_FLOOR[0], 0.5, MBOX_FLOOR[2]]} radius={0.5} strength={b("play", "wake") ? 0.8 : b("together", "play") ? 0.4 * sunbeam : 0} />}
      <Sparkles frame={f} start={tl.s("play")} at={[MBOX_FLOOR[0], 0.7, MBOX_FLOOR[2]]} count={40} seed={60} speed={2.2} life={44} size={0.05} />
      <MusicNotes frame={f} start={b("play", "wake") ? tl.s("play") + 6 : 1e9} center={MBOX_FLOOR} count={26} spread={3.4} />
      {b("play", "wake") && <Motes frame={f} center={[0.6, 0.2, 0]} spread={[6, 3.5, 4]} count={50} color="#ffe9a8" />}
      {night > 0.6 && !fb && <Motes frame={f} center={[0.6, 0.3, -1]} spread={[7, 3.5, 5]} count={24} color="#c9d4ff" opacity={0.35} seed={4} />}
      <Beam from={[WINDOW[0], WINDOW[1], WINDOW[2] + 0.1]} to={beamTarget} radius={0.9} opacity={0.12 * sunbeam} color="#ffd98a" />
      <Beam from={[FUTON[0] - 0.45, 0.85, FUTON[2] + 0.55]} to={[0.6, 0.15, 0.6]} radius={0.85} opacity={0.14 * torch} />

      {/* people */}
      {aVisible && <Character cfg={A} pose={aPose} position={aPos} rotation={aRot} holdR={aHold} />}
      {kidVisible && (
        <group position={kidInBed ? [BED[0], 0.72, BED[2] + 1.1] : [-0.8, 0, 0.8]} rotation={kidInBed ? [-Math.PI / 2, 0, 0] : [0, 0, 0]} scale={0.75}>
          <Character cfg={A} pose={kidInBed ? { ...idle(f, 0), eyes: "closed" } : { ...idle(f, 0), armL: -1.25, armR: -1.25, armOutL: -0.25, armOutR: -0.25, eyes: "closed", headPitch: 0.15 }} />
        </group>
      )}
      {kidVisible && !kidInBed && <Doll kind="bear" pose={{ ...idle(f, 0), armL: -1.0, armR: -1.0 }} position={[-0.8, 0.7, 1.2]} scale={0.3} />}
      {kidInBed && (
        <>
          <Doll kind="bear" pose={{ ...idle(f, 0), yaw: 0.6 }} position={[BED[0] + 0.5, 0.6, BED[2] - 0.6]} scale={0.28} glow={0.8 + 0.2 * Math.sin(f * 0.2)} />
          <group position={[-1.6, 0, -0.6]}>
            <ToyRobot />
          </group>
          <Sparkles frame={f} start={tl.s("remember") + 30} at={[-1.6, 0.4, -0.45]} count={18} seed={70} speed={1.2} size={0.04} />
        </>
      )}
      {cVisible && (
        <Character cfg={C} pose={cPose} position={cPos} rotation={cRot} onHead={cTears ? <Tears frame={f} z={C.size.head[2] / 2 + 0.006} /> : null} />
      )}
      {cVisible && cRot[0] !== 0 && <Block size={[1.5, 0.14, 1.9]} color="#ffc7dc" position={[BED[0], 0.66, BED[2] + 0.45]} outline={0.02} />}
      {kidInBed && <Block size={[1.5, 0.14, 1.9]} color="#a8d8ff" position={[BED[0], 0.66, BED[2] + 0.45]} outline={0.02} />}
      {dVisible && <Pet cfg={D} pose={dPose} position={dPos} />}
    </group>
  );
};

/* ------------------------------------------------------------------ overlay */
const Overlay: React.FC<{ tl: Timeline }> = ({ tl }) => {
  const f = useCurrentFrame();
  const night = nightAt(tl, f);
  const fb = flashback(tl, f);
  const flash = (at: number, len = 12, k = 0.6) => (f >= at && f < at + len ? k * (1 - (f - at) / len) : 0);
  const white = Math.max(flash(tl.s("play"), 14, 0.7), flash(tl.s("midnight") + 30, 8, 0.25));
  const vignette = 0.35 + 0.4 * night;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(5,8,30,${vignette}) 100%)` }} />
      {fb === "sepia" && <AbsoluteFill style={{ backgroundColor: "#c9904f", opacity: 0.28, mixBlendMode: "multiply" }} />}
      {fb === "sepia" && <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(255,230,190,0) 40%, rgba(120,80,40,0.55) 100%)" }} />}
      {fb === "blue" && <AbsoluteFill style={{ backgroundColor: "#3050a0", opacity: 0.25, mixBlendMode: "multiply" }} />}
      {white > 0 && <AbsoluteFill style={{ backgroundColor: "#fffbe6", opacity: white }} />}
      {/* black dip between hook and the first morning */}
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: interpolate(f, [tl.e("hook") - 6, tl.s("doubt") - 2, tl.s("doubt") + 6], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />
    </AbsoluteFill>
  );
};

const shake = (tl: Timeline, f: number) => {
  const hit = (at: number, len = 10) => (f >= at && f < at + len ? 1 - (f - at) / len : 0);
  return Math.max(0.5 * hit(tl.s("midnight") + 30, 16), 0.35 * hit(tl.s("play"), 12));
};

export const story003: StoryDef = { shots, Scene, Overlay, shake, background: "#0d1230" };
