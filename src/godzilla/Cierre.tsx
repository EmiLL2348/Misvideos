/**
 * CIERRE — tarjeta de resultados que se lee en pocos segundos. No mide la
 * inteligencia ni llama "superviviente real" a nadie: el espectador cuenta sus aciertos.
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Cielo, Mar } from "./Escenario";
import { C, F_ROTULO, prog, rebote } from "./estilo";
import { Godzilla, GzDefs } from "./Godzilla";
import { Efecto } from "./Hud";
import { useRonda } from "./tiempo";

const NIVELES: [string, string, string][] = [
  ["5", "PERFECTO", C.verde],
  ["4", "BUEN OBSERVADOR", "#7FD4FF"],
  ["2–3", "DETECTASTE VARIAS PISTAS", "#FFD27A"],
  ["0–1", "NECESITAS OTRO INTENTO", "#FF9A7A"],
];

export const Cierre: React.FC = () => {
  const f = useCurrentFrame();
  const r = useRonda(6);
  const fin = r.fin;
  const golpe = fin - 75;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <GzDefs flip />
        <Cielo horizonte={760} solX={420} id="cierre" />
        <Mar x0={-100} x1={2100} y0={760} y1={1080} t={f} solX={420} />
        {/* silueta lejana de Godzilla mar adentro */}
        <g opacity={0.9}>
          <Godzilla x={1540} y={830} escala={0.32} mira={-1} pose={{ colaAmp: 4, colaOnda: f * 0.05 }} />
        </g>
        <rect x={1300} y={772} width={500} height={320} fill={C.mar} opacity={0.94} />
        <rect x={0} y={0} width={1920} height={1080} fill="#0C0A1A" opacity={0.35} />
      </svg>
      <div style={{ position: "absolute", left: 96, top: 70, fontFamily: F_ROTULO, fontWeight: 900, fontSize: 72, color: C.blanco, textShadow: "0 4px 16px rgba(0,0,0,0.5)", opacity: prog(f, 4, 14) }}>
        ¿CUÁNTAS ACERTASTE?
      </div>
      <div style={{ position: "absolute", left: 96, top: 190, display: "flex", flexDirection: "column", gap: 20 }}>
        {NIVELES.map(([n, txt, col], i) => {
          const p = rebote(f, 14 + i * 8, 30, 14);
          return (
            <div key={n} style={{ display: "flex", alignItems: "center", gap: 26, transform: `translateX(${(1 - p) * -80}px)`, opacity: Math.min(1, p * 1.5) }}>
              <div style={{ width: 170, height: 104, borderRadius: 18, background: col, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F_ROTULO, fontWeight: 900, fontSize: 64, color: C.tinta }}>{n}</div>
              <div style={{ fontFamily: F_ROTULO, fontWeight: 900, fontSize: 58, color: C.blanco, textShadow: "0 3px 10px rgba(0,0,0,0.6)" }}>{txt}</div>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 96, top: 720, fontFamily: F_ROTULO, fontWeight: 800, fontSize: 40, color: "#FFD27A", opacity: prog(f, r.cue("cierre", "cuantas"), 12) }}>
        ¿Qué monstruo debería aparecer en el siguiente reto?
      </div>
      <Efecto archivo="golpe" en={golpe} vol={0.8} dur={100} />
    </AbsoluteFill>
  );
};
