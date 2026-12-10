/**
 * Interfaz del reto (texto de edición, nunca dentro de imágenes):
 * indicador de ronda y dificultad, contador ACIERTOS, cinco tarjetas de opciones,
 * cuenta regresiva de 5 s con "¡ELIGE!" y tic-tac (música en silencio),
 * etiquetas de cámara lenta de cada opción y el sello "✓ SOBREVIVES".
 * Márgenes seguros ≥ 5 % (96 × 54 px).
 */
import React, { createContext, useContext } from "react";
import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { F_ROTULO, F_TEXTO, UI, clampI, prog, rebote } from "./estilo";
import { CUENTA_F } from "./tiempo";

export type Pista = "mezcla" | "voz" | "musica" | "efectos";
export const PistaContext = createContext<Pista>("mezcla");
export const usarPista = (tipo: "voz" | "musica" | "efectos") => {
  const p = useContext(PistaContext);
  return p === "mezcla" || p === tipo;
};

/** Efecto de sonido original (scripts/generar-audio-kaiju.py) en un fotograma local. */
export const Efecto: React.FC<{ archivo: string; en: number; vol?: number; dur?: number; velocidad?: number }> = ({ archivo, en, vol = 0.5, dur = 120, velocidad = 1 }) => {
  const on = usarPista("efectos");
  if (!on || !(en >= 0) || !Number.isFinite(en) || !(dur >= 1)) return null;
  return (
    <Sequence from={Math.round(en)} durationInFrames={Math.round(dur)} layout="none">
      <Audio src={staticFile(`audio/kaiju/${archivo}.mp3`)} volume={vol} playbackRate={velocidad} />
    </Sequence>
  );
};

const MX = 96;
export const COLOR_OP = ["#E8553E", "#2E8BE6", "#E2B11E", "#2FB37A", "#A25BE0", "#E0559A"];

export const Indicador: React.FC<{ ronda: number; dificultad: string }> = ({ ronda, dificultad }) => {
  const col = dificultad === "FÁCIL" ? UI.verde : dificultad === "MEDIA" ? UI.oro : UI.rojo;
  return (
    <div
      style={{
        position: "absolute",
        left: MX,
        top: 16,
        fontFamily: F_ROTULO,
        fontWeight: 900,
        fontSize: 28,
        letterSpacing: 3,
        color: UI.blanco,
        background: "rgba(10,8,18,0.66)",
        padding: "6px 16px",
        borderRadius: 8,
        zIndex: 40,
      }}
    >
      RONDA {ronda}/5 <span style={{ color: col }}>· {dificultad}</span>
    </div>
  );
};

/**
 * Contador de aciertos. El video no sabe qué eligió cada espectador: cada ronda
 * suma el punto del que acertó ("+1 si elegiste el 4") y el marcador avanza.
 */
export const Aciertos: React.FC<{ hechos: number; suma?: { en: number; n: number } | null }> = ({ hechos, suma }) => {
  const f = useCurrentFrame();
  const p = suma ? prog(f, suma.en, 10) : 0;
  const total = hechos + (suma && f >= suma.en ? 1 : 0);
  const pulso = suma ? interpolate(f - suma.en, [0, 6, 18], [1.25, 1.1, 1], clampI) : 1;
  return (
    <div style={{ position: "absolute", right: MX, top: 16, zIndex: 42, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8 }}>
      <div
        style={{
          fontFamily: F_ROTULO,
          fontWeight: 900,
          fontSize: 30,
          letterSpacing: 2,
          color: UI.blanco,
          background: "rgba(10,8,18,0.72)",
          padding: "6px 16px",
          borderRadius: 8,
          display: "flex",
          alignItems: "center",
          gap: 14,
          transform: `scale(${pulso})`,
          transformOrigin: "right center",
          border: p > 0 && p < 1 ? `3px solid ${UI.verde}` : "3px solid transparent",
        }}
      >
        ACIERTOS <span style={{ color: UI.oro, fontSize: 36 }}>{total}/5</span>
        <span style={{ display: "flex", gap: 6 }}>
          {[0, 1, 2, 3, 4].map((i) => (
            <span key={i} style={{ width: 14, height: 14, borderRadius: 7, background: i < total ? UI.verde : "rgba(255,255,255,0.22)" }} />
          ))}
        </span>
      </div>
      {suma && f >= suma.en ? (
        <div
          style={{
            fontFamily: F_ROTULO,
            fontWeight: 800,
            fontSize: 26,
            color: "#fff",
            background: UI.verde,
            padding: "4px 12px",
            borderRadius: 8,
            opacity: Math.min(1, p * 2),
            transform: `translateY(${(1 - p) * -12}px)`,
          }}
        >
          +1 si elegiste el {suma.n}
        </div>
      ) : null}
    </div>
  );
};

