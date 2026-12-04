import React from "react";
import { Composition } from "remotion";
import { Tablero } from "./Tablero";
import { DURACION, Vuelo } from "./Vuelo";

export const Root: React.FC = () => (
  <>
    <Composition id="Vuelo" component={Vuelo} durationInFrames={DURACION} fps={30} width={1920} height={1080} />
    <Composition id="Tablero" component={Tablero} durationInFrames={600} fps={30} width={1920} height={1080} />
  </>
);
