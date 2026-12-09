/**
 * CIERRE: tabla de puntuación (5 · 4 · 2–3 · 0–1), pregunta a los comentarios y
 * 5 s LIBRES al final para la pantalla final (sin texto encima).
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { cfgR5 } from "./Ronda5";
import { F_ROTULO, F_TEXTO, UI, interp, prog, rebote } from "./estilo";
import { useRonda } from "./tiempo";

const FILAS = [
  { pal: "cinco", n: "5/5", txt: "Nada se te escapó", c: UI.verde },
  { pal: "cuatro", n: "4", txt: "Muy buen ojo", c: "#7AD65A" },
  { pal: "dos", n: "2–3", txt: "Viste varias pistas", c: UI.oro },
  { pal: "cero", n: "0–1", txt: "Toca otro intento", c: "#FF8A5A" },
];

export const Cierre: React.FC = () => {
  const f = useCurrentFrame();
  const r = useRonda(6);
  const libre = r.fin - 5 * 30; // últimos 5 s para la pantalla final
  const cues = FILAS.map((x) => r.cue("cierre", x.pal));
  const pregunta = r.cue("cierre", "monstruo");
  const salida = prog(f, libre - 12, 12);
  const fondo = cfgR5.escena({ f, t: 700 + f, rel: 160 + f * 0.5, foco: 4, fase: "enl", ventana: 4 }, null);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(960,540) scale(${1.05 + f / 4000}) translate(-960,-560)`}>{fondo}</g>
        <rect x={0} y={0} width={1920} height={1080} fill="#0A0812" opacity={0.55 - salida * 0.25} />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 120, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, opacity: 1 - salida }}>
        <div style={{ fontFamily: F_ROTULO, fontWeight: 900, fontSize: 64, color: UI.blanco, textShadow: "0 4px 14px rgba(0,0,0,0.8)", opacity: prog(f, 4, 12) }}>¿CUÁNTOS ACERTASTE?</div>
        {FILAS.map((x, i) => {
          const p = rebote(f, cues[i] - 4, 30, 13);
          const activo = f >= cues[i] && (i === FILAS.length - 1 ? f < pregunta : f < cues[i + 1]);
          if (f < cues[i] - 4) return <div key={i} style={{ height: 92 }} />;
          return (
            <div
              key={i}
              style={{
                width: 980,
                height: 92,
                display: "flex",
                alignItems: "center",
                gap: 26,
                padding: "0 26px",
                boxSizing: "border-box",
                borderRadius: 16,
                background: activo ? "rgba(20,18,32,0.95)" : "rgba(14,12,24,0.78)",
                border: `4px solid ${activo ? x.c : "rgba(255,255,255,0.25)"}`,
                transform: `scale(${(0.7 + 0.3 * p) * (activo ? 1.04 : 1)})`,
                boxShadow: activo ? `0 0 28px ${x.c}` : undefined,
              }}
            >
              <div style={{ fontFamily: F_ROTULO, fontWeight: 900, fontSize: 52, color: x.c, width: 150 }}>{x.n}</div>
              <div style={{ fontFamily: F_ROTULO, fontWeight: 900, fontSize: 42, color: UI.blanco, textTransform: "uppercase" }}>{x.txt}</div>
            </div>
          );
        })}
      </div>
      {f >= pregunta - 4 && f < libre ? (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 150, display: "flex", justifyContent: "center", opacity: 1 - salida }}>
          <div
            style={{
              fontFamily: F_ROTULO,
              fontWeight: 900,
              fontSize: 50,
              color: UI.tinta,
              background: UI.oro,
              padding: "14px 34px",
              borderRadius: 16,
              transform: `scale(${0.6 + 0.4 * rebote(f, pregunta - 4, 30, 12)})`,
              boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
              textAlign: "center",
            }}
          >
            ¿Qué monstruo quieres en el próximo reto?
            <div style={{ fontFamily: F_TEXTO, fontWeight: 700, fontSize: 30, marginTop: 4 }}>Escríbelo en los comentarios ↓</div>
          </div>
        </div>
      ) : null}
      <AbsoluteFill style={{ background: "#000", opacity: interp(f, [0, 10], [1, 0]) + interp(f, [r.fin - 20, r.fin], [0, 1]) }} />
    </AbsoluteFill>
  );
};
