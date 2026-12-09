/**
 * GANCHO (0–8 s): plano bajo a ras de calle; un PIE gigante cae hacia la cámara.
 * Impacto con sacudida, polvo, cristales y coches que rebotan. Contador ACIERTOS 0/5.
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { Aciertos, Efecto } from "./Hud";
import { PieFrente } from "./Kaiju";
import { Escombros, Grieta, Pajaros, Papeles, Polvo } from "./Mundo";
import { F_ROTULO, PAL, UI, azar, interp, mezclar, prog, rebote, sacudida } from "./estilo";
import { useRonda } from "./tiempo";

const pal = PAL[1];
const HZ = 520;
const IMPACTO = 66;

const Fachadas: React.FC<{ lado: number; vibra: number; t: number }> = ({ lado, vibra, t }) => {
  const r = azar(lado > 0 ? 5 : 9);
  return (
    <g transform={lado < 0 ? "translate(1920,0) scale(-1,1)" : undefined}>
      {[0, 1, 2, 3].map((i) => {
        const x0 = 520 - i * 150;
        const x1 = x0 - 150;
        const top0 = HZ - 260 - i * 160;
        const top1 = HZ - 420 - i * 180;
        const base0 = HZ + 30 + i * 60;
        const base1 = HZ + 90 + i * 80;
        const c = mezclar(pal.edificio, "#000000", 0.1 * (3 - i));
        const dx = Math.sin(t * 2 + i) * vibra * 3;
        return (
          <g key={i} transform={`translate(${dx},0)`}>
            <path d={`M${x0},${top0} L${x1},${top1} L${x1},${base1} L${x0},${base0} Z`} fill={c} />
            {Array.from({ length: 8 }).map((_, k) => {
              const u = (k + 0.5) / 8;
              const yA = top0 + (base0 - top0) * u;
              const yB = top1 + (base1 - top1) * u;
              const on = r() < 0.5;
              return <path key={k} d={`M${x0 - 20},${yA} L${x1 + 30},${yB} L${x1 + 30},${yB + 22} L${x0 - 20},${yA + 14} Z`} fill={on ? pal.ventana : pal.edificioOsc} opacity={on ? 0.8 : 1} />;
            })}
          </g>
        );
      })}
    </g>
  );
};

const CocheFrente: React.FC<{ x: number; y: number; s: number; c: string; salto: number; giro: number }> = ({ x, y, s, c, salto, giro }) => (
  <g>
    <ellipse cx={x} cy={y + 4 * s} rx={80 * s * (1 - Math.min(0.5, salto / 300))} ry={10 * s} fill="#000" opacity={0.4} />
    <g transform={`translate(${x},${y - salto}) rotate(${giro}) scale(${s})`}>
      <path d="M-80,-10 L-74,-60 Q-70,-70 -50,-72 L-36,-110 Q-30,-118 -16,-118 L16,-118 Q30,-118 36,-110 L50,-72 Q70,-70 74,-60 L80,-10 Z" fill={c} />
      <path d="M-30,-106 L30,-106 L44,-74 L-44,-74 Z" fill="#1C2A36" />
      <rect x={-70} y={-56} width={24} height={12} rx={4} fill="#FFF6C8" />
      <rect x={46} y={-56} width={24} height={12} rx={4} fill="#FFF6C8" />
      <rect x={-34} y={-46} width={68} height={16} fill="#2A2A30" />
      <rect x={-82} y={-14} width={26} height={18} rx={4} fill="#121216" />
      <rect x={56} y={-14} width={26} height={18} rx={4} fill="#121216" />
    </g>
  </g>
);

export const Gancho0: React.FC = () => {
  const f = useCurrentFrame();
  const r = useRonda(0);
  const caida = interpolate(f, [12, IMPACTO], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.quad) });
  const s = 0.22 + 0.86 * caida;
  const y = -900 + (860 + 900) * caida;
  const imp = f >= IMPACTO;
  const d = f - IMPACTO;
  const sh = sacudida(f, IMPACTO, 46, 34);
  const sh2 = sacudida(f, IMPACTO + 18, 14, 14);
  const vibra = imp ? Math.max(0, 1 - d / 40) : f > 10 ? 0.3 : 0;
  const pre = f < IMPACTO ? Math.sin(f * 1.7) * caida * 4 : 0;
  const titulo = rebote(f, IMPACTO + 34, 30, 11);
  const zoomFinal = interp(f, [IMPACTO + 20, r.fin], [1, 0.94]);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <defs>
          <linearGradient id="g0-cielo" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={pal.cielo[0]} />
            <stop offset="0.7" stopColor={pal.cielo[1]} />
            <stop offset="1" stopColor={pal.cielo[2]} />
          </linearGradient>
          <linearGradient id="g0-suelo" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={mezclar(pal.suelo, "#FFB15C", 0.25)} />
            <stop offset="1" stopColor={mezclar(pal.suelo, "#000000", 0.35)} />
          </linearGradient>
        </defs>
        <g transform={`translate(${960 + sh.x + sh2.x + pre},${540 + sh.y + sh2.y}) scale(${zoomFinal}) translate(-960,-540)`}>
          <rect x={-200} y={-200} width={2320} height={HZ + 200} fill="url(#g0-cielo)" />
          <circle cx={960} cy={HZ - 30} r={70} fill={pal.sol} opacity={0.9} />
          <rect x={-200} y={HZ} width={2320} height={800} fill="url(#g0-suelo)" />
          {/* líneas de la calzada hacia el punto de fuga */}
          {[-1, 1].map((l) => (
            <path key={l} d={`M${960 + l * 40},${HZ} L${960 + l * 700},1300`} stroke="#E8DCC0" strokeWidth={6} opacity={0.5} />
          ))}
          {Array.from({ length: 6 }).map((_, i) => {
            const u = Math.pow((i + ((f * 0.02) % 1)) / 6, 2);
            const yy = HZ + u * 700;
            return <rect key={i} x={960 - 3 - u * 14} y={yy} width={6 + u * 28} height={8 + u * 70} fill="#E8DCC0" opacity={0.7} />;
          })}
          <Fachadas lado={1} vibra={vibra} t={f} />
          <Fachadas lado={-1} vibra={vibra} t={f} />
          <Pajaros t={f} t0={4} x={960} y={300} n={16} dir={1} />
          <Pajaros t={f} t0={8} x={900} y={340} n={10} dir={-1} semilla={8} />
          {/* sombra del pie que se agranda (PISTA visual desde el primer segundo) */}
          <ellipse cx={960} cy={900} rx={160 + 520 * caida} ry={30 + 100 * caida} fill="#14060C" opacity={imp ? 0.7 : 0.25 + 0.45 * caida} />
          <Grieta x={960} y={930} p={imp ? Math.min(1, d / 6) : 0} escala={3.4} semilla={4} />
          {/* coches a los lados: rebotan con el impacto */}
          {[
            [430, 900, 0.95, "#2E6FB8", 0],
            [1500, 880, 0.9, "#F2C230", 1],
            [250, 1000, 1.2, "#9A2A2A", 2],
            [1700, 990, 1.15, "#E8E4DC", 3],
          ].map(([x, yy, sc, c, i]) => {
            const dd = Math.max(0, d - 2 - (i as number));
            const salto = imp ? Math.max(0, 22 * dd - 1.2 * dd * dd) : 0;
            return <CocheFrente key={i as number} x={x as number} y={yy as number} s={sc as number} c={c as string} salto={salto} giro={salto > 0 ? ((i as number) % 2 ? 1 : -1) * dd * 1.5 : 0} />;
          })}
          {/* el pie: cae hacia la cámara y se clava en el asfalto */}
          <g transform={`translate(960,${imp ? 860 + Math.min(10, d * 2) : y}) scale(${imp ? 1.08 : s})`}>
            <PieFrente presion={imp ? Math.min(1, d / 5) : 0} luz={pal.luz} />
          </g>
          <Polvo t={f} t0={IMPACTO} x={960} y={960} ancho={2000} n={34} semilla={7} color="#C9A890" dur={170} />
          <Escombros t={f} t0={IMPACTO} x={960} y={900} suelo={1060} n={30} semilla={5} color="#5A5058" dispersion={700} tam={34} />
          <Escombros t={f} t0={IMPACTO + 4} x={300} y={200} suelo={1000} n={16} semilla={9} vidrio dispersion={200} tam={18} />
          <Escombros t={f} t0={IMPACTO + 6} x={1620} y={240} suelo={990} n={16} semilla={19} vidrio dispersion={200} tam={18} />
          <Papeles t={f} n={14} y0={500} y1={1000} viento={imp ? 12 : 4} />
        </g>
        {/* destello del impacto */}
        <rect x={0} y={0} width={1920} height={1080} fill="#FFE8C8" opacity={imp ? Math.max(0, 0.7 - d * 0.08) : 0} />
        <rect x={0} y={0} width={1920} height={1080} fill="#000" opacity={interp(f, [0, 10], [1, 0]) + interp(f, [r.fin - 8, r.fin], [0, 1])} />
      </svg>
      <Aciertos hechos={0} suma={null} />
      {f >= IMPACTO + 34 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 210, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${0.6 + 0.4 * titulo})`, opacity: Math.min(1, titulo * 1.5) }}>
          <div style={{ fontFamily: F_ROTULO, fontWeight: 900, fontSize: 104, color: UI.blanco, textShadow: "0 6px 0 #000, 0 0 40px rgba(255,120,40,0.7)", letterSpacing: 2, textAlign: "center", lineHeight: 1 }}>
            ¿SOBREVIVIRÍAS
            <br />
            <span style={{ color: UI.oro, fontSize: 132 }}>AL KAIJU?</span>
          </div>
          <div style={{ marginTop: 18, fontFamily: F_ROTULO, fontWeight: 800, fontSize: 36, color: UI.blanco, background: "rgba(10,8,18,0.75)", padding: "6px 20px", borderRadius: 10, opacity: prog(f, IMPACTO + 50, 10) }}>
            5 RONDAS · 5 OPCIONES · 5 SEGUNDOS
          </div>
        </div>
      ) : null}
      <Efecto archivo="temblor" en={0} vol={0.5} />
      <Efecto archivo="rugido" en={2} vol={0.55} dur={110} velocidad={0.9} />
      <Efecto archivo="silbido-caida" en={20} vol={0.5} dur={50} />
      <Efecto archivo="pisada" en={IMPACTO} vol={1} />
      <Efecto archivo="vidrio" en={IMPACTO + 4} vol={0.5} />
      <Efecto archivo="alarma-coche" en={IMPACTO + 12} vol={0.25} dur={r.fin - IMPACTO - 12} />
      <Efecto archivo="titulo" en={IMPACTO + 34} vol={0.5} />
    </AbsoluteFill>
  );
};
