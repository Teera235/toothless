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

export type ShotSpec = { at: string | number; pos: [Vec3, Vec3]; target: [Vec3, Vec3]; lead?: number };

/** Shot list keyed by line ids: each shot starts a few frames before its line and runs to the next. */
export const shotsAt = (tl: Timeline, specs: ShotSpec[]): Shot[] => {
  const starts = specs.map((s, i) => (i === 0 ? 0 : Math.max(0, (typeof s.at === "number" ? s.at : tl.s(s.at)) - (s.lead ?? 4))));
  return specs.map((s, i) => ({ from: starts[i], to: i + 1 < specs.length ? starts[i + 1] : tl.end, pos: s.pos, target: s.target }));
};