export type Opcion = { n: number; etiqueta: string };

/**
 * Tarjetas fijas (cinco o seis). Cada una aparece cuando la voz dice su número; durante
 * la revelación se marca ✗ (con texto) cuando llega su turno y la válida ✓.
 */
export const Tarjetas: React.FC<{ opciones: Opcion[]; aparece: number[]; marcas: Record<number, number>; valida: number; sale: number }> = ({ opciones, aparece, marcas, valida, sale }) => {
  const f = useCurrentFrame();
  const fuera = prog(f, sale, 14);
  if (f < aparece[0] - 2 || fuera >= 1) return null;
  const gap = 16;
  const N = opciones.length;
  const ancho = (1920 - 2 * MX - (N - 1) * gap) / N;
  return (
    <div style={{ position: "absolute", left: MX, top: 70, display: "flex", gap, zIndex: 40, transform: `translateY(${-fuera * 220}px)` }}>
      {opciones.map((o, i) => {
        if (f < aparece[i]) return <div key={o.n} style={{ width: ancho }} />;
        const p = rebote(f, aparece[i], 30, 13);
        const mk = marcas[o.n] ?? 1e9;
        const m = prog(f, mk, 8);
        const ok = o.n === valida;
        const marcado = m > 0.5;
        return (
          <div
            key={o.n}
            style={{
              width: ancho,
              height: 104,
              boxSizing: "border-box",
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "0 12px",
              borderRadius: 14,
              background: marcado ? (ok ? "rgba(12,74,44,0.94)" : "rgba(28,24,36,0.9)") : UI.panel,
              border: `4px solid ${marcado ? (ok ? UI.verde : "#6E6676") : "rgba(255,248,238,0.85)"}`,
              transform: `scale(${0.6 + 0.4 * p})`,
              opacity: Math.min(1, p * 1.4) * (marcado && !ok ? 0.8 : 1),
              position: "relative",
              boxShadow: marcado && ok ? `0 0 ${24 * m}px rgba(47,212,122,0.85)` : "0 6px 16px rgba(0,0,0,0.4)",
            }}
          >
            <div
              style={{
                width: N > 5 ? 56 : 66,
                height: N > 5 ? 56 : 66,
                flex: "none",
                borderRadius: 33,
                background: COLOR_OP[i],
                border: "4px solid #FFF8EE",
                boxSizing: "border-box",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: F_ROTULO,
                fontWeight: 900,
                fontSize: 42,
                color: "#FFF8EE",
                textShadow: "0 2px 0 rgba(0,0,0,0.35)",
              }}
            >
              {o.n}
            </div>
            <div style={{ fontFamily: F_ROTULO, fontWeight: 900, fontSize: N > 5 ? 22 : o.etiqueta.length > 18 ? 23 : 27, lineHeight: 1.05, color: UI.blanco, textTransform: "uppercase", textDecoration: marcado && !ok ? "line-through" : undefined, textDecorationThickness: 3 }}>
              {o.etiqueta}
            </div>
            {m > 0 ? (
              <div
                style={{
                  position: "absolute",
                  right: 8,
                  bottom: -18,
                  transform: `scale(${m})`,
                  fontFamily: F_ROTULO,
                  fontWeight: 900,
                  fontSize: 22,
                  padding: "3px 10px",
                  borderRadius: 7,
                  color: "#fff",
                  background: ok ? UI.verde : UI.rojo,
                }}
              >
                {ok ? "✓ SOBREVIVES" : "✗ NO"}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};

/** Cuenta regresiva de 5 s reales: anillo, número grande, "¡ELIGE!" y tic-tac (sin música). */
export const Cuenta: React.FC<{ desde: number }> = ({ desde }) => {
  const f = useCurrentFrame();
  const d = f - desde;
  const efectos = usarPista("efectos");
  if (d < 0 || d >= CUENTA_F) return null;
  const n = 5 - Math.floor(d / 30);
  const dentro = d % 30;
  const pulso = interpolate(dentro, [0, 6, 30], [1.2, 1, 1], clampI);
  const resto = 1 - d / CUENTA_F;
  const R = 84;
  const L = 2 * Math.PI * R;
  const elige = interpolate(d, [0, 8], [1.4, 1], clampI);
  return (
    <>
      <div style={{ position: "absolute", right: MX, bottom: 150, width: 200, height: 200, zIndex: 41 }}>
        <svg width={200} height={200} viewBox="0 0 200 200">
          <circle cx={100} cy={100} r={96} fill="rgba(10,8,18,0.8)" />
          <circle cx={100} cy={100} r={R} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth={12} />
          <circle cx={100} cy={100} r={R} fill="none" stroke={n <= 2 ? "#FF6A3D" : UI.oro} strokeWidth={12} strokeDasharray={`${L * resto} ${L}`} transform="rotate(-90 100 100)" strokeLinecap="round" />
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F_ROTULO, fontWeight: 900, fontSize: 112, color: UI.blanco, transform: `scale(${pulso})` }}>{n}</div>
      </div>
      <div
        style={{
          position: "absolute",
          right: MX + 224,
          bottom: 210,
          fontFamily: F_ROTULO,
          fontWeight: 900,
          fontSize: 76,
          color: UI.blanco,
          textShadow: "0 4px 14px rgba(0,0,0,0.7)",
          zIndex: 41,
          transform: `scale(${elige})`,
          transformOrigin: "right center",
        }}
      >
        ¡ELIGE!
      </div>
      {efectos
        ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
            <Sequence key={i} from={desde + i * 15} durationInFrames={14} layout="none">
              <Audio src={staticFile(`audio/kaiju/${i === 9 ? "tic-final" : i % 2 === 0 ? "tic" : "tac"}.mp3`)} volume={i % 2 === 0 ? 0.6 : 0.42} />
            </Sequence>
          ))
        : null}
      <div style={{ position: "absolute", inset: 10, border: "3px solid rgba(255,210,122,0.5)", borderRadius: 14, zIndex: 39, pointerEvents: "none" }} />
    </>
  );
};

/** Etiqueta inferior de cada opción en la cámara lenta (✗ número · lugar — motivo). */
export const Veredicto: React.FC<{ n: number; idx: number; lugar: string; motivo: string; ok: boolean; desde: number; hasta: number }> = ({ n, idx, lugar, motivo, ok, desde, hasta }) => {
  const f = useCurrentFrame();
  if (f < desde || f > hasta) return null;
  const p = Math.min(prog(f, desde, 8), 1 - prog(f, hasta - 6, 6));
  return (
    <div
      style={{
        position: "absolute",
        left: MX,
        bottom: 150,
        zIndex: 41,
        display: "flex",
        alignItems: "stretch",
        transform: `translateX(${(1 - p) * -40}px)`,
        opacity: p,
        boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
        borderRadius: 12,
        overflow: "hidden",
      }}
    >
      <div style={{ background: ok ? UI.verde : UI.rojo, color: "#fff", fontFamily: F_ROTULO, fontWeight: 900, fontSize: 40, padding: "8px 18px", display: "flex", alignItems: "center", gap: 10 }}>
        {ok ? "✓" : "✗"}
        <span style={{ background: COLOR_OP[idx], borderRadius: 24, width: 48, height: 48, display: "inline-flex", alignItems: "center", justifyContent: "center", border: "3px solid #fff", fontSize: 30 }}>{n}</span>
      </div>
      <div style={{ background: "rgba(10,8,18,0.86)", padding: "8px 20px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <div style={{ fontFamily: F_ROTULO, fontWeight: 900, fontSize: 32, color: UI.blanco, textTransform: "uppercase", lineHeight: 1.05 }}>{lugar}</div>
        <div style={{ fontFamily: F_TEXTO, fontWeight: 700, fontSize: 24, color: ok ? "#9FF5C4" : "#FFB4A8", lineHeight: 1.2 }}>{motivo}</div>
      </div>
    </div>
  );
};

/** Sello grande "✓ SOBREVIVES" con la razón corta. */
export const Sobrevives: React.FC<{ desde: number; hasta: number; razon: string }> = ({ desde, hasta, razon }) => {
  const f = useCurrentFrame();
  if (f < desde || f > hasta) return null;
  const p = rebote(f, desde, 30, 10);
  const o = 1 - prog(f, hasta - 8, 8);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 230, display: "flex", flexDirection: "column", alignItems: "center", zIndex: 43, opacity: o }}>
      <div
        style={{
          fontFamily: F_ROTULO,
          fontWeight: 900,
          fontSize: 96,
          color: "#fff",
          background: UI.verde,
          padding: "6px 40px",
          borderRadius: 18,
          border: "6px solid #fff",
          transform: `scale(${0.5 + 0.5 * p}) rotate(${-3 * (1 - p)}deg)`,
          boxShadow: "0 12px 40px rgba(0,0,0,0.5), 0 0 40px rgba(47,212,122,0.6)",
          letterSpacing: 2,
        }}
      >
        ✓ SOBREVIVES
      </div>
      <div style={{ marginTop: 14, fontFamily: F_TEXTO, fontWeight: 700, fontSize: 34, color: UI.blanco, background: "rgba(10,8,18,0.8)", padding: "8px 22px", borderRadius: 10, opacity: prog(f, desde + 8, 10) }}>{razon}</div>
    </div>
  );
};

/** Rótulo "CÁMARA LENTA" durante la revelación. */
export const CamaraLenta: React.FC<{ desde: number; hasta: number }> = ({ desde, hasta }) => {
  const f = useCurrentFrame();
  if (f < desde || f > hasta) return null;
  const parpadeo = Math.floor((f - desde) / 15) % 2 === 0;
  return (
    <div style={{ position: "absolute", left: MX, top: 196, zIndex: 41, fontFamily: F_ROTULO, fontWeight: 900, fontSize: 26, letterSpacing: 3, color: UI.blanco, background: "rgba(10,8,18,0.66)", padding: "5px 14px", borderRadius: 8 }}>
      <span style={{ color: parpadeo ? UI.rojo : "transparent" }}>●</span> CÁMARA LENTA
    </div>
  );
};

/** Rótulo de gancho entre rondas (“La siguiente ronda engaña a casi todos…”). */
export const Gancho: React.FC<{ texto: string; desde: number; hasta: number }> = ({ texto, desde, hasta }) => {
  const f = useCurrentFrame();
  if (f < desde || f > hasta) return null;
  const p = Math.min(prog(f, desde, 10), 1 - prog(f, hasta - 8, 8));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 420, display: "flex", justifyContent: "center", zIndex: 42, opacity: p }}>
      <div style={{ fontFamily: F_ROTULO, fontWeight: 900, fontSize: 64, color: UI.oro, textShadow: "0 4px 18px rgba(0,0,0,0.85)", textAlign: "center", maxWidth: 1500, transform: `scale(${0.94 + 0.06 * p})` }}>{texto}</div>
    </div>
  );
};

