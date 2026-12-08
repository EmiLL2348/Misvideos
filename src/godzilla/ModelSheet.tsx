/** Hoja de modelo de referencia: Godzilla (reposo, marcha, carga) y los tres avatares. */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Avatar, marchaAv } from "./Avatares";
import { C, F_ROTULO } from "./estilo";
import { Godzilla, GzDefs, marchaGz } from "./Godzilla";

export const ModelSheet: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#EFE6DA" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <GzDefs />
        <line x1={0} y1={700} x2={1920} y2={700} stroke="#9A8F86" strokeWidth={3} />
        <Godzilla x={330} y={700} escala={0.62} pose={{}} />
        <Godzilla x={900} y={700} escala={0.62} pose={{ ...marchaGz(f * 6), colaAmp: 6, colaOnda: f * 0.08 }} />
        <Godzilla x={1500} y={700} escala={0.62} pose={{ brillo: 1, avance: 1, boca: 0.8, cabeza: 8 }} />
        <line x1={0} y1={1000} x2={1920} y2={1000} stroke="#9A8F86" strokeWidth={3} />
        {([1, 2, 3] as const).map((id, i) => (
          <g key={id}>
            <Avatar id={id} x={150 + i * 160} y={1000} escala={1.4} expr={(["alerta", "decidido", "alivio"] as const)[i]} />
            <Avatar id={id} x={700 + i * 160} y={1000} escala={1.4} vista="perfil" pose={marchaAv(f * 3 + i * 20)} expr="decidido" />
            <Avatar id={id} x={1250 + i * 160} y={1000} escala={1.4} vista="perfil" pose={marchaAv(f * 6 + i * 20, { correr: true })} expr="alerta" />
          </g>
        ))}
        <Avatar id={2} x={1760} y={1000} escala={1.4} pose={{ agachado: 1 }} expr="alerta" />
        <text x={60} y={70} fontFamily={F_ROTULO} fontWeight={900} fontSize={44} fill={C.tinta}>
          MODEL SHEET · GODZILLA (2019, ilustración 2D) Y AVATARES 1 · 2 · 3
        </text>
      </svg>
    </AbsoluteFill>
  );
};
