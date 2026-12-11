/**
 * Personajes ORIGINALES del video "¿Qué pasaría si dejaras de dormir?":
 *  - Leo: niño de ~9 años con piyama azul y pelo despeinado (pies en y = 0).
 *  - Cerebrito: cerebro rosa con ojos grandes, bracitos y su barra de BATERÍA.
 * Todo en SVG; se dibujan dentro de un <svg> 1920×1080 con transform.
 */
import React from "react";
import { ik, P } from "../kaiju/estilo";
import { F_ROTULO } from "../kaiju/estilo";

export const PIEL = "#F4C49E";
export const PIEL_SOMBRA = "#DE9F78";
export const PIYAMA = "#4F86DB";
export const PIYAMA_OSC = "#3A68B8";
export const PIYAMA_CLARO = "#7FB0F0";
export const PELO = "#3E2617";
export const LINEA = "#2A1C2E";

export type Expr = "feliz" | "cansado" | "gruñon" | "confundido" | "aliviado" | "sorpresa" | "dormido" | "bostezo";

export type CaraProps = {
  f: number;
  expr?: Expr;
  parpado?: number; // 0 abierto … 1 cerrado
  ojeras?: number; // 0…1
  bostezo?: number; // 0…1 (abre la boca)
  mira?: [number, number]; // dirección de pupilas (−1…1)
  parpadeo?: boolean; // parpadeo automático
  semilla?: number;
};

const parpadeoAuto = (f: number, s = 0) => {
  const per = 96 + ((s * 37) % 40);
  const k = (f + s * 13) % per;
  return k < 3 ? [0.5, 1, 0.5][k] : 0;
};

/** Ojo con párpado superior que baja (cansancio) y pupila móvil. */
const Ojo: React.FC<{ x: number; y: number; rx: number; ry: number; parpado: number; mira: [number, number]; id: string; piel: string; ceja?: number }> = ({ x, y, rx, ry, parpado, mira, id, piel }) => {
  const p = Math.max(0, Math.min(1, parpado));
  const lidY = y - ry - 2 + p * (2 * ry + 4);
  return (
    <g>
      <defs>
        <clipPath id={id}>
          <ellipse cx={x} cy={y} rx={rx} ry={ry} />
        </clipPath>
      </defs>
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#FFFFFF" />
      <g clipPath={`url(#${id})`}>
        <circle cx={x + mira[0] * rx * 0.35} cy={y + 3 + mira[1] * ry * 0.3} r={rx * 0.62} fill="#4A2F22" />
        <circle cx={x + mira[0] * rx * 0.35} cy={y + 3 + mira[1] * ry * 0.3} r={rx * 0.34} fill="#120A0C" />
        <circle cx={x + mira[0] * rx * 0.35 - rx * 0.22} cy={y - 3 + mira[1] * ry * 0.3} r={rx * 0.17} fill="#FFFFFF" />
        <circle cx={x + mira[0] * rx * 0.35 + rx * 0.2} cy={y + 9 + mira[1] * ry * 0.3} r={rx * 0.08} fill="#FFFFFF" opacity={0.8} />
        {/* párpado */}
        <rect x={x - rx - 2} y={y - ry - 40} width={rx * 2 + 4} height={lidY - (y - ry - 40)} fill={piel} />
        {p > 0.02 ? <path d={`M ${x - rx - 2} ${lidY} Q ${x} ${lidY + 5} ${x + rx + 2} ${lidY}`} stroke={LINEA} strokeWidth={4} fill="none" /> : null}
      </g>
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="none" stroke={LINEA} strokeWidth={3.5} />
      {p > 0.92 ? <path d={`M ${x - rx} ${y + 2} Q ${x} ${y + 12} ${x + rx} ${y + 2}`} stroke={LINEA} strokeWidth={5} fill="none" strokeLinecap="round" /> : null}
    </g>
  );
};

