/**
 * story-001 "ต้นไม้บนหัว": everyone's head-plant grows with happiness. A's never grows,
 * until A gets a crying kid's kite back. Twist: the kid passes a flower on to a stranger.
 */
import { Easing, useCurrentFrame } from "remotion";
import candA from "../../characters/cand-a.json";
import candB from "../../characters/cand-b.json";
import candC from "../../characters/cand-c.json";
import { lerp, ramp, shotsAt, walk, type Timeline } from "../lib/timeline";
import { Character, Flower, type PlantState, type Pose } from "../scene/Character";
import { IceCream, Kite, Tears, ToyRobot } from "../scene/Props";
import { Ground, PLAYGROUND_X as PX, Playground, Town } from "../scene/Sets";
import type { HumanoidConfig, Vec3 } from "../types";
import { idle, variant, type StoryDef } from "./common";

const A = candA as unknown as HumanoidConfig;
const C = candC as unknown as HumanoidConfig;
const B = candB as unknown as HumanoidConfig;
const BAKER = variant(B, "baker", { shirt: "#ffffff", pants: "#c98b4f", skin: "#e0a77f" }, [{ type: "cap", color: "#ffffff" }]);
const POSTMAN = variant(A, "postman", { shirt: "#4f7fd9", pants: "#2f3e66", skin: "#d39b74" }, [{ type: "cap", color: "#2f3e66" }]);
// the stranger in the twist: the reserve character B, with a sad little sprout
const STRANGER = B;

const A_TOWN: Vec3 = [0, 0, 0.5];
const BAKER_AT: Vec3 = [-3.4, 0, -1.3];
const POST_AT: Vec3 = [3.4, 0, -0.6];
const C_AT: Vec3 = [PX + 0.9, 0, 0.2];
const B_AT: Vec3 = [PX + 3.5, 0, 0.5];
const TRUNK: Vec3 = [PX - 1.3, 0, -0.95];
const KITE_IN_TREE: Vec3 = [PX - 0.9, 3.95, -0.05];

const shots = (tl: Timeline) =>
  shotsAt(tl, [
    { at: "hook", pos: [[0, 4.2, 21], [0, 2.7, 7.2]], target: [[0, 2.4, -0.8], [0, 2.3, 0.5]] },
    { at: "baker", pos: [[-2.3, 3.2, 4.4], [-2.8, 3.0, 5.2]], target: [[-3.4, 3.0, -1.3], [-3.4, 2.6, -1.3]] },
    { at: "postman", pos: [[4.6, 2.5, 4.4], [4.0, 2.4, 5.2]], target: [[3.4, 2.4, -0.6], [3.4, 2.1, -0.6]] },
    { at: "mine", pos: [[0.7, 3.0, 4.4], [0.3, 2.8, 3.4]], target: [[0, 2.4, 0.5], [0, 2.5, 0.5]] },
    { at: "try1", pos: [[1.4, 2.4, 5.6], [0.9, 2.3, 4.8]], target: [[0, 1.8, 0.5], [0, 1.9, 0.5]] },
    { at: "try2", pos: [[-1.2, 2.3, 5.2], [-0.7, 2.4, 4.6]], target: [[0, 1.8, 0.5], [0, 1.9, 0.5]] },
    { at: "still", pos: [[0, 4.0, 3.4], [0, 3.8, 2.9]], target: [[0, 2.7, 0.5], [0, 2.75, 0.5]] },
    { at: "sawC", pos: [[PX - 1.0, 3.0, 10.5], [PX + 0.4, 2.6, 8.4]], target: [[PX - 0.5, 1.8, 0], [PX + 0.4, 1.5, 0]] },
    { at: "wilted", pos: [[PX + 1.6, 2.7, 4.6], [PX + 1.3, 2.6, 4.0]], target: [[PX + 0.9, 1.9, 0.2], [PX + 0.9, 2.0, 0.2]] },
    { at: "kite", pos: [[PX + 1.8, 1.9, 4.0], [PX + 1.0, 2.6, 6.4]], target: [[PX + 0.9, 1.6, 0.2], [PX - 0.7, 3.6, -0.2]] },
    { at: "climb", pos: [[PX + 1.6, 2.8, 7.2], [PX + 1.2, 3.2, 6.4]], target: [[PX - 0.8, 2.0, -0.8], [PX - 1.0, 2.8, -0.8]] },
    { at: "fall", pos: [[PX - 0.2, 2.6, 6.6], [PX + 0.3, 2.6, 6.0]], target: [[PX - 1.1, 2.6, -0.8], [PX - 1.0, 1.9, -0.6]] },
    { at: "laugh", pos: [[PX + 0.7, 2.4, 6.4], [PX + 0.5, 2.2, 5.6]], target: [[PX + 0.4, 1.6, 0.3], [PX + 0.4, 1.6, 0.3]] },
    { at: "tickle", pos: [[PX + 0.4, 3.0, 3.2], [PX + 0.1, 3.1, 2.7]], target: [[PX - 0.1, 2.6, 0.4], [PX - 0.1, 2.7, 0.4]] },
    { at: "bloom", pos: [[PX - 0.1, 3.5, 2.4], [PX - 0.1, 3.4, 1.9]], target: [[PX - 0.1, 2.95, 0.4], [PX - 0.1, 3.0, 0.4]] },
    { at: "learn1", pos: [[PX + 0.4, 1.5, 7.2], [PX + 0.4, 1.9, 6.0]], target: [[PX + 0.4, 1.9, 0.3], [PX + 0.4, 1.9, 0.3]] },
    { at: "give", pos: [[PX + 1.7, 2.2, 4.6], [PX + 1.3, 2.1, 4.1]], target: [[PX + 0.4, 1.7, 0.3], [PX + 0.4, 1.7, 0.3]] },
    { at: "twist", pos: [[PX + 1.6, 2.8, 10.5], [PX + 1.7, 3.4, 13.0]], target: [[PX + 1.7, 1.6, 0.3], [PX + 1.7, 1.8, 0.3]] },
  ]);

