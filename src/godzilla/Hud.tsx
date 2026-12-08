/**
 * Rótulos del reto como texto de edición (no dentro de imágenes): tarjetas de
 * opciones, cuenta regresiva, marcas de resultado, indicador de simulación y
 * paneles de detalle. Márgenes seguros ≥ 5 % (96 px × 54 px).
 */
import React, { createContext, useContext } from "react";
import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { AV, Retrato } from "./Avatares";
import { C, F_ROTULO, clampI, prog, rebote } from "./estilo";
import { CUENTA_F, useRonda } from "./tiempo";

export type Pista = "mezcla" | "voz" | "musica" | "efectos";
export const PistaContext = createContext<Pista>("mezcla");
export const usarPista = (tipo: "voz" | "musica" | "efectos") => {
  const p = useContext(PistaContext);
  return p === "mezcla" || p === tipo;
};

/** Efecto de sonido original (scripts/generar-audio-godzilla.py) en un fotograma local. */
export const Efecto: React.FC<{ archivo: string; en: number; vol?: number; dur?: number }> = ({ archivo, en, vol = 0.5, dur = 90 }) => {
  const on = usarPista("efectos");
  if (!on || en < 0) return null;
  return (
    <Sequence from={Math.round(en)} durationInFrames={dur} layout="none">
      <Audio src={staticFile(`audio/godzilla/${archivo}.mp3`)} volume={vol} />
    </Sequence>
  );
};

const MARGEN_X = 96;

/** Indicador discreto "SIMULACIÓN · RONDA X/5". */
export const Indicador: React.FC<{ ronda: number; extra?: string }> = ({ ronda, extra }) => (
  <div
    style={{
      position: "absolute",
      left: MARGEN_X,
      top: 18,
      fontFamily: F_ROTULO,
      fontWeight: 800,
      fontSize: 26,
      letterSpacing: 3,
      color: C.blanco,
      background: "rgba(12,10,26,0.6)",
      padding: "6px 16px",
      borderRadius: 8,
      zIndex: 40,
    }}
  >
    <span style={{ color: C.azul }}>●</span> SIMULACIÓN · RONDA {ronda}/5{extra ? <span style={{ color: "#FFD27A" }}> · {extra}</span> : null}
  </div>
);

/**
 * Tres tarjetas fijas (no cambian de posición durante la cuenta). Cada una
 * aparece cuando la voz dice su número. El resultado se marca SOLO después de
 * la cuenta: válida en verde con ✓ y texto, descartadas con ✗ y texto (no solo color).
 */