/** Cabeza de Leo centrada en (0,0): r ≈ 92. */
export const CabezaLeo: React.FC<CaraProps & { uid: string }> = ({ f, expr = "feliz", parpado = 0, ojeras = 0, bostezo = 0, mira = [0, 0], parpadeo = true, semilla = 1, uid }) => {
  const dormido = expr === "dormido";
  const auto = parpadeo && !dormido ? parpadeoAuto(f, semilla) : 0;
  const pp = dormido ? 1 : Math.max(parpado, auto);
  const b = expr === "bostezo" ? Math.max(bostezo, 1) : bostezo;
  // cejas: [ángulo interior, altura]
  const cejas: Record<Expr, [number, number]> = {
    feliz: [-6, -2],
    cansado: [10, 4],
    gruñon: [-22, 6],
    confundido: [14, -6],
    aliviado: [8, 0],
    sorpresa: [-4, -12],
    dormido: [6, 4],
    bostezo: [16, -4],
  };
  const [ang, alto] = cejas[expr];
  const pelo = Math.sin(f / 9) * 2;
  return (
    <g>
      {/* orejas */}
      <ellipse cx={-92} cy={6} rx={17} ry={22} fill={PIEL} stroke={LINEA} strokeWidth={3.5} />
      <ellipse cx={92} cy={6} rx={17} ry={22} fill={PIEL} stroke={LINEA} strokeWidth={3.5} />
      <ellipse cx={-92} cy={6} rx={8} ry={12} fill={PIEL_SOMBRA} />
      <ellipse cx={92} cy={6} rx={8} ry={12} fill={PIEL_SOMBRA} />
      {/* pelo de atrás */}
      <path d="M -88 -10 Q -104 -70 -60 -96 Q 0 -128 62 -98 Q 104 -72 90 -12 Z" fill={PELO} />
      {/* cara */}
      <ellipse cx={0} cy={4} rx={92} ry={88} fill={PIEL} stroke={LINEA} strokeWidth={4} />
      <ellipse cx={0} cy={60} rx={60} ry={24} fill={PIEL_SOMBRA} opacity={0.18} />
      {/* pelo despeinado (flequillo con mechones) */}
      <path
        d={`M -90 -6 Q -96 -62 -58 -88 Q -20 -112 30 -104 Q 78 -96 92 -40 Q 96 -18 90 -4
           Q 76 -34 64 -40 Q 66 -22 54 -14 Q 48 -40 30 -48 Q 26 -26 10 -24 Q 8 -46 -14 -50
           Q -18 -30 -34 -26 Q -34 -46 -52 -44 Q -60 -24 -74 -22 Q -80 -14 -90 -6 Z`}
        fill={PELO}
        stroke={LINEA}
        strokeWidth={3.5}
        strokeLinejoin="round"
      />
      {/* remolinos sueltos */}
      <path d={`M 10 -104 Q ${18 + pelo} -138 ${44 + pelo} -136 Q ${30 + pelo} -124 26 -104`} fill={PELO} stroke={LINEA} strokeWidth={3} />
      <path d={`M -30 -104 Q ${-52 + pelo} -132 ${-70 + pelo} -122 Q ${-50 + pelo} -116 -44 -98`} fill={PELO} stroke={LINEA} strokeWidth={3} />
      <path d={`M 60 -92 Q ${92 + pelo} -110 ${100 + pelo} -88 Q ${86 + pelo} -94 74 -80`} fill={PELO} stroke={LINEA} strokeWidth={3} />
      <path d="M -40 -84 Q -10 -96 24 -88" stroke="#6A4430" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.7} />
      {/* ojeras */}
      {ojeras > 0.01 ? (
        <g opacity={Math.min(1, ojeras)}>
          <path d="M -60 32 Q -36 50 -12 32" stroke="#8C5A9C" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.75} />
          <path d="M 12 32 Q 36 50 60 32" stroke="#8C5A9C" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.75} />
          <ellipse cx={-36} cy={34} rx={24} ry={9} fill="#9B6AA8" opacity={0.35} />
          <ellipse cx={36} cy={34} rx={24} ry={9} fill="#9B6AA8" opacity={0.35} />
        </g>
      ) : null}
      {/* ojos */}
      <Ojo x={-36} y={2} rx={22} ry={27} parpado={pp} mira={mira} id={`${uid}-oi`} piel={PIEL} />
      <Ojo x={36} y={2} rx={22} ry={27} parpado={pp} mira={mira} id={`${uid}-od`} piel={PIEL} />
      {/* cejas */}
      <g transform={`translate(0 ${alto})`}>
        <path d={`M -58 -36 L -16 -36`} transform={`rotate(${ang} -16 -36)`} stroke={PELO} strokeWidth={8} strokeLinecap="round" />
        <path d={`M 16 -36 L 58 -36`} transform={`rotate(${-ang} 16 -36)`} stroke={PELO} strokeWidth={8} strokeLinecap="round" />
      </g>
      {/* nariz y mejillas */}
      <path d="M -6 26 Q 0 34 7 26" stroke={PIEL_SOMBRA} strokeWidth={5} fill="none" strokeLinecap="round" />
      <ellipse cx={-60} cy={42} rx={15} ry={9} fill="#F08C8C" opacity={expr === "gruñon" ? 0.55 : 0.4} />
      <ellipse cx={60} cy={42} rx={15} ry={9} fill="#F08C8C" opacity={expr === "gruñon" ? 0.55 : 0.4} />
      {/* boca */}
      <Boca expr={expr} b={b} f={f} />
    </g>
  );
};

