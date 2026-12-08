/**
 * Elementos de escenario compartidos. Todos son grupos SVG independientes con
 * su propio punto de apoyo (y = suelo) para que nada levite ni se fusione.
 * Luz: sol bajo a la izquierda (oeste, sobre el mar) en TODOS los planos.
 */
import React from "react";
import { C, azar } from "./estilo";

/** Cielo de atardecer con sol bajo a la izquierda y nubes estratificadas. */
export const Cielo: React.FC<{ horizonte?: number; solX?: number; id?: string }> = ({ horizonte = 620, solX = 260, id = "c" }) => (
  <g>
    <defs>
      <linearGradient id={`cielo-${id}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={C.cieloAlto} />
        <stop offset="0.45" stopColor={C.cieloMedio} />
        <stop offset="0.8" stopColor={C.cieloBajo} />
        <stop offset="1" stopColor={C.horizonte} />
      </linearGradient>
      <radialGradient id={`sol-${id}`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor={C.sol} stopOpacity="1" />
        <stop offset="0.25" stopColor="#FFD9A0" stopOpacity="0.8" />
        <stop offset="1" stopColor="#FFB98A" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect x={-400} y={-400} width={2720} height={horizonte + 400} fill={`url(#cielo-${id})`} />
    <circle cx={solX} cy={horizonte - 40} r={360} fill={`url(#sol-${id})`} />
    <circle cx={solX} cy={horizonte - 40} r={46} fill={C.sol} />
    {[
      [120, horizonte - 330, 520, 22],
      [760, horizonte - 420, 680, 18],
      [1380, horizonte - 300, 560, 20],
      [-80, horizonte - 190, 460, 14],
      [1100, horizonte - 210, 420, 12],
    ].map(([x, y, w, h], i) => (
      <g key={i}>
        <ellipse cx={x + w / 2} cy={y} rx={w / 2} ry={h} fill={C.nubeSombra} opacity={0.55} />
        <ellipse cx={x + w / 2 - 30} cy={y + h * 0.45} rx={w / 2.3} ry={h * 0.5} fill={C.nube} opacity={0.75} />
      </g>
    ))}
  </g>
);

/** Ventanas deterministas de una fachada (algunas encendidas en ámbar). */
const Ventanas: React.FC<{ x: number; y: number; w: number; h: number; semilla: number; cols?: number; filas?: number; apagadas?: boolean }> = ({ x, y, w, h, semilla, cols, filas, apagadas = false }) => {
  const r = azar(semilla);
  const nc = cols ?? Math.max(2, Math.floor(w / 34));
  const nf = filas ?? Math.max(2, Math.floor(h / 40));
  const cw = w / nc;
  const ch = h / nf;
  const out: React.ReactNode[] = [];
  for (let i = 0; i < nc; i++)
    for (let j = 0; j < nf; j++) {
      const on = !apagadas && r() < 0.32;
      out.push(<rect key={`${i}-${j}`} x={x + i * cw + cw * 0.22} y={y + j * ch + ch * 0.22} width={cw * 0.56} height={ch * 0.5} fill={on ? C.ventana : C.ventanaApagada} opacity={on ? 0.9 : 1} />);
    }
  return <g>{out}</g>;
};

/** Edificio visto de frente con techo visible (luz desde la izquierda). Apoyado en `suelo`. */
export const Edificio: React.FC<{ x: number; suelo: number; w: number; h: number; semilla?: number; techo?: number; color?: string; lado?: number; apagado?: boolean }> = ({
  x,
  suelo,
  w,
  h,
  semilla = 1,
  techo = 14,
  color = C.edificio,
  lado = 26,
  apagado = false,
}) => (
  <g>
    {/* cara lateral en sombra (derecha) */}
    <path d={`M${x + w},${suelo} L${x + w},${suelo - h} L${x + w + lado},${suelo - h - techo} L${x + w + lado},${suelo - techo} Z`} fill={C.edificioOscuro} />
    <rect x={x} y={suelo - h} width={w} height={h} fill={color} />
    <rect x={x} y={suelo - h} width={6} height={h} fill={C.edificioLuz} opacity={0.8} />
    {/* techo */}
    <path d={`M${x},${suelo - h} L${x + lado},${suelo - h - techo} L${x + w + lado},${suelo - h - techo} L${x + w},${suelo - h} Z`} fill={C.edificioTecho} />
    <Ventanas x={x + 8} y={suelo - h + 14} w={w - 16} h={h - 30} semilla={semilla} apagadas={apagado} />
  </g>
);

/** Silueta lejana de la ciudad (capa de fondo). */
export const Skyline: React.FC<{ suelo: number; x0?: number; x1?: number; semilla?: number; alto?: number; color?: string }> = ({ suelo, x0 = -100, x1 = 2020, semilla = 7, alto = 1, color = C.lejano }) => {
  const r = azar(semilla);
  const out: React.ReactNode[] = [];
  let x = x0;
  let i = 0;
  while (x < x1) {
    const w = 40 + r() * 90;
    const h = (60 + r() * 170) * alto;
    out.push(<rect key={i++} x={x} y={suelo - h} width={w - 4} height={h} fill={color} />);
    if (r() < 0.5) out.push(<rect key={i++} x={x + w * 0.3} y={suelo - h - 16} width={6} height={16} fill={color} />);
    x += w;
  }
  return <g opacity={0.95}>{out}</g>;
};

/** Mar con reflejos del sol (siempre a la izquierda). */
export const Mar: React.FC<{ x0: number; x1: number; y0: number; y1: number; t: number; solX?: number }> = ({ x0, x1, y0, y1, t, solX = 260 }) => (
  <g>
    <defs>
      <linearGradient id="mar-g" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#E9A985" />
        <stop offset="0.08" stopColor={C.marClaro} />
        <stop offset="1" stopColor={C.mar} />
      </linearGradient>
    </defs>
    <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill="url(#mar-g)" />
    {Array.from({ length: 14 }).map((_, i) => {
      const y = y0 + 8 + i * i * 2.6;
      const w = 40 + i * 9;
      const dx = Math.sin(t * 0.05 + i) * 10;
      return <rect key={i} x={solX - w / 2 + dx} y={y} width={w} height={2 + i * 0.25} fill={C.sol} opacity={0.55 - i * 0.03} />;
    })}
  </g>
);

/** Autobús urbano visto desde un plano elevado (lateral + techo). `aplastado` 0..1. */
export const Autobus: React.FC<{ x: number; suelo: number; aplastado?: number }> = ({ x, suelo, aplastado = 0 }) => {
  const h = 74 * (1 - aplastado * 0.72);
  const t = 26 * (1 - aplastado * 0.5);
  return (
    <g>
      <ellipse cx={x + 150} cy={suelo + 4} rx={160} ry={10} fill="#000" opacity={0.3} />
      <path d={`M${x},${suelo - 12} L${x},${suelo - h} L${x + 24},${suelo - h - t} L${x + 314},${suelo - h - t} L${x + 300},${suelo - h} L${x + 300},${suelo - 12} Z`} fill={aplastado > 0.5 ? "#8E5E36" : "#E0773A"} />
      <path d={`M${x},${suelo - h} L${x + 24},${suelo - h - t} L${x + 314},${suelo - h - t} L${x + 300},${suelo - h} Z`} fill={aplastado > 0.5 ? "#7A6A60" : "#F2EDE4"} />
      {aplastado < 0.5
        ? Array.from({ length: 7 }).map((_, i) => <rect key={i} x={x + 14 + i * 40} y={suelo - h + 10} width={30} height={24} fill="#2C4C63" stroke="#1B2B38" strokeWidth={2} />)
        : <path d={`M${x + 10},${suelo - h + 6} L${x + 290},${suelo - h + 10}`} stroke="#2C4C63" strokeWidth={8} />}
      <rect x={x} y={suelo - 22} width={300} height={8} fill="#2A2A30" opacity={0.6} />
      {[x + 50, x + 240].map((wx, i) => (
        <circle key={i} cx={wx} cy={suelo - 10} r={aplastado > 0.5 ? 9 : 14} fill="#1B1B1F" stroke="#55555E" strokeWidth={4} />
      ))}
    </g>
  );
};

/** Camión de reparto (perfil, plano elevado). `quemado` 0..1 */
export const Camion: React.FC<{ x: number; suelo: number; quemado?: number; escala?: number }> = ({ x, suelo, quemado = 0, escala = 1 }) => {
  const caja = quemado > 0.5 ? "#2E2A2A" : "#D9D2C4";
  const cab = quemado > 0.5 ? "#3A2E2A" : "#C8423A";
  return (
    <g transform={`translate(${x},${suelo}) scale(${escala})`}>
      <ellipse cx={95} cy={3} rx={110} ry={8} fill="#000" opacity={0.3} />
      <path d="M0,-12 L0,-96 L14,-108 L150,-108 L150,-12 Z" fill={caja} />
      <path d="M0,-96 L14,-108 L150,-108 L140,-96 Z" fill={quemado > 0.5 ? "#1E1A1A" : "#EDE7DC"} />
      <path d="M150,-12 L150,-70 L176,-70 L196,-44 L196,-12 Z" fill={cab} />
      <path d="M156,-64 L174,-64 L188,-46 L156,-46 Z" fill={quemado > 0.5 ? "#151515" : "#2C4C63"} />
      {[36, 170].map((wx, i) => (
        <circle key={i} cx={wx} cy={-10} r={13} fill="#1B1B1F" stroke="#55555E" strokeWidth={4} />
      ))}
      {quemado > 0.05 ? <rect x={0} y={-108} width={196} height={98} fill="#000" opacity={0.25 * quemado} /> : null}
    </g>
  );
};

/** Lancha pequeña amarrada (perfil). */
export const Lancha: React.FC<{ x: number; y: number; giro?: number }> = ({ x, y, giro = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${giro})`}>
    <path d="M-70,-8 L70,-8 L56,14 L-60,14 Z" fill="#F0EBE2" />
    <path d="M-70,-8 L70,-8 L66,-2 L-68,-2 Z" fill="#2F7FB0" />
    <path d="M-20,-8 L-14,-30 L22,-30 L28,-8 Z" fill="#DCD5CA" />
    <path d="M-12,-27 L18,-27 L22,-14 L-16,-14 Z" fill="#2C4C63" />
  </g>
);

/** Vehículo de rescate (furgón con luces ámbar), estacionado sobre `suelo`. */
export const Rescate: React.FC<{ x: number; suelo: number; t: number; escala?: number }> = ({ x, suelo, t, escala = 1 }) => {
  const on = Math.floor(t / 10) % 2 === 0;
  return (
    <g transform={`translate(${x},${suelo}) scale(${escala})`}>
      <ellipse cx={70} cy={3} rx={80} ry={7} fill="#000" opacity={0.3} />
      <path d="M0,-12 L0,-70 L10,-80 L110,-80 L134,-50 L140,-12 Z" fill="#F2EEE6" />
      <rect x={0} y={-48} width={140} height={10} fill={C.ambar} />
      <path d="M112,-74 L128,-52 L112,-52 Z" fill="#2C4C63" />
      <rect x={20} y={-70} width={30} height={18} fill="#2C4C63" />
      <rect x={58} y={-70} width={30} height={18} fill="#2C4C63" />
      <rect x={30} y={-88} width={18} height={8} rx={2} fill={on ? C.ambar : "#8A5A20"} />
      <rect x={70} y={-88} width={18} height={8} rx={2} fill={on ? "#8A5A20" : C.ambar} />
      {[28, 112].map((wx, i) => (
        <circle key={i} cx={wx} cy={-10} r={12} fill="#1B1B1F" stroke="#55555E" strokeWidth={4} />
      ))}
    </g>
  );
};

/** Nube de polvo determinista que nace en (x, y) en el fotograma t0. */
export const Polvo: React.FC<{ t: number; t0: number; x: number; y: number; ancho?: number; n?: number; semilla?: number; color?: string; dur?: number }> = ({
  t,
  t0,
  x,
  y,
  ancho = 300,
  n = 18,
  semilla = 3,
  color = "#B9A79C",
  dur = 120,
}) => {
  const d = t - t0;
  if (d < 0 || d > dur) return null;
  const r = azar(semilla);
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const dir = r() * 2 - 1;
        const vx = dir * (ancho / 30) * (0.6 + r());
        const vy = -(0.4 + r() * 1.4);
        const r0 = 14 + r() * 26;
        const k = d / dur;
        const px = x + dir * ancho * 0.25 + vx * d * (1 - k * 0.5);
        const py = y + vy * d * (1 - k * 0.6);
        return <circle key={i} cx={px} cy={py} r={r0 * (1 + k * 2.4)} fill={color} opacity={0.75 * (1 - k)} />;
      })}
    </g>
  );
};

/**
 * Escombros: cada fragmento nace del objeto que se rompe, cae con gravedad y
 * queda en reposo al tocar el suelo (la destrucción no se revierte).
 */
export const Escombros: React.FC<{
  t: number;
  t0: number;
  x: number;
  y: number;
  suelo: number;
  n?: number;
  semilla?: number;
  color?: string;
  dispersion?: number;
  tam?: number;
  vidrio?: boolean;
}> = ({ t, t0, x, y, suelo, n = 16, semilla = 5, color = C.concreto, dispersion = 120, tam = 14, vidrio = false }) => {
  const d = t - t0;
  if (d < 0) return null;
  const r = azar(semilla);
  const g = 0.9;
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const ox = (r() * 2 - 1) * dispersion;
        const vx = (r() * 2 - 1) * 3.2;
        const vy = -r() * 6;
        const s = tam * (0.5 + r());
        const giro = (r() * 2 - 1) * 12;
        const sueloI = suelo + (r() * 2 - 1) * 8;
        // tiempo hasta tocar el suelo: y + vy*t + g/2 t² = sueloI
        const a = g / 2;
        const b = vy;
        const c0 = y - sueloI;
        const tc = (-b + Math.sqrt(Math.max(0, b * b - 4 * a * c0))) / (2 * a);
        const tt = Math.min(d, tc);
        const px = x + ox + vx * tt;
        const py = Math.min(sueloI, y + vy * tt + a * tt * tt);
        const ang = giro * tt;
        if (vidrio)
          return <path key={i} d={`M${-s / 2},0 L0,${-s} L${s / 2},${s * 0.3} Z`} transform={`translate(${px},${py}) rotate(${ang})`} fill="#BFE6F2" opacity={0.85} stroke="#FFFFFF" strokeWidth={1} />;
        return <rect key={i} x={-s / 2} y={-s / 2} width={s} height={s * 0.7} transform={`translate(${px},${py}) rotate(${ang})`} fill={color} stroke="#00000044" strokeWidth={1} />;
      })}
    </g>
  );
};

/** Chispas puntuales (breves, con semilla fija). */
export const Chispas: React.FC<{ t: number; t0: number; x: number; y: number; n?: number; semilla?: number; color?: string }> = ({ t, t0, x, y, n = 12, semilla = 9, color = "#FFD27A" }) => {
  const d = t - t0;
  if (d < 0 || d > 24) return null;
  const r = azar(semilla);
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const a = r() * Math.PI * 2;
        const v = 3 + r() * 7;
        const px = x + Math.cos(a) * v * d;
        const py = y + Math.sin(a) * v * d + 0.25 * d * d;
        return <line key={i} x1={px} y1={py} x2={px - Math.cos(a) * 8} y2={py - Math.sin(a) * 8} stroke={color} strokeWidth={3} opacity={1 - d / 24} />;
      })}
    </g>
  );
};
