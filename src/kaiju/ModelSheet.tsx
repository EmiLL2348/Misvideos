/** Hoja de modelo del kaiju original (control de diseño). */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { F_ROTULO, UI } from "./estilo";
import { Kaiju, PieFrente, marchaK } from "./Kaiju";

export const KaijuModelSheet: React.FC = () => {
  const f = useCurrentFrame();
  const m = marchaK(f * 6);
  return (
    <AbsoluteFill style={{ background: "#2B2F36" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <rect x={0} y={520} width={1920} height={560} fill="#3A3F48" />
        <rect x={0} y={1040} width={1920} height={40} fill="#4A505A" />
        <Kaiju x={760} y={520} escala={0.52} id="a" pose={{ t: f, pieCerca: m.pieCerca, pieLejos: m.pieLejos, cadera: [0, -470 + m.bob], brazoCerca: m.brazo, brazoLejos: -m.brazo, hundido: true }} />
        <Kaiju x={1640} y={520} escala={0.42} mira={-1} id="b" pose={{ t: f, carga: 0.7, boca: 0.4, inclin: 6, cabeza: 8, hundido: true }} />
        <Kaiju x={820} y={1040} escala={0.5} id="c" luz="#FF3B30" pose={{ t: f, boca: 1, cabeza: -22, inclin: -10, brazoCerca: -40, brazoLejos: -30, colaAlza: 0.5 }} />
        <g transform="translate(1500,1030) scale(0.4)">
          <PieFrente presion={0.6} />
        </g>
      </svg>
      <div style={{ position: "absolute", left: 40, top: 20, fontFamily: F_ROTULO, fontWeight: 900, fontSize: 40, color: UI.blanco }}>KAIJU · HOJA DE MODELO (diseño original)</div>
    </AbsoluteFill>
  );
};
