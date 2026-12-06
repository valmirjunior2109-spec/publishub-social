import React from "react";
import { Composition } from "remotion";
import T from "./timelines.json";
import { Bugs } from "./Bugs";
import { Done } from "./Done";
import { Green } from "./Green";

export const Root: React.FC = () => (
  <>
    <Composition id="Done" component={Done} durationInFrames={T.done.durationInFrames} fps={30} width={1080} height={1920} />
    <Composition id="Green" component={Green} durationInFrames={T.green.durationInFrames} fps={30} width={1080} height={1920} />
    <Composition id="Bugs" component={Bugs} durationInFrames={T.bugs.durationInFrames} fps={30} width={1080} height={1920} />
  </>
);
