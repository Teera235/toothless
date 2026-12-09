import { Easing, interpolate } from "remotion";
import type { EpisodeData, Line, Shot, Vec3 } from "../types";

/** Line-id based timing: scenes say "during line kite" instead of hard-coding frames. */
export class Timeline {
  constructor(public ep: EpisodeData) {}
  line(id: string): Line {
    const l = this.ep.lines.find((x) => x.id === id);
    if (!l) throw new Error(`episode ${this.ep.id} has no line "${id}"`);
    return l;
  }
  s(id: string) {
    return this.line(id).startFrame;
  }
  e(id: string) {
    return this.line(id).endFrame;
  }
  get end() {
    return this.ep.durationInFrames;
  }
  mouth(speaker: string, frame: number) {
    return this.ep.mouth[speaker]?.[frame] ?? 0;
  }
  /** true from the start of line a up to (not including) the start of line b (or the end) */
  between(frame: number, a: string, b?: string) {
    return frame >= this.s(a) && frame < (b ? this.s(b) : this.end);
  }
}

/** 0..1 eased ramp over [a, b], clamped. */
export const ramp = (f: number, a: number, b: number, easing = Easing.inOut(Easing.cubic)) =>
  interpolate(f, [a, Math.max(b, a + 1)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing });

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const lerp3 = (a: Vec3, b: Vec3, t: number): Vec3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

/** Position along a straight walk plus a leg-swing value for the rig. */
export const walk = (f: number, a: number, b: number, from: Vec3, to: Vec3) => {
  const t = ramp(f, a, b, Easing.inOut(Easing.sin));
  const moving = f > a && f < b;
  return { pos: lerp3(from, to, t), swing: moving ? 0.55 * Math.sin((f - a) * 0.45) : 0, bob: moving ? 0.04 * Math.abs(Math.sin((f - a) * 0.45)) : 0 };
};

/** `close`: an intentional insert shot (eyes, a clock face) that may sit nearer than `minDist`. */
export type ShotSpec = { at: string | number; pos: [Vec3, Vec3]; target: [Vec3, Vec3]; lead?: number; noPunch?: boolean; close?: boolean };

/** Move the camera back along its view line until it is at least `min` units from the target. */
const backOff = (p: Vec3, q: Vec3, min: number): Vec3 => {
  const d = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  if (d >= min || d < 1e-6) return p;
  const k = min / d;
  return [q[0] + (p[0] - q[0]) * k, q[1] + (p[1] - q[1]) * k, q[2] + (p[2] - q[2]) * k];
};

/**
 * Shot list keyed by line ids: each shot starts a few frames before its line and runs to the next.
 * `punch` (frames): a shot longer than this gets a hard cut halfway to a tighter framing (camera
 * pushed up to 35% toward its target, never nearer than 4.2 units), so the edit never sits still for more than ~2.5 s.
 */
export const shotsAt = (tl: Timeline, specs: ShotSpec[], opts: { punch?: number; minDist?: number; punchAmount?: number } = {}): Shot[] => {
  if (opts.minDist) {
    const m = opts.minDist;
    specs = specs.map((s) => (s.close ? s : { ...s, pos: [backOff(s.pos[0], s.target[0], m), backOff(s.pos[1], s.target[1], m)] as [Vec3, Vec3] }));
  }
  const starts = specs.map((s, i) => (i === 0 ? 0 : Math.max(0, (typeof s.at === "number" ? s.at : tl.s(s.at)) - (s.lead ?? 4))));
  const base: Shot[] = specs.map((s, i) => ({ from: starts[i], to: i + 1 < specs.length ? starts[i + 1] : tl.end, pos: s.pos, target: s.target }));
  if (!opts.punch) return base;
  const out: Shot[] = [];
  for (const [i, sh] of base.entries()) {
    const len = sh.to - sh.from;
    if (len <= opts.punch || specs[i].noPunch) {
      out.push(sh);
      continue;
    }
    const mid = Math.round(sh.from + len / 2);
    const tAt = (f: number) => (f - sh.from) / len;
    const midPos = lerp3(sh.pos[0], sh.pos[1], tAt(mid));
    const midTgt = lerp3(sh.target[0], sh.target[1], tAt(mid));
    // push 35% closer, but never nearer than 4.2 units (closer than that clips heads at fov 38)
    const amount = opts.punchAmount ?? 0.35;
    const nearest = Math.max(4.2, opts.minDist ?? 0);
    const push = (p: Vec3, q: Vec3): Vec3 => {
      const d = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
      return lerp3(p, q, Math.max(0, Math.min(amount, 1 - nearest / d)));
    };
    out.push({ from: sh.from, to: mid, pos: [sh.pos[0], midPos], target: [sh.target[0], midTgt] });
    out.push({ from: mid, to: sh.to, pos: [push(midPos, midTgt), push(sh.pos[1], sh.target[1])], target: [midTgt, sh.target[1]] });
  }
  return out;
};