/** Marcador numerado sobre el escenario (en coordenadas de la escena). */
export const Pin: React.FC<{ n: number; idx: number; x: number; y: number; px: number; py: number; f: number; aparece: number; marca: number; valida: number; zoom?: number }> = ({ n, idx, x, y, px, py, f, aparece, marca, valida, zoom = 1 }) => {
  if (f < aparece) return null;
  const p = rebote(f, aparece, 30, 12);
  const m = prog(f, marca, 8);
  const ok = n === valida;
  const fondo = m > 0.5 ? (ok ? UI.verde : "#4E4656") : COLOR_OP[idx];
  const k = 1 / zoom;
  return (
    <g opacity={m > 0.5 && !ok ? 0.85 : 1}>
      <line x1={x} y1={y} x2={px} y2={py} stroke="#FFF8EE" strokeWidth={4 * k} strokeDasharray={`${8 * k} ${6 * k}`} opacity={p} />
      <circle cx={px} cy={py} r={8 * k} fill="#FFF8EE" stroke="#0E0C16" strokeWidth={3 * k} opacity={p} />
      <g transform={`translate(${x},${y}) scale(${p * k})`}>
        <circle r={34} fill={fondo} stroke="#FFF8EE" strokeWidth={5} />
        <text y={16} textAnchor="middle" fontFamily={F_ROTULO} fontWeight={900} fontSize={46} fill="#FFF8EE">
          {n}
        </text>
        {m > 0.5 && !ok ? <path d="M-22,-22 L22,22 M22,-22 L-22,22" stroke={UI.rojo} strokeWidth={8} strokeLinecap="round" /> : null}
      </g>
    </g>
  );
};

/** Marca "TÚ" sobre el protagonista. */
export const MarcaTu: React.FC<{ x: number; y: number; f: number; zoom?: number; color?: string }> = ({ x, y, f, zoom = 1, color = UI.oro }) => {
  const k = 1 / zoom;
  const b = Math.sin(f / 6) * 4;
  return (
    <g transform={`translate(${x},${y + b * k}) scale(${k})`}>
      <path d="M0,0 L-12,-18 L12,-18 Z" fill={color} />
      <rect x={-30} y={-54} width={60} height={36} rx={8} fill={color} />
      <text y={-27} textAnchor="middle" fontFamily={F_ROTULO} fontWeight={900} fontSize={26} fill="#0E0C16">
        TÚ
      </text>
    </g>
  );
};
