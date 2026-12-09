import { Composition, staticFile } from "remotion";
import { Episode, EpisodeProps } from "./Episode";
import type { EpisodeData } from "./types";
import { Lineup } from "./Lineup";
import { Avatar, Banner } from "./Brand";

const FPS = 30;

export const Root: React.FC = () => (
  <>
  <Composition id="Avatar" component={Avatar} width={800} height={800} fps={FPS} durationInFrames={1} />
  <Composition id="Banner" component={Banner} width={2560} height={1440} fps={FPS} durationInFrames={1} />
  <Composition id="Lineup" component={Lineup} width={2400} height={1350} fps={FPS} durationInFrames={FPS * 6} />
  <Composition
    id="Episode"
    component={Episode}
    width={1080}
    height={1920}
    fps={FPS}
    durationInFrames={FPS * 10}
    defaultProps={{ episodeFile: "build/episode.json", voiceFile: "build/voice.wav", episode: null } as EpisodeProps}
    calculateMetadata={async ({ props }) => {
      // episode.json is produced by pipeline/build_audio.py; the voice length sets the clip length
      const res = await fetch(staticFile(props.episodeFile));
      const episode = (await res.json()) as EpisodeData;
      return { durationInFrames: episode.durationInFrames, props: { ...props, episode } };
    }}
  />
  </>
);