const Boca: React.FC<{ expr: Expr; b: number; f: number }> = ({ expr, b, f }) => {
  const y = 54;
  if (b > 0.05) {
    const ry = 6 + 26 * b;
    const rx = 15 + 7 * b;
    return (
      <g>
        <ellipse cx={0} cy={y + ry * 0.4} rx={rx} ry={ry} fill="#5A1E2A" stroke={LINEA} strokeWidth={3.5} />
        <ellipse cx={0} cy={y + ry * 0.4 + ry * 0.55} rx={rx * 0.6} ry={ry * 0.32} fill="#E8737C" />
      </g>
    );
  }
  switch (expr) {
    case "feliz":
      return (
        <g>
          <path d={`M -28 ${y - 4} Q 0 ${y + 30} 28 ${y - 4} Z`} fill="#5A1E2A" stroke={LINEA} strokeWidth={3.5} strokeLinejoin="round" />
          <path d={`M -14 ${y + 12} Q 0 ${y + 4} 14 ${y + 12} Q 0 ${y + 22} -14 ${y + 12} Z`} fill="#E8737C" />
          <path d={`M -24 ${y - 2} L 24 ${y - 2}`} stroke="#FFFFFF" strokeWidth={5} />
        </g>
      );
    case "aliviado":
      return <path d={`M -24 ${y} Q 0 ${y + 18} 24 ${y}`} stroke={LINEA} strokeWidth={5} fill="none" strokeLinecap="round" />;
    case "cansado":
      return <path d={`M -20 ${y + 6} Q -6 ${y + 2} 2 ${y + 6} Q 12 ${y + 9} 20 ${y + 4}`} stroke={LINEA} strokeWidth={5} fill="none" strokeLinecap="round" />;
    case "gruñon":
      return <path d={`M -22 ${y + 12} Q 0 ${y - 6} 22 ${y + 12}`} stroke={LINEA} strokeWidth={5.5} fill="none" strokeLinecap="round" />;
    case "confundido":
      return <path d={`M -20 ${y + 8} Q -10 ${y} 0 ${y + 8} Q 10 ${y + 16} 20 ${y + 4}`} stroke={LINEA} strokeWidth={5} fill="none" strokeLinecap="round" />;
    case "sorpresa":
      return <ellipse cx={0} cy={y + 6} rx={11} ry={14} fill="#5A1E2A" stroke={LINEA} strokeWidth={3.5} />;
    case "dormido": {
      const r = 6 + 2 * Math.sin(f / 14);
      return <ellipse cx={0} cy={y + 6} rx={r * 0.9} ry={r} fill="#5A1E2A" stroke={LINEA} strokeWidth={3} />;
    }
    default:
      return null;
  }
};