export const Tarjetas: React.FC<{
  ronda: number;
  etiquetas: [string, string, string];
  valida: 1 | 2 | 3;
  aparece: [number, number, number];
  marca: number;
  sale: number;
}> = ({ etiquetas, valida, aparece, marca, sale }) => {
  const f = useCurrentFrame();
  const fuera = prog(f, sale, 14);
  if (f < aparece[0] - 2 || fuera >= 1) return null;
  const ancho = (1920 - 2 * MARGEN_X - 2 * 28) / 3;
  return (
    <div style={{ position: "absolute", left: MARGEN_X, top: 62, display: "flex", gap: 28, zIndex: 40, transform: `translateY(${-fuera * 260}px)` }}>
      {([1, 2, 3] as const).map((n, i) => {
        const p = rebote(f, aparece[i], 30, 13);
        if (f < aparece[i]) return <div key={n} style={{ width: ancho }} />;
        const m = prog(f, marca + i * 4, 10);
        const ok = n === valida;
        const borde = m > 0.5 ? (ok ? C.verde : "#8A8290") : "rgba(255,248,238,0.85)";
        return (
          <div
            key={n}
            style={{
              width: ancho,
              height: 150,
              boxSizing: "border-box",
              display: "flex",
              alignItems: "center",
              gap: 18,
              padding: "0 18px",
              borderRadius: 18,
              background: m > 0.5 ? (ok ? "rgba(14,70,44,0.92)" : "rgba(30,26,40,0.86)") : C.panel,
              border: `5px solid ${borde}`,
              transform: `scale(${0.6 + 0.4 * p})`,
              opacity: Math.min(1, p * 1.4) * (m > 0.5 && !ok ? 0.78 : 1),
              position: "relative",
              boxShadow: m > 0.5 && ok ? `0 0 ${26 * m}px rgba(47,212,122,0.8)` : "0 6px 18px rgba(0,0,0,0.35)",
            }}
          >
            <div style={{ position: "relative", width: 104, height: 104, flex: "none" }}>
              <div
                style={{
                  width: 104,
                  height: 104,
                  borderRadius: 52,
                  background: AV[n].chaqueta,
                  border: "4px solid #FFF8EE",
                  boxSizing: "border-box",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: F_ROTULO,
                  fontWeight: 900,
                  fontSize: 72,
                  color: "#FFF8EE",
                  textShadow: "0 3px 0 rgba(0,0,0,0.35)",
                  lineHeight: 1,
                }}
              >
                {n}
              </div>
              <div style={{ position: "absolute", right: -14, bottom: -12, width: 54, height: 54, borderRadius: 27, overflow: "hidden", background: "#F6E9DA", border: "3px solid #FFF8EE" }}>
                <Retrato id={n} tam={54} gris={m > 0.5 && !ok} />
              </div>
            </div>
            <div style={{ fontFamily: F_ROTULO, fontWeight: 900, fontSize: 44, lineHeight: 1.04, color: C.blanco, textTransform: "uppercase", textShadow: "0 2px 0 rgba(0,0,0,0.4)" }}>
              {etiquetas[i]}
            </div>
            {m > 0 ? (
              <div
                style={{
                  position: "absolute",
                  right: 12,
                  top: -22,
                  transform: `scale(${m})`,
                  fontFamily: F_ROTULO,
                  fontWeight: 900,
                  fontSize: 28,
                  padding: "4px 12px",
                  borderRadius: 8,
                  color: "#fff",
                  background: ok ? C.verde : C.rojo,
                }}
              >
                {ok ? "✓ VÁLIDA" : "✗ DESCARTADA"}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};

/** Cuenta regresiva de 5 s reales (5-4-3-2-1), anillo que se vacía, un pulso por segundo. */
export const Cuenta: React.FC<{ desde: number }> = ({ desde }) => {
  const f = useCurrentFrame();
  const d = f - desde;
  if (d < 0 || d >= CUENTA_F) return null;
  const n = 5 - Math.floor(d / 30);
  const dentro = d % 30;
  const pulso = interpolate(dentro, [0, 6, 30], [1.18, 1, 1], clampI);
  const resto = 1 - d / CUENTA_F;
  const R = 84;
  const L = 2 * Math.PI * R;
  return (
    <>
      <div style={{ position: "absolute", right: MARGEN_X, bottom: 130, width: 200, height: 200, zIndex: 41 }}>
        <svg width={200} height={200} viewBox="0 0 200 200">
          <circle cx={100} cy={100} r={96} fill="rgba(12,10,26,0.78)" />
          <circle cx={100} cy={100} r={R} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth={12} />
          <circle cx={100} cy={100} r={R} fill="none" stroke={n <= 2 ? "#FF8A3D" : "#FFD27A"} strokeWidth={12} strokeDasharray={`${L * resto} ${L}`} transform="rotate(-90 100 100)" strokeLinecap="round" />
        </svg>
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: F_ROTULO,
            fontWeight: 900,
            fontSize: 112,
            color: C.blanco,
            transform: `scale(${pulso})`,
          }}
        >
          {n}
        </div>
      </div>
      <div style={{ position: "absolute", right: MARGEN_X + 220, bottom: 196, fontFamily: F_ROTULO, fontWeight: 900, fontSize: 60, color: C.blanco, textShadow: "0 3px 10px rgba(0,0,0,0.6)", zIndex: 41 }}>
        ¡ELIGE!
      </div>
      {[0, 1, 2, 3, 4].map((i) => (
        <Sequence key={i} from={desde + i * 30} durationInFrames={28} layout="none">
          <TicCuenta ultimo={i === 4} />
        </Sequence>
      ))}
      {/* marco de cámara lenta de la simulación (no tiembla, no parpadea) */}
      <div style={{ position: "absolute", inset: 10, border: "3px solid rgba(79,216,255,0.55)", borderRadius: 14, zIndex: 39, pointerEvents: "none" }} />
      <div style={{ position: "absolute", left: MARGEN_X, bottom: 60, fontFamily: F_ROTULO, fontWeight: 800, fontSize: 26, letterSpacing: 3, color: C.azul, zIndex: 41, background: "rgba(12,10,26,0.6)", padding: "6px 14px", borderRadius: 8 }}>
        ▶︎ SIMULACIÓN EN CÁMARA LENTA
      </div>
    </>
  );
};

/** Un pulso por segundo durante la cuenta (sin voces superpuestas). */
const TicCuenta: React.FC<{ ultimo: boolean }> = ({ ultimo }) => {
  const on = usarPista("efectos");
  if (!on) return null;
  return <Audio src={staticFile(`audio/godzilla/${ultimo ? "tic-final" : "tic"}.mp3`)} volume={0.55} />;
};

/** Marcador numerado sobre el escenario (sin color de acierto antes de la cuenta). */
export const Pin: React.FC<{ n: 1 | 2 | 3; x: number; y: number; px: number; py: number; t: number; aparece: number; marca: number; valida: number }> = ({ n, x, y, px, py, t, aparece, marca, valida }) => {
  if (t < aparece) return null;
  const p = rebote(t, aparece, 30, 12);
  const m = prog(t, marca, 10);
  const ok = n === valida;
  const fondo = m > 0.5 ? (ok ? C.verde : "#5A5262") : AV[n].chaqueta;
  return (
    <g opacity={m > 0.5 && !ok ? 0.85 : 1}>
      <line x1={x} y1={y} x2={px} y2={py} stroke="#FFF8EE" strokeWidth={4} strokeDasharray="8 6" opacity={p} />
      <circle cx={px} cy={py} r={9} fill="#FFF8EE" stroke={C.tinta} strokeWidth={3} opacity={p} />
      <g transform={`translate(${x},${y}) scale(${p})`}>
        <circle r={40} fill={fondo} stroke="#FFF8EE" strokeWidth={5} />
        <text y={19} textAnchor="middle" fontFamily={F_ROTULO} fontWeight={900} fontSize={54} fill="#FFF8EE">
          {n}
        </text>
        {m > 0.5 && !ok ? <path d="M-28,-28 L28,28 M28,-28 L-28,28" stroke={C.rojo} strokeWidth={9} strokeLinecap="round" /> : null}
        {m > 0.5 && ok ? <circle r={50} fill="none" stroke={C.verde} strokeWidth={5} opacity={0.8} /> : null}
      </g>
    </g>
  );
};

/** Panel de detalle (acercamiento identificado) para leer a los avatares a buen tamaño. */
export const Detalle: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  titulo: string;
  desde: number;
  hasta?: number;
  vista: string; // viewBox del SVG interior
  children: React.ReactNode;
  color?: string;
}> = ({ x, y, w, h, titulo, desde, hasta = 1e9, vista, children, color = "#FFF8EE" }) => {
  const f = useCurrentFrame();
  if (f < desde || f > hasta + 12) return null;
  const p = Math.min(prog(f, desde, 12), 1 - prog(f, hasta, 12));
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        borderRadius: 14,
        overflow: "hidden",
        border: `5px solid ${color}`,
        boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
        opacity: p,
        transform: `scale(${0.92 + 0.08 * p})`,
        zIndex: 35,
        background: "#000",
      }}
    >
      <svg width={w - 10} height={h - 10} viewBox={vista} preserveAspectRatio="xMidYMid slice" style={{ display: "block" }}>
        {children}
      </svg>
      <div style={{ position: "absolute", left: 0, top: 0, fontFamily: F_ROTULO, fontWeight: 800, fontSize: 24, letterSpacing: 2, color: C.tinta, background: color, padding: "4px 12px", borderBottomRightRadius: 10 }}>{titulo}</div>
    </div>
  );
};

/** Hook común de cada ronda: tiempos de aparición de tarjetas y marca de resultado. */
export const useHudRonda = (ronda: number) => {
  const r = useRonda(ronda);
  const aparece: [number, number, number] = [r.cue("opciones", "uno"), r.cue("opciones", "dos"), r.cue("opciones", "tres")];
  const marca = r.rev + 10; // justo cuando la voz dice "¡El …!"
  return { ...r, aparece, marca };
};

/** Cámara: acercamiento suave hacia un punto + sacudida. */
export const Camara: React.FC<{ zoom?: number; cx?: number; cy?: number; dx?: number; dy?: number; children: React.ReactNode }> = ({ zoom = 1, cx = 960, cy = 540, dx = 0, dy = 0, children }) => (
  <g transform={`translate(${dx},${dy}) translate(${cx},${cy}) scale(${zoom}) translate(${-cx},${-cy})`}>{children}</g>
);
