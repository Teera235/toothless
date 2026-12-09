import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Audio, staticFile, useVideoConfig } from "remotion";
import { Captions } from "./Captions";
import { Timeline } from "./lib/timeline";
import { CameraRig, type StoryDef } from "./stories/common";
import { story001 } from "./stories/Story001";
import { story002 } from "./stories/Story002";
import { story003 } from "./stories/Story003";
import { story004 } from "./stories/Story004";
import { testStory } from "./stories/TestStory";
import type { EpisodeData } from "./types";

export type EpisodeProps = { episodeFile: string; voiceFile: string; episode: EpisodeData | null };

/** Story registry: episode.json's id picks the scene code. */
const STORIES: Record<string, StoryDef> = {
  "test-001": testStory,
  "story-001": story001,
  "story-002": story002,
  "story-003": story003,
  "story-004": story004,
};

export const Episode: React.FC<EpisodeProps> = ({ episode, voiceFile }) => {
  const { width, height } = useVideoConfig();
  if (!episode) return null;
  const story = STORIES[episode.id];
  if (!story) throw new Error(`no scene code registered for episode "${episode.id}"`);
  const tl = new Timeline(episode);
  const { Scene, Overlay } = story;

  return (
    <AbsoluteFill style={{ backgroundColor: story.background }}>
      <ThreeCanvas width={width} height={height} camera={{ fov: story.fov ?? 38, near: 0.1, far: 120, position: [0, 3, 11] }}>
        <CameraRig shots={story.shots(tl)} shake={story.shake ? (f) => story.shake!(tl, f) : undefined} />
        <Scene tl={tl} />
      </ThreeCanvas>
      {Overlay && <Overlay tl={tl} />}
      <Captions captions={episode.captions} />
      <Audio src={staticFile(voiceFile)} />
    </AbsoluteFill>
  );
};