export type Brazos = "lado" | "arriba" | "bostezo" | "frente" | "rascar" | "jarra" | "señala" | "saludo" | "zapato";

export type LeoProps = CaraProps & {
  x: number;
  y: number;
  escala?: number;
  dir?: 1 | -1; // hacia dónde mira el cuerpo
  paso?: number | null; // fase del ciclo de caminar (ciclos)
  brazos?: Brazos;
  cabeza?: number; // inclinación de la cabeza (grados)
  inclina?: number; // inclinación del cuerpo (grados, desde los pies)
  respira?: boolean;
  sombra?: boolean;
  sinPiernas?: boolean; // sentado detrás de un mueble
  uid: string;
};

/** Leo completo de pie; los pies en (x, y). Altura ≈ 420 × escala. */
export const Leo: React.FC<LeoProps> = (p) => {
  const { f, x, y, escala = 1, dir = 1, paso = null, brazos = "lado", cabeza = 0, inclina = 0, respira = true, sombra = true, sinPiernas = false, uid } = p;
  const camina = paso !== null;
  const fase = camina ? paso! * Math.PI * 2 : 0;
  const bob = camina ? -Math.abs(Math.sin(fase)) * 7 : respira ? Math.sin(f / 22) * 2 : 0;
  const hombroY = -226 + bob;
  const cadera = -116 + bob;
  // piernas (IK)
  const pie = (lado: number): P => {
    if (!camina) return [lado * 27, -14];
    const s = Math.sin(fase + (lado > 0 ? Math.PI : 0));
    return [lado * 27 + dir * s * 16, -14 - Math.max(0, s) * 26];
  };
  const pierna = (lado: number) => {
    const h: P = [lado * 26, cadera];
    const pi = pie(lado);
    // vista frontal: al levantar el pie la rodilla viene hacia la cámara (pierna más corta y recta)
    const rod: P = [(h[0] + pi[0]) / 2 + lado * 2, (h[1] + pi[1]) / 2];
    return { h, pi, rod };
  };
  // manos según pose
  const swing = camina ? Math.sin(fase) * 18 : Math.sin(f / 26) * 3;
  const manos: Record<Brazos, [P, P]> = {
    lado: [
      [-76, -126 + bob - swing],
      [76, -126 + bob + swing],
    ],
    arriba: [
      [-92, -392 + Math.sin(f / 10) * 4],
      [92, -392 - Math.sin(f / 10) * 4],
    ],
    bostezo: [
      [-26, -262 + bob],
      [78, -128 + bob],
    ],
    frente: [
      [-66, -132 + bob],
      [66, -132 + bob],
    ],
    rascar: [
      [-76, -126 + bob],
      [62, -380 + Math.sin(f / 3) * 6],
    ],
    jarra: [
      [-58, -118 + bob],
      [58, -118 + bob],
    ],
    señala: [
      [-76, -126 + bob],
      [140, -250 + bob],
    ],
    saludo: [
      [-76, -126 + bob],
      [104 + Math.sin(f / 4) * 22, -352 + bob],
    ],
    zapato: [
      [-76, -126 + bob],
      [104, -196 + bob],
    ],
  };
  const [mi, md] = manos[brazos];
  const brazo = (lado: number, m: P) => {
    const h: P = [lado * 54, hombroY + 8];
    const c = ik(h, m, 52, 52, lado > 0 ? -1 : 1);
    return { h, c, m };
  };
  const bi = brazo(-1, mi);
  const bd = brazo(1, md);
  const pI = pierna(-1);
  const pD = pierna(1);
  const sw = 34;
  const Pierna = ({ q }: { q: ReturnType<typeof pierna> }) => (
    <g>
      <path d={`M ${q.h[0]} ${q.h[1]} L ${q.rod[0]} ${q.rod[1]} L ${q.pi[0]} ${q.pi[1] - 6}`} stroke={LINEA} strokeWidth={sw + 7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M ${q.h[0]} ${q.h[1]} L ${q.rod[0]} ${q.rod[1]} L ${q.pi[0]} ${q.pi[1] - 6}`} stroke={PIYAMA} strokeWidth={sw} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M ${q.pi[0] - 16} ${q.pi[1] - 14} L ${q.pi[0] + 16} ${q.pi[1] - 14}`} stroke={PIYAMA_CLARO} strokeWidth={6} strokeLinecap="round" />
      {/* pantufla */}
      <ellipse cx={q.pi[0] + dir * 4} cy={q.pi[1]} rx={31} ry={15} fill="#E85D75" stroke={LINEA} strokeWidth={3.5} />
      <ellipse cx={q.pi[0] + dir * 12} cy={q.pi[1] - 5} rx={10} ry={6} fill="#FFB3C0" />
    </g>
  );
  const Brazo = ({ q }: { q: ReturnType<typeof brazo> }) => (
    <g>
      <path d={`M ${q.h[0]} ${q.h[1]} L ${q.c[0]} ${q.c[1]} L ${q.m[0]} ${q.m[1]}`} stroke={LINEA} strokeWidth={31} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M ${q.h[0]} ${q.h[1]} L ${q.c[0]} ${q.c[1]} L ${q.m[0]} ${q.m[1]}`} stroke={PIYAMA} strokeWidth={24} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={q.m[0]} cy={q.m[1]} r={15} fill={PIEL} stroke={LINEA} strokeWidth={3.5} />
    </g>
  );
  const cabY = hombroY - 92;
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      {sombra ? <ellipse cx={0} cy={0} rx={camina ? 74 : 80} ry={13} fill="rgba(20,10,30,0.28)" /> : null}
      <g transform={`rotate(${inclina} 0 0) scale(${dir} 1)`}>
        {!sinPiernas ? (
          <>
            <Pierna q={pI} />
            <Pierna q={pD} />
          </>
        ) : null}
        {/* torso */}
        <path
          d={`M -56 ${hombroY} Q -66 ${hombroY + 4} -64 ${hombroY + 40} L -58 ${cadera + 6} Q 0 ${cadera + 20} 58 ${cadera + 6} L 64 ${hombroY + 40} Q 66 ${hombroY + 4} 56 ${hombroY} Q 0 ${hombroY - 14} -56 ${hombroY} Z`}
          fill={PIYAMA}
          stroke={LINEA}
          strokeWidth={4}
        />
        {/* estampado: lunitas y estrellas */}
        {[
          [-30, 50],
          [26, 76],
          [-14, 96],
          [34, 30],
        ].map(([sx, sy], i) => (
          <path
            key={i}
            d={i % 2 ? "M 0 -7 L 2 -2 L 7 -2 L 3 1 L 5 7 L 0 3 L -5 7 L -3 1 L -7 -2 L -2 -2 Z" : "M 4 -7 A 7 7 0 1 0 4 7 A 5 5 0 1 1 4 -7 Z"}
            transform={`translate(${sx} ${hombroY + sy}) scale(1.4)`}
            fill="#FFE27A"
            opacity={0.85}
          />
        ))}
        <path d={`M -58 ${cadera + 2} Q 0 ${cadera + 16} 58 ${cadera + 2}`} stroke={PIYAMA_OSC} strokeWidth={7} fill="none" />
        {/* cuello de la piyama */}
        <path d={`M -30 ${hombroY - 6} L 0 ${hombroY + 26} L 30 ${hombroY - 6}`} stroke={PIYAMA_CLARO} strokeWidth={10} fill="none" strokeLinejoin="round" />
        {[0, 1, 2].map((k) => (
          <circle key={k} cx={0} cy={hombroY + 42 + k * 24} r={5} fill="#FFFFFF" stroke={LINEA} strokeWidth={2} />
        ))}
        <Brazo q={bi} />
        <Brazo q={bd} />
        {/* cabeza */}
        <g transform={`translate(0 ${cabY}) rotate(${cabeza} 0 80)`}>
          <g transform={`scale(${dir} 1)`}>
            <CabezaLeo {...p} uid={uid} />
          </g>
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- Cerebrito

export type ExprC = "feliz" | "cansado" | "mareado" | "dormido" | "sorpresa" | "orgullo";

const contornoCerebro = (() => {
  const pts: string[] = [];
  const N = 120;
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2;
    const lob = 1 + 0.055 * Math.abs(Math.sin(a * 5.5)) + 0.02 * Math.cos(a * 11);
    const rx = 92 * lob;
    const ry = (a > 0 && a < Math.PI ? 66 : 74) * lob;
    pts.push(`${(Math.cos(a) * rx).toFixed(1)} ${(Math.sin(a) * ry - 4).toFixed(1)}`);
  }
  return `M ${pts.join(" L ")} Z`;
})();

/** Barra de BATERÍA (verde > 50 %, amarilla > 20 %, roja; parpadea en ≤ 12 %). */
export const Bateria: React.FC<{ nivel: number; f: number; x?: number; y?: number; escala?: number; etiqueta?: boolean }> = ({ nivel, f, x = 0, y = 0, escala = 1, etiqueta = true }) => {
  const n = Math.max(0, Math.min(100, nivel));
  const col = n > 50 ? "#39D26E" : n > 20 ? "#FFC83D" : "#FF4B4B";
  const parpadea = n <= 12 && Math.floor(f / 8) % 2 === 0;
  const W = 150;
  const H = 46;
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      {etiqueta ? (
        <text x={0} y={-H / 2 - 10} textAnchor="middle" fontFamily={F_ROTULO} fontWeight={900} fontSize={22} fill="#FFFFFF" stroke={LINEA} strokeWidth={5} paintOrder="stroke" letterSpacing={2}>
          BATERÍA {Math.round(n)}%
        </text>
      ) : null}
      <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={12} fill="#1B1626" stroke="#FFFFFF" strokeWidth={5} />
      <rect x={W / 2 + 3} y={-11} width={11} height={22} rx={4} fill="#FFFFFF" />
      <rect x={-W / 2 + 7} y={-H / 2 + 7} width={Math.max(0, (W - 14) * (n / 100))} height={H - 14} rx={6} fill={col} opacity={parpadea ? 0.25 : 1} />
      <rect x={-W / 2 + 7} y={-H / 2 + 7} width={Math.max(0, (W - 14) * (n / 100))} height={(H - 14) * 0.35} rx={5} fill="#FFFFFF" opacity={parpadea ? 0.1 : 0.3} />
    </g>
  );
};

export type CerebritoProps = {
  f: number;
  x: number;
  y: number;
  escala?: number;
  expr?: ExprC;
  bateria?: number | null;
  brazos?: "lado" | "saludo" | "arriba" | "señala" | "flex";
  gira?: number; // grados (mareado)
  uid: string;
};

/** Cerebrito: centro del cerebro en (x, y), ~190 de ancho. */
export const Cerebrito: React.FC<CerebritoProps> = ({ f, x, y, escala = 1, expr = "feliz", bateria = null, brazos = "lado", gira = 0, uid }) => {
  const flota = Math.sin(f / 16) * 6;
  const squash = 1 + Math.sin(f / 8) * 0.015;
  const pp = expr === "dormido" ? 1 : expr === "cansado" ? 0.45 : Math.max(0, parpadeoAuto(f, 3));
  const ola = Math.sin(f / 4) * 22;
  const manos: Record<string, [P, P]> = {
    lado: [
      [-118, 46],
      [118, 46],
    ],
    saludo: [
      [-118, 46],
      [128, -40 + ola * 0.3],
    ],
    arriba: [
      [-124, -48],
      [124, -48],
    ],
    señala: [
      [-118, 46],
      [160, 0],
    ],
    flex: [
      [-128, -20],
      [128, -20],
    ],
  };
  const [mi, md] = manos[brazos];
  const Brazo = ({ h, m }: { h: P; m: P }) => (
    <g>
      <path d={`M ${h[0]} ${h[1]} Q ${(h[0] + m[0]) / 2} ${Math.max(h[1], m[1]) + 14} ${m[0]} ${m[1]}`} stroke="#C94C82" strokeWidth={13} fill="none" strokeLinecap="round" />
      <path d={`M ${h[0]} ${h[1]} Q ${(h[0] + m[0]) / 2} ${Math.max(h[1], m[1]) + 14} ${m[0]} ${m[1]}`} stroke="#FF9EC4" strokeWidth={8} fill="none" strokeLinecap="round" />
      <circle cx={m[0]} cy={m[1]} r={13} fill="#FFB8D4" stroke="#C94C82" strokeWidth={3.5} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y + flota}) scale(${escala})`}>
      <ellipse cx={0} cy={112 - flota} rx={70} ry={10} fill="rgba(20,10,30,0.22)" />
      {bateria !== null ? <Bateria nivel={bateria} f={f} y={-128} /> : null}
      <g transform={`rotate(${gira}) scale(${squash} ${2 - squash})`}>
        {/* piecitos */}
        <ellipse cx={-30} cy={84} rx={18} ry={10} fill="#FF9EC4" stroke="#C94C82" strokeWidth={3.5} />
        <ellipse cx={30} cy={84} rx={18} ry={10} fill="#FF9EC4" stroke="#C94C82" strokeWidth={3.5} />
        <path d="M -24 62 L -28 80 M 24 62 L 28 80" stroke="#C94C82" strokeWidth={8} strokeLinecap="round" />
        <Brazo h={[-86, 18]} m={mi} />
        <Brazo h={[86, 18]} m={md} />
        {/* cuerpo-cerebro */}
        <path d={contornoCerebro} fill="#FF9EC4" stroke="#C94C82" strokeWidth={6} strokeLinejoin="round" />
        <path d="M -70 -40 Q -40 -70 0 -66 Q 40 -70 70 -40" stroke="#FFC4DC" strokeWidth={12} fill="none" strokeLinecap="round" opacity={0.7} />
        {/* surcos */}
        <path d="M 0 -76 Q -8 -58 2 -44 Q 10 -32 0 -22" stroke="#D45B92" strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d="M -70 -14 Q -56 -30 -44 -18 Q -34 -8 -22 -24" stroke="#D45B92" strokeWidth={4.5} fill="none" strokeLinecap="round" />
        <path d="M 70 -14 Q 56 -30 44 -18 Q 34 -8 22 -24" stroke="#D45B92" strokeWidth={4.5} fill="none" strokeLinecap="round" />
        <path d="M -52 -54 Q -38 -44 -48 -32" stroke="#D45B92" strokeWidth={4} fill="none" strokeLinecap="round" />
        <path d="M 52 -54 Q 38 -44 48 -32" stroke="#D45B92" strokeWidth={4} fill="none" strokeLinecap="round" />
        <path d="M -80 30 Q -66 22 -70 46" stroke="#D45B92" strokeWidth={4} fill="none" strokeLinecap="round" />
        <path d="M 80 30 Q 66 22 70 46" stroke="#D45B92" strokeWidth={4} fill="none" strokeLinecap="round" />
        {/* ojos */}
        {expr === "mareado" ? (
          <g>
            {[-30, 30].map((ox) => (
              <g key={ox} transform={`translate(${ox} 12) rotate(${f * 18 * (ox > 0 ? 1 : -1)})`}>
                <circle r={22} fill="#FFFFFF" stroke={LINEA} strokeWidth={3.5} />
                <path d="M 0 0 Q 8 -2 7 6 Q 4 14 -6 12 Q -16 8 -14 -4 Q -10 -16 4 -16" stroke={LINEA} strokeWidth={3.5} fill="none" strokeLinecap="round" />
              </g>
            ))}
          </g>
        ) : (
          <>
            <Ojo x={-30} y={12} rx={21} ry={25} parpado={pp} mira={[0, 0.1]} id={`${uid}-ci`} piel="#FF9EC4" />
            <Ojo x={30} y={12} rx={21} ry={25} parpado={pp} mira={[0, 0.1]} id={`${uid}-cd`} piel="#FF9EC4" />
          </>
        )}
        <ellipse cx={-58} cy={38} rx={11} ry={7} fill="#FF6F9F" opacity={0.6} />
        <ellipse cx={58} cy={38} rx={11} ry={7} fill="#FF6F9F" opacity={0.6} />
        {/* boca */}
        {expr === "feliz" || expr === "orgullo" ? (
          <path d="M -16 44 Q 0 62 16 44 Z" fill="#7A1E3E" stroke={LINEA} strokeWidth={3} strokeLinejoin="round" />
        ) : expr === "sorpresa" ? (
          <ellipse cx={0} cy={50} rx={8} ry={10} fill="#7A1E3E" stroke={LINEA} strokeWidth={3} />
        ) : expr === "dormido" ? (
          <ellipse cx={0} cy={50} rx={5 + Math.sin(f / 14) * 2} ry={6 + Math.sin(f / 14) * 2} fill="#7A1E3E" stroke={LINEA} strokeWidth={2.5} />
        ) : expr === "mareado" ? (
          <path d="M -16 50 Q -8 42 0 50 Q 8 58 16 50" stroke={LINEA} strokeWidth={4} fill="none" strokeLinecap="round" />
        ) : (
          <path d="M -12 52 Q 0 46 12 52" stroke={LINEA} strokeWidth={4} fill="none" strokeLinecap="round" />
        )}
      </g>
      {expr === "mareado"
        ? [0, 1, 2].map((k) => {
            const a = f / 8 + (k * Math.PI * 2) / 3;
            return (
              <path
                key={k}
                d="M 0 -12 L 3.5 -3.5 L 12 -3 L 5 3 L 7.5 12 L 0 7 L -7.5 12 L -5 3 L -12 -3 L -3.5 -3.5 Z"
                transform={`translate(${Math.cos(a) * 110} ${-70 + Math.sin(a) * 22}) scale(1.3)`}
                fill="#FFE27A"
                stroke={LINEA}
                strokeWidth={2}
              />
            );
          })
        : null}
    </g>
  );
};

/** "Z z z" que sube flotando (ronquidos). */
export const Zetas: React.FC<{ f: number; x: number; y: number; escala?: number; color?: string }> = ({ f, x, y, escala = 1, color = "#FFFFFF" }) => (
  <g transform={`translate(${x} ${y}) scale(${escala})`}>
    {[0, 1, 2].map((k) => {
      const c = ((f + k * 22) % 66) / 66;
      return (
        <text
          key={k}
          x={c * 60 + Math.sin(c * 6) * 8}
          y={-c * 110}
          fontFamily={F_ROTULO}
          fontWeight={900}
          fontSize={30 + c * 26}
          fill={color}
          stroke={LINEA}
          strokeWidth={5}
          paintOrder="stroke"
          opacity={Math.sin(c * Math.PI)}
        >
          Z
        </text>
      );
    })}
  </g>
);