const Scene: React.FC<{ tl: Timeline }> = ({ tl }) => {
  const f = useCurrentFrame();
  const inTown = f < tl.s("sawC") - 4;

  /* ---------------- A ---------------- */
  const aTalk = tl.mouth("A", f);
  let aPos: Vec3 = A_TOWN;
  let aPose: Pose = idle(f, aTalk);
  let aHoldR: React.ReactNode = null;
  let aHoldL: React.ReactNode = null;
  let smudge = 0;

  if (inTown) {
    if (tl.between(f, "try1", "try2")) {
      aHoldR = <IceCream />;
      aPose = { ...aPose, armR: -1.3 + 0.1 * Math.sin(f * 0.2), headPitch: 0.15 };
    } else if (tl.between(f, "try2", "still")) {
      aHoldR = <ToyRobot />;
      aPose = { ...aPose, armR: -1.2, armOutL: 0.4 + 0.2 * Math.sin(f * 0.3) };
    } else if (tl.between(f, "still", "sawC")) {
      aPose = { ...aPose, headPitch: -0.25, headTilt: 0.12 }; // looks up at the sprout, puzzled
    } else if (tl.between(f, "mine", "try1")) {
      aPose = { ...aPose, headPitch: 0.18 };
    }
  } else {
    // playground: walk in, climb, fall twice, give the kite back, bloom, give the flower
    const w = walk(f, tl.s("sawC"), tl.s("sawC") + 70, [PX - 4.2, 0, 1.2], [PX - 0.4, 0, 0.9]);
    aPos = w.pos;
    aPose = { ...aPose, legL: w.swing, legR: -w.swing, bob: aPose.bob + w.bob, yaw: f < tl.s("sawC") + 70 ? 0.9 : 0.4 };
    const c0 = tl.s("climb"), f0 = tl.s("fall");
    if (f >= c0) {
      const toTree = walk(f, c0, c0 + 22, [PX - 0.4, 0, 0.9], [TRUNK[0], 0, TRUNK[2] + 0.62]);
      // climb height: up, drop (fall 1), up again, drop with the kite (fall 2)
      const up1 = ramp(f, c0 + 24, c0 + 75, Easing.out(Easing.quad)) * 1.0;
      const drop1 = ramp(f, tl.e("climb") - 14, tl.e("climb") - 6, Easing.in(Easing.quad));
      const up2 = ramp(f, f0 + 4, f0 + 40, Easing.out(Easing.quad)) * 1.35;
      const drop2 = ramp(f, f0 + 48, f0 + 56, Easing.in(Easing.quad));
      const h = f < f0 ? up1 * (1 - drop1) : up2 * (1 - drop2);
      const climbing = f >= c0 + 24 && f < f0 + 56 && h > 0.02;
      const hasKite = f >= f0 + 44;
      aPos = [toTree.pos[0], h, toTree.pos[2]];
      const reach = climbing ? Math.sin(f * 0.35) : 0;
      aPose = {
        ...aPose,
        yaw: f < c0 + 22 ? -0.6 : climbing ? Math.PI : 0.2,
        legL: toTree.swing + (climbing ? 0.4 * reach : 0),
        legR: -toTree.swing - (climbing ? 0.4 * reach : 0),
        armL: climbing ? -2.6 - 0.3 * reach : aPose.armL,
        armR: climbing ? -2.6 + 0.3 * reach : hasKite ? -1.1 : aPose.armR,
      };
      smudge = f > tl.e("climb") - 6 ? (f > f0 + 56 ? 1 : 0.5) : 0;
      // landing squash: a short bounce right after each drop
      const land = (t0: number) => (f >= t0 && f < t0 + 10 ? 0.12 * Math.sin(((f - t0) / 10) * Math.PI) : 0);
      aPos = [aPos[0], aPos[1] + land(tl.e("climb") - 6) + land(f0 + 56), aPos[2]];
      if (hasKite && f < tl.s("laugh") + 30) aHoldR = <Kite flutter={Math.sin(f * 0.2)} />;
    }
    if (f >= tl.s("laugh")) {
      const w2 = walk(f, tl.s("laugh"), tl.s("laugh") + 30, [TRUNK[0], 0, TRUNK[2] + 0.62], [PX - 0.1, 0, 0.4]);
      aPos = w2.pos;
      aPose = { ...idle(f, aTalk), yaw: 0.45, legL: w2.swing, legR: -w2.swing, armR: f < tl.s("laugh") + 30 ? -1.1 : 0 };
      smudge = 1;
    }
    if (f >= tl.s("tickle")) {
      aPose = { ...aPose, yaw: 0.25, headTilt: 0.12 * Math.sin(f * 0.6), eyes: f < tl.s("bloom") ? "closed" : "open", armL: -0.3, armR: -0.3 };
    }
    if (f >= tl.s("learn1")) aPose = { ...idle(f, aTalk), yaw: 0.4 };
    if (f >= tl.s("give")) {
      const g = tl.s("give");
      const reachUp = f >= g + 4 && f < g + 22; // pluck from the head
      const offer = f >= g + 22 && f < g + 60;
      aPose = { ...aPose, yaw: 0.6, armR: reachUp ? -2.9 : offer ? -1.4 : 0 };
      if (f >= g + 16 && f < g + 52) aHoldR = <Flower />;
    }
    if (f >= tl.s("twist")) aPose = { ...idle(f, aTalk), yaw: 0.9, eyes: "closed", headTilt: 0.1 };
  }

  // A's plant: two leaves that never grow, then wiggle (tickle), bloom, and get plucked
  const bloom = ramp(f, tl.s("bloom") + 4, tl.s("bloom") + 40, Easing.out(Easing.back(2)));
  const plucked = f >= tl.s("give") + 16;
  const aPlant: PlantState = {
    stem: 0.26 + 0.16 * bloom,
    canopy: 0,
    bloom: plucked ? 0 : bloom,
    sway: tl.between(f, "tickle", "learn1") ? 0.25 * Math.sin(f * 0.9) : 0.04 * Math.sin(f * 0.08),
    flowerColor: "#ff7eb6",
  };

  /* ---------------- C (playground) ---------------- */
  const cTalk = tl.mouth("C", f);
  const happy = ramp(f, tl.s("laugh") + 20, tl.s("tickle"));
  let cPos: Vec3 = C_AT;
  let cPose: Pose = { ...idle(f, cTalk, 2), yaw: -0.45, headPitch: lerp(0.35, 0, happy) };
  let cHoldR: React.ReactNode = null;
  let cHoldL: React.ReactNode = null;
  const crying = f < tl.s("laugh") + 20;
  if (tl.between(f, "kite", "climb")) cPose = { ...cPose, headPitch: -0.3, armR: -2.4 }; // points up at the kite
  if (f >= tl.s("laugh") + 26) {
    cHoldR = <Kite flutter={Math.sin(f * 0.25)} />;
    cPose = { ...cPose, armR: -2.5 + 0.2 * Math.sin(f * 0.3) };
  }
  if (tl.between(f, "laugh", "tickle") && f >= tl.s("laugh") + 26) {
    cPose = { ...cPose, eyes: "closed", mouth: 0.6, bob: 0.08 * Math.abs(Math.sin(f * 0.4)) };
  }
  if (f >= tl.s("give") + 40) cHoldL = <Flower />;
  if (f >= tl.s("give")) cHoldR = null; // kite laid down on the ground (drawn below)
  const tw = tl.s("twist");
  if (f >= tw) {
    const w = walk(f, tw + 26, tw + 76, C_AT, [B_AT[0] - 0.9, 0, B_AT[2] - 0.1]);
    cPos = w.pos;
    const reachUp = f >= tw + 4 && f < tw + 22;
    const offer = f >= tw + 78;
    cPose = { ...cPose, yaw: f < tw + 26 ? -0.2 : 1.2, legL: w.swing, legR: -w.swing, bob: cPose.bob + w.bob, armR: reachUp ? -2.9 : offer ? -1.4 : 0 };
    if (f >= tw + 16 && f < tw + 92) cHoldR = <Flower color="#ffd23f" />;
  }
  const cPlant: PlantState = {
    stem: 0.2 + 0.1 * happy,
    canopy: 0.45 + 0.25 * happy + 0.08 * ramp(f, tl.s("learn1"), tl.s("give")),
    droop: 1 - happy,
    flowers: Math.round(5 * ramp(f, tl.s("learn1"), tl.s("learn2") + 40)) - (f >= tw + 16 ? 1 : 0),
    flowerColor: "#ffd23f",
    sway: 0.04 * Math.sin(f * 0.1 + 1),
  };

  /* ---------------- stranger B (twist) ---------------- */
  const bGot = f >= tw + 92;
  const bPerk = ramp(f, tw + 92, tw + 120);
  const bPose: Pose = { ...idle(f, 0, 4), yaw: -1.0, headPitch: lerp(0.3, 0, bPerk), armR: bGot ? -1.0 : 0 };

  /* ---------------- town extras ---------------- */
  const bump = tl.between(f, "baker", "postman") ? Math.max(0, Math.sin((f - tl.s("baker")) * 0.25)) : 0;

  return (
    <group>
      <color attach="background" args={["#a7dcff"]} />
      <fog attach="fog" args={["#a7dcff", 30, 70]} />
      <hemisphereLight args={["#ffffff", "#7fbf6a", 1.6]} />
      <directionalLight position={[5, 9, 6]} intensity={2.2} />
      <Ground />

      {/* town */}
      <Town />
      <Character
        cfg={BAKER}
        pose={{ ...idle(f, 0, 1), yaw: 0.25, bob: -0.05 * bump, headPitch: 0.1 * bump }}
        position={BAKER_AT}
        plant={{ stem: 0.2, canopy: 1.15, flowers: 0, sway: 0.08 * bump * Math.sin(f * 0.9) }}
      />
      <Character
        cfg={POSTMAN}
        pose={{ ...idle(f, 0, 3), yaw: -0.3, armR: tl.between(f, "postman", "mine") ? -0.4 + 0.3 * Math.sin(f * 0.4) : 0 }}
        position={POST_AT}
        plant={{ stem: 0.25, canopy: 0.9, flowers: 8, flowerColor: "#ff7eb6", sway: 0.04 * Math.sin(f * 0.1) }}
      />

      {/* playground */}
      <Playground />
      {f < tl.s("fall") + 44 && (
        <group position={KITE_IN_TREE} rotation={[0, 0, 0.3]}>
          <Kite flutter={Math.sin(f * 0.15)} />
        </group>
      )}
      {f >= tl.s("give") && (
        <group position={[C_AT[0] + 0.5, 0.3, C_AT[2] + 0.7]} rotation={[-1.2, 0, 0.3]}>
          <Kite />
        </group>
      )}
      <Character
        cfg={C}
        pose={cPose}
        position={cPos}
        plant={cPlant}
        holdR={cHoldR}
        holdL={cHoldL}
        onHead={crying && f >= tl.s("sawC") ? <Tears frame={f} z={C.size.head[2] / 2 + 0.006} /> : null}
      />
      <Character
        cfg={STRANGER}
        pose={bPose}
        position={B_AT}
        plant={{ stem: 0.22, canopy: 0, droop: 1 - bPerk, sway: 0.03 * Math.sin(f * 0.1) }}
        holdR={bGot ? <Flower color="#ffd23f" /> : null}
      />

      {/* A, wherever the story is */}
      <Character cfg={A} pose={aPose} position={aPos} plant={aPlant} holdR={aHoldR} holdL={aHoldL} smudge={smudge} />
    </group>
  );
};

export const story001: StoryDef = { shots, Scene, background: "#a7dcff" };
