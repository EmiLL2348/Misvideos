import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Cerebrito, Expr, Leo } from "./Personajes";

/** Hoja de modelo para revisar a Leo y Cerebrito (no forma parte del video). */
export const SuenoModelos: React.FC = () => {
  const f = useCurrentFrame();
  const exprs: Expr[] = ["feliz", "cansado", "gruñon", "confundido", "aliviado", "bostezo"];
  return (
    <AbsoluteFill style={{ background: "#BFD8F2" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <rect y={760} width={1920} height={320} fill="#E9D2B0" />
        {exprs.map((e, i) => (
          <Leo key={e} uid={`m${i}`} f={f} x={160 + i * 260} y={520} escala={0.95} expr={e} ojeras={i === 1 || i === 2 ? 0.8 : 0} parpado={i === 1 ? 0.45 : 0} brazos={i === 5 ? "bostezo" : i === 3 ? "rascar" : i === 4 ? "arriba" : "lado"} />
        ))}
        <Leo uid="mw" f={f} x={300} y={1040} escala={0.95} paso={f / 30} expr="feliz" />
        <Leo uid="mw2" f={f} x={560} y={1040} escala={0.95} paso={f / 30 + 0.25} dir={-1} expr="cansado" ojeras={1} parpado={0.6} cabeza={12} />
        <Cerebrito uid="c1" f={f} x={900} y={900} escala={0.9} bateria={100} brazos="saludo" />
        <Cerebrito uid="c2" f={f} x={1180} y={900} escala={0.9} bateria={60} expr="cansado" />
        <Cerebrito uid="c3" f={f} x={1460} y={900} escala={0.9} bateria={10} expr="mareado" gira={Math.sin(f / 6) * 20} />
        <Cerebrito uid="c4" f={f} x={1730} y={900} escala={0.9} bateria={30} expr="dormido" brazos="flex" />
      </svg>
    </AbsoluteFill>
  );
};
