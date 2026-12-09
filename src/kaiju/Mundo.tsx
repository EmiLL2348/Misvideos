/**
 * Mundo de "¿Sobrevivirías al Kaiju?": cielo, ciudad y vida (coches, taxis,
 * farolas, semáforos, árboles, toldos, letreros, papeles, pájaros, helicóptero,
 * lluvia, multitud que huye). Todo apoya en una línea de suelo con sombra de
 * contacto: nada flota. Los colores salen de la paleta de cada ronda.
 */
import React from "react";
import { Paleta, azar, mezclar } from "./estilo";

export { Polvo, Escombros, Chispas } from "../godzilla/Escenario";

export const Cielo: React.FC<{ pal: Paleta; id: string; horizonte?: number; sol?: [number, number, number]; luna?: [number, number]; estrellas?: boolean; nubes?: number; t?: number }> = ({
  pal,
  id,
  horizonte = 640,
  sol,
  luna,
  estrellas,
  nubes = 0,
  t = 0,
}) => {
  const r = azar(77);
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-cielo`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={pal.cielo[0]} />
          <stop offset="0.62" stopColor={pal.cielo[1]} />
          <stop offset="1" stopColor={pal.cielo[2]} />
        </linearGradient>
        <radialGradient id={`${id}-sol`}>
          <stop offset="0" stopColor={pal.sol} stopOpacity={1} />
          <stop offset="0.25" stopColor={pal.sol} stopOpacity={0.6} />
          <stop offset="1" stopColor={pal.sol} stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={-800} y={-1600} width={3520} height={horizonte + 1620} fill={`url(#${id}-cielo)`} />
      {estrellas
        ? Array.from({ length: 90 }).map((_, i) => {
            const x = r() * 3000 - 500;
            const y = r() * (horizonte - 100) - 300;
            const tw = 0.5 + 0.5 * Math.sin(t / 9 + i);
            return <circle key={i} cx={x} cy={y} r={1 + r() * 1.6} fill="#E8EEFF" opacity={0.3 + 0.5 * tw} />;
          })
        : null}
      {sol ? (
        <g>
          <circle cx={sol[0]} cy={sol[1]} r={sol[2] * 5} fill={`url(#${id}-sol)`} />
          <circle cx={sol[0]} cy={sol[1]} r={sol[2]} fill={pal.sol} />
        </g>
      ) : null}
      {luna ? (
        <g>
          <circle cx={luna[0]} cy={luna[1]} r={120} fill={`url(#${id}-sol)`} opacity={0.5} />
          <circle cx={luna[0]} cy={luna[1]} r={34} fill="#E9EEFA" />
          <circle cx={luna[0] + 12} cy={luna[1] - 8} r={30} fill={pal.cielo[0]} opacity={0.9} />
        </g>
      ) : null}
      {Array.from({ length: nubes }).map((_, i) => {
        const x = ((r() * 2600 + t * (0.3 + r() * 0.4)) % 2800) - 500;
        const y = 60 + r() * (horizonte * 0.5);
        const w = 260 + r() * 380;
        return (
          <g key={i} opacity={0.55}>
            <ellipse cx={x} cy={y} rx={w / 2} ry={w * 0.09} fill={mezclar(pal.cielo[1], "#FFFFFF", 0.25)} />
            <ellipse cx={x + w * 0.12} cy={y - w * 0.05} rx={w * 0.26} ry={w * 0.08} fill={mezclar(pal.cielo[2], "#FFFFFF", 0.2)} />
            <ellipse cx={x} cy={y + w * 0.04} rx={w * 0.45} ry={w * 0.05} fill={pal.cielo[0]} opacity={0.35} />
          </g>
        );
      })}
    </g>
  );
};

/** Siluetas lejanas con algunas ventanas encendidas. */
export const Skyline: React.FC<{ pal: Paleta; suelo: number; semilla?: number; alto?: number; x0?: number; x1?: number; color?: string; luces?: number }> = ({
  pal,
  suelo,
  semilla = 7,
  alto = 1,
  x0 = -500,
  x1 = 2420,
  color,
  luces = 0.25,
}) => {
  const r = azar(semilla);
  const bloques: React.ReactNode[] = [];
  let x = x0;
  let i = 0;
  while (x < x1) {
    const w = 60 + r() * 130;
    const h = (110 + r() * 260) * alto;
    const c = color ?? pal.lejano;
    bloques.push(
      <g key={i++}>
        <rect x={x} y={suelo - h} width={w} height={h} fill={c} />
        {r() > 0.6 ? <rect x={x + w * 0.4} y={suelo - h - 30 * alto} width={6} height={30 * alto} fill={c} /> : null}
        {Array.from({ length: Math.floor(h / 26) * Math.floor(w / 22) }).map((_, k) => {
          if (r() > luces) return null;
          const cols = Math.floor(w / 22);
          const cx = x + 8 + (k % cols) * 22;
          const cy = suelo - h + 12 + Math.floor(k / cols) * 26;
          return <rect key={k} x={cx} y={cy} width={8} height={10} fill={pal.ventana} opacity={0.55} />;
        })}
      </g>
    );
    x += w + r() * 10;
  }
  return <g>{bloques}</g>;
};

/** Fachada de edificio con ventanas, cornisa, cara lateral en sombra y planta baja con toldo. */
export const Edificio: React.FC<{
  pal: Paleta;
  x: number;
  suelo: number;
  w: number;
  h: number;
  semilla?: number;
  color?: string;
  toldo?: string;
  letrero?: string;
  luces?: number;
  vibra?: number; // intensidad de vibración (0..1)
  t?: number;
  lado?: number; // 1: cara lateral a la derecha; -1 a la izquierda; 0 sin
  rotas?: number; // fracción de ventanas rotas
}> = ({ pal, x, suelo, w, h, semilla = 1, color, toldo, letrero, luces = 0.45, vibra = 0, t = 0, lado = 1, rotas = 0 }) => {
  const r = azar(semilla);
  const base = color ?? pal.edificio;
  const cols = Math.max(2, Math.floor((w - 30) / 46));
  const filas = Math.max(2, Math.floor((h - 120) / 58));
  const dx = vibra * Math.sin(t * 2.3 + semilla) * 3;
  return (
    <g transform={`translate(${dx},0)`}>
      {lado !== 0 ? <path d={`M${lado > 0 ? x + w : x},${suelo} l${lado * 34},-14 l0,${-h + 14} l${-lado * 34},${-14 + 14}`} fill={pal.edificioOsc} /> : null}
      <rect x={x} y={suelo - h} width={w} height={h} fill={base} />
      <rect x={x - 6} y={suelo - h - 10} width={w + 12} height={14} fill={mezclar(base.startsWith("#") ? base : "#444444", "#FFFFFF", 0.12)} />
      {Array.from({ length: filas * cols }).map((_, k) => {
        const c = k % cols;
        const f = Math.floor(k / cols);
        const wx = x + 18 + c * ((w - 36) / cols);
        const wy = suelo - h + 26 + f * 58;
        const ww = (w - 36) / cols - 14;
        const on = r() < luces;
        const rota = r() < rotas;
        return (
          <g key={k}>
            <rect x={wx} y={wy} width={ww} height={36} fill={rota ? "#0C0C10" : on ? pal.ventana : pal.edificioOsc} opacity={on ? 0.9 : 1} />
            {!rota ? <rect x={wx} y={wy} width={ww * 0.35} height={36} fill="#FFFFFF" opacity={0.08} /> : <path d={`M${wx},${wy} l${ww * 0.4},14 l${ww * 0.2},-10 l${ww * 0.4},20`} stroke="#9FB8C4" strokeWidth={2} fill="none" />}
          </g>
        );
      })}
      {/* planta baja */}
      <rect x={x} y={suelo - 92} width={w} height={92} fill={pal.edificioOsc} />
      <rect x={x + 14} y={suelo - 78} width={w - 28} height={70} fill={pal.ventana} opacity={0.35} />
      {toldo ? (
        <g>
          <path d={`M${x + 8},${suelo - 96} L${x + w - 8},${suelo - 96} L${x + w + 4},${suelo - 72} L${x - 4},${suelo - 72} Z`} fill={toldo} />
          {Array.from({ length: Math.floor(w / 30) }).map((_, i) => (
            <path key={i} d={`M${x + 8 + i * 30},${suelo - 96} l15,0 l2,24 l-15,0 Z`} fill="#FFFFFF" opacity={0.28} />
          ))}
        </g>
      ) : null}
      {letrero ? (
        <g>
          <rect x={x + w / 2 - letrero.length * 11 - 14} y={suelo - 136} width={letrero.length * 22 + 28} height={34} rx={4} fill="#14121A" />
          <text x={x + w / 2} y={suelo - 110} textAnchor="middle" fontFamily="Arial Black, sans-serif" fontWeight={900} fontSize={24} fill={pal.ventana}>
            {letrero}
          </text>
        </g>
      ) : null}
    </g>
  );
};

/** Coche/taxi de perfil. `salto` lo levanta (rebote por la pisada), `giro` lo vuelca. */
export const Coche: React.FC<{
  x: number;
  suelo: number;
  color: string;
  taxi?: boolean;
  mira?: number;
  salto?: number;
  giro?: number;
  escala?: number;
  alarma?: number; // fotograma; parpadeo de luces si ≥ 0
  t?: number;
  faros?: boolean;
}> = ({ x, suelo, color, taxi, mira = 1, salto = 0, giro = 0, escala = 1, alarma = -1, t = 0, faros }) => {
  const parpadeo = alarma >= 0 && t >= alarma && Math.floor((t - alarma) / 6) % 2 === 0;
  return (
    <g>
      <ellipse cx={x} cy={suelo + 2} rx={70 * escala * (1 - Math.min(0.6, salto / 200))} ry={8 * escala} fill="#000" opacity={0.35 * (1 - Math.min(0.8, salto / 120))} />
      <g transform={`translate(${x},${suelo - salto}) rotate(${giro}) scale(${escala * mira},${escala})`}>
        <path d="M-74,-18 L-70,-38 Q-62,-44 -40,-46 L-24,-66 Q-18,-72 0,-72 L30,-72 Q40,-71 48,-62 L60,-46 Q76,-44 78,-34 L78,-18 Z" fill={color} />
        <path d="M-20,-62 L-6,-66 L22,-66 Q30,-66 36,-58 L44,-48 L-30,-48 Z" fill="#1C2A36" />
        <path d="M6,-66 L6,-48" stroke={color} strokeWidth={5} />
        <rect x={-74} y={-30} width={152} height={6} fill="#000" opacity={0.18} />
        {taxi ? (
          <g>
            <rect x={-6} y={-82} width={26} height={11} rx={2} fill="#FFF2B0" />
            <path d="M-60,-30 L64,-30" stroke="#1A1A1A" strokeWidth={4} strokeDasharray="7 7" />
          </g>
        ) : null}
        <rect x={68} y={-40} width={10} height={7} rx={2} fill={faros || parpadeo ? "#FFF6C8" : "#E8E0C0"} />
        <rect x={-76} y={-40} width={8} height={7} rx={2} fill={parpadeo ? "#FF4030" : "#A0302A"} />
        {faros || parpadeo ? <path d="M78,-37 L260,-70 L260,0 Z" fill="#FFF6C8" opacity={0.18} /> : null}
        {[-44, 48].map((wx) => (
          <g key={wx}>
            <circle cx={wx} cy={-16} r={16} fill="#121216" />
            <circle cx={wx} cy={-16} r={7} fill="#8A8A92" />
          </g>
        ))}
      </g>
    </g>
  );
};

/** Farola de dos brazos con halo cuando está encendida. */
export const Farola: React.FC<{ x: number; suelo: number; h?: number; encendida?: boolean; inclina?: number; color?: string; luz?: string }> = ({
  x,
  suelo,
  h = 260,
  encendida = true,
  inclina = 0,
  color = "#24262C",
  luz = "#FFE2A0",
}) => (
  <g>
    <ellipse cx={x} cy={suelo + 1} rx={16} ry={4} fill="#000" opacity={0.35} />
    <g transform={`rotate(${inclina} ${x} ${suelo})`}>
      <rect x={x - 6} y={suelo - h} width={12} height={h} fill={color} />
      <rect x={x - 10} y={suelo - 26} width={20} height={26} fill={color} />
      <path d={`M${x},${suelo - h + 6} q30,-20 64,-6`} stroke={color} strokeWidth={8} fill="none" />
      <rect x={x + 52} y={suelo - h - 2} width={30} height={10} rx={3} fill={encendida ? luz : "#55575E"} />
      {encendida ? <path d={`M${x + 56},${suelo - h + 8} L${x + 8},${suelo} L${x + 130},${suelo} L${x + 78},${suelo - h + 8} Z`} fill={luz} opacity={0.08} /> : null}
      {encendida ? <circle cx={x + 67} cy={suelo - h + 4} r={26} fill={luz} opacity={0.25} /> : null}
    </g>
  </g>
);

/** Semáforo (estado 0 rojo, 1 ámbar, 2 verde). */
export const Semaforo: React.FC<{ x: number; suelo: number; estado?: number; h?: number }> = ({ x, suelo, estado = 0, h = 210 }) => (
  <g>
    <ellipse cx={x} cy={suelo + 1} rx={12} ry={3} fill="#000" opacity={0.35} />
    <rect x={x - 5} y={suelo - h} width={10} height={h} fill="#22242A" />
    <rect x={x - 16} y={suelo - h - 70} width={32} height={78} rx={6} fill="#1A1C20" />
    {["#FF3B30", "#FFB52E", "#2FD47A"].map((c, i) => (
      <g key={i}>
        <circle cx={x} cy={suelo - h - 52 + i * 24} r={9} fill={i === estado ? c : "#33363C"} />
        {i === estado ? <circle cx={x} cy={suelo - h - 52 + i * 24} r={20} fill={c} opacity={0.25} /> : null}
      </g>
    ))}
  </g>
);

/** Árbol urbano que se mece con el viento. */
export const Arbol: React.FC<{ x: number; suelo: number; h?: number; t?: number; viento?: number; color?: string }> = ({ x, suelo, h = 170, t = 0, viento = 0.3, color = "#2F5A3A" }) => {
  const m = Math.sin(t / 11 + x) * 4 * viento + viento * 6;
  return (
    <g>
      <ellipse cx={x} cy={suelo + 1} rx={34} ry={6} fill="#000" opacity={0.3} />
      <path d={`M${x - 7},${suelo} L${x - 4},${suelo - h * 0.55} L${x + 4},${suelo - h * 0.55} L${x + 7},${suelo} Z`} fill="#3A2A20" />
      <g transform={`rotate(${m} ${x} ${suelo - h * 0.5})`}>
        <circle cx={x - 26} cy={suelo - h * 0.66} r={h * 0.22} fill={mezclar(color, "#000000", 0.2)} />
        <circle cx={x + 24} cy={suelo - h * 0.7} r={h * 0.24} fill={color} />
        <circle cx={x} cy={suelo - h * 0.86} r={h * 0.26} fill={mezclar(color, "#FFFFFF", 0.08)} />
      </g>
    </g>
  );
};

/** Letrero de neón (con parpadeo opcional). */
export const Neon: React.FC<{ x: number; y: number; texto: string; color: string; t?: number; parpadea?: boolean; tam?: number; vertical?: boolean }> = ({ x, y, texto, color, t = 0, parpadea, tam = 34, vertical }) => {
  const on = !parpadea || Math.sin(t * 0.9) + Math.sin(t * 0.37) > -1.2;
  const chars = vertical ? texto.split("") : [texto];
  return (
    <g opacity={on ? 1 : 0.35}>
      {vertical ? (
        <rect x={x - tam * 0.6} y={y - tam} width={tam * 1.2} height={chars.length * tam * 1.05 + tam * 0.3} rx={6} fill="#0A0A12" stroke={color} strokeWidth={3} />
      ) : (
        <rect x={x - texto.length * tam * 0.34 - 14} y={y - tam - 4} width={texto.length * tam * 0.68 + 28} height={tam * 1.4} rx={6} fill="#0A0A12" stroke={color} strokeWidth={3} />
      )}
      {chars.map((c, i) => (
        <text
          key={i}
          x={x}
          y={y + i * tam * 1.05}
          textAnchor="middle"
          fontFamily="Arial Black, sans-serif"
          fontWeight={900}
          fontSize={tam}
          fill="#FFFFFF"
          stroke={color}
          strokeWidth={3}
          paintOrder="stroke"
          style={{ filter: `drop-shadow(0 0 8px ${color})` }}
        >
          {c}
        </text>
      ))}
    </g>
  );
};

/** Papeles que vuelan con el viento (deterministas). */
export const Papeles: React.FC<{ t: number; n?: number; semilla?: number; x0?: number; x1?: number; y0?: number; y1?: number; viento?: number }> = ({
  t,
  n = 14,
  semilla = 21,
  x0 = 0,
  x1 = 1920,
  y0 = 300,
  y1 = 900,
  viento = 4,
}) => {
  const r = azar(semilla);
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const bx = x0 + r() * (x1 - x0);
        const by = y0 + r() * (y1 - y0);
        const v = viento * (0.6 + r());
        const x = x0 + ((((bx - x0 + t * v) % (x1 - x0)) + (x1 - x0)) % (x1 - x0));
        const y = by + Math.sin(t / 8 + i) * 30;
        const g = t * (4 + r() * 8) + i * 40;
        return <rect key={i} x={-9} y={-6} width={18} height={12} fill="#F2EEE4" opacity={0.85} transform={`translate(${x},${y}) rotate(${g}) scale(1,${Math.cos(g / 20)})`} />;
      })}
    </g>
  );
};

/** Bandada de pájaros que huye desde (x, y) en t0. */
export const Pajaros: React.FC<{ t: number; t0: number; x: number; y: number; n?: number; semilla?: number; dir?: number; color?: string }> = ({ t, t0, x, y, n = 12, semilla = 5, dir = 1, color = "#1A1418" }) => {
  const d = t - t0;
  if (d < 0 || d > 200) return null;
  const r = azar(semilla);
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const vx = dir * (4 + r() * 4);
        const vy = -(2 + r() * 3);
        const px = x + (r() * 2 - 1) * 60 + vx * d;
        const py = y + (r() * 2 - 1) * 30 + vy * d + 0.004 * d * d;
        const a = Math.sin(d * 0.9 + i) * 9;
        return <path key={i} d={`M${px - 12},${py - a} Q${px - 5},${py - 2} ${px},${py + 2} Q${px + 5},${py - 2} ${px + 12},${py - a}`} stroke={color} strokeWidth={3} fill="none" strokeLinecap="round" />;
      })}
    </g>
  );
};

/** Helicóptero de perfil con rotor en movimiento. */
export const Helicoptero: React.FC<{ x: number; y: number; t: number; escala?: number; inclina?: number; mira?: number; color?: string; luz?: boolean }> = ({ x, y, t, escala = 1, inclina = 0, mira = 1, color = "#E8E4DC", luz = true }) => {
  const rot = Math.abs(Math.sin(t * 1.7));
  return (
    <g transform={`translate(${x},${y}) rotate(${inclina}) scale(${escala * mira},${escala})`}>
      <path d="M-40,-10 Q-40,-38 0,-40 Q40,-40 52,-14 Q56,4 40,8 L-30,8 Q-40,6 -40,-10 Z" fill={color} />
      <path d="M8,-34 Q36,-32 46,-12 L8,-12 Z" fill="#2A3E52" />
      <path d="M-40,-14 L-120,-20 L-124,-8 L-40,0 Z" fill={color} />
      <path d="M-124,-36 L-112,-36 L-108,-8 L-122,-8 Z" fill={mezclar(color, "#000000", 0.2)} />
      <rect x={-6} y={-50} width={12} height={10} fill="#3A3C44" />
      <ellipse cx={0} cy={-52} rx={120 * (0.4 + rot * 0.6)} ry={4} fill="#2A2C32" opacity={0.75} />
      <ellipse cx={-118} cy={-22} rx={4} ry={22 * (0.4 + rot * 0.6)} fill="#2A2C32" opacity={0.6} />
      <path d="M-30,14 L40,14 M-20,8 L-24,14 M30,8 L34,14" stroke="#3A3C44" strokeWidth={4} />
      <rect x={-34} y={-12} width={60} height={6} fill="#C8342A" />
      {luz && Math.floor(t / 8) % 2 === 0 ? <circle cx={-124} cy={-38} r={5} fill="#FF3B30" /> : null}
    </g>
  );
};

/** Lluvia en diagonal (capas cercana y lejana). */
export const Lluvia: React.FC<{ t: number; n?: number; ang?: number; opacidad?: number; semilla?: number }> = ({ t, n = 220, ang = 12, opacidad = 0.5, semilla = 4 }) => {
  const r = azar(semilla);
  const dx = Math.tan((ang * Math.PI) / 180);
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const cerca = r() < 0.3;
        const v = cerca ? 64 : 40;
        const L = cerca ? 70 : 40;
        const bx = r() * 2300 - 200;
        const by = r() * 1300;
        const y = ((by + t * v) % 1300) - 150;
        const x = bx + y * dx;
        return <line key={i} x1={x} y1={y} x2={x - L * dx} y2={y - L} stroke="#CFE6F5" strokeWidth={cerca ? 2.6 : 1.4} opacity={opacidad * (cerca ? 0.9 : 0.5)} />;
      })}
    </g>
  );
};

const ROPA = ["#D84A3A", "#3A7AD8", "#E0B030", "#3AA870", "#9A5AC8", "#E07A2A", "#E8E4DC", "#2A3A5A"];

/** Una persona pequeña con ciclo de carrera (piernas con rodillas, brazos, sombra). */
export const Persona: React.FC<{ x: number; suelo: number; s: number; escala?: number; mira?: number; color?: string; correr?: boolean; quieto?: boolean; brazosArriba?: boolean }> = ({
  x,
  suelo,
  s,
  escala = 1,
  mira = 1,
  color = "#D84A3A",
  correr = true,
  quieto = false,
  brazosArriba = false,
}) => {
  const f = quieto ? 0 : s * (correr ? 0.42 : 0.26);
  const a = Math.sin(f);
  const amp = correr ? 0.9 : 0.5;
  const cad: [number, number] = [0, -44 - (quieto ? 0 : Math.abs(Math.cos(f)) * 2.5)];
  const pierna = (fase: number) => {
    const ang = Math.sin(f + fase) * amp;
    const rod: [number, number] = [cad[0] + Math.sin(ang) * 22, cad[1] + Math.cos(ang) * 22];
    const fl = Math.max(0, -Math.sin(f + fase + 0.9)) * (quieto ? 0 : 0.9);
    const pie: [number, number] = [rod[0] + Math.sin(ang - fl) * 22, Math.min(0, rod[1] + Math.cos(ang - fl) * 22)];
    return `M${cad[0]},${cad[1]} L${rod[0].toFixed(1)},${rod[1].toFixed(1)} L${pie[0].toFixed(1)},${pie[1].toFixed(1)}`;
  };
  const brazo = (fase: number) => {
    if (brazosArriba) return `M0,-70 L${-10 * fase},-92 L${-6 * fase},-108`;
    const ang = -Math.sin(f + fase) * amp * 1.1;
    const c: [number, number] = [Math.sin(ang) * 16, -70 + Math.cos(ang) * 16];
    return `M0,-70 L${c[0].toFixed(1)},${c[1].toFixed(1)} L${(c[0] + Math.sin(ang + 1.2) * 15).toFixed(1)},${(c[1] + Math.cos(ang + 1.2) * 15).toFixed(1)}`;
  };
  return (
    <g transform={`translate(${x.toFixed(1)},${suelo}) scale(${escala * mira},${escala})`}>
      <ellipse cx={0} cy={0} rx={16} ry={3.5} fill="#000" opacity={0.35} />
      <path d={pierna(Math.PI)} stroke="#1E2230" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.8} />
      <path d={brazo(Math.PI)} stroke={mezclar(color, "#000000", 0.3)} strokeWidth={6} fill="none" strokeLinecap="round" />
      <path d={`M-8,-46 L-9,-72 Q0,-78 9,-72 L8,-46 Z`} fill={color} transform={`rotate(${correr && !quieto ? 10 : 0} 0 -46)`} />
      <path d={pierna(0)} stroke="#2A3044" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={correr && !quieto ? 5 : 0} cy={-84} r={8} fill="#C89070" />
      <path d={`M${correr && !quieto ? -3 : -8},-88 q8,-8 16,0`} stroke="#2A1E18" strokeWidth={5} fill="none" />
      <path d={brazo(0)} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" />
    </g>
  );
};

/** Multitud que huye: personas con ropa variada, ritmo distinto y sombra. */
export const Multitud: React.FC<{ t: number; n?: number; x0: number; x1: number; suelo: number; dir?: number; semilla?: number; escala?: number; vel?: number; prof?: number }> = ({
  t,
  n = 10,
  x0,
  x1,
  suelo,
  dir = 1,
  semilla = 3,
  escala = 1,
  vel = 6,
  prof = 30,
}) => {
  const r = azar(semilla);
  const gente = Array.from({ length: n }).map((_, i) => {
    const off = r() * (x1 - x0);
    const v = vel * (0.75 + r() * 0.5);
    const dy = r() * prof;
    const c = ROPA[Math.floor(r() * ROPA.length)];
    const x = x0 + ((((off + dir * t * v) % (x1 - x0)) + (x1 - x0)) % (x1 - x0));
    return { x, dy, c, s: t * v * 0.25 + off, i };
  });
  gente.sort((a, b) => a.dy - b.dy);
  return (
    <g>
      {gente.map((g) => (
        <Persona key={g.i} x={g.x} suelo={suelo + g.dy} s={g.s} escala={escala * (0.85 + (g.dy / Math.max(1, prof)) * 0.3)} mira={dir} color={g.c} />
      ))}
    </g>
  );
};

/** Grieta radial en el asfalto (crece con p). */
export const Grieta: React.FC<{ x: number; y: number; p: number; escala?: number; semilla?: number; color?: string }> = ({ x, y, p, escala = 1, semilla = 2, color = "#0E0C10" }) => {
  if (p <= 0) return null;
  const r = azar(semilla);
  return (
    <g transform={`translate(${x},${y}) scale(${escala},${escala * 0.32})`}>
      {Array.from({ length: 9 }).map((_, i) => {
        const a = (i / 9) * Math.PI * 2 + r() * 0.4;
        const L = (120 + r() * 160) * p;
        const m1 = L * 0.45;
        const q = r() * 0.6 - 0.3;
        return (
          <path
            key={i}
            d={`M0,0 L${Math.cos(a + q) * m1},${Math.sin(a + q) * m1} L${Math.cos(a) * L},${Math.sin(a) * L} M${Math.cos(a + q) * m1},${Math.sin(a + q) * m1} l${Math.cos(a + 0.8) * L * 0.25},${Math.sin(a + 0.8) * L * 0.25}`}
            stroke={color}
            strokeWidth={6}
            fill="none"
            strokeLinecap="round"
          />
        );
      })}
      <ellipse cx={0} cy={0} rx={150 * p} ry={110 * p} fill={color} opacity={0.35} />
    </g>
  );
};

/** Fuego (lenguas animadas) para la ronda 3. */
export const Fuego: React.FC<{ x: number; y: number; t: number; escala?: number; semilla?: number; n?: number }> = ({ x, y, t, escala = 1, semilla = 8, n = 7 }) => {
  const r = azar(semilla);
  return (
    <g transform={`translate(${x},${y}) scale(${escala})`}>
      <ellipse cx={0} cy={-40} rx={150} ry={110} fill="#FF7418" opacity={0.25} />
      {Array.from({ length: n }).map((_, i) => {
        const ox = (r() * 2 - 1) * 70;
        const h = 90 + r() * 90 + Math.sin(t * 0.6 + i * 2) * 25;
        const w = 30 + r() * 26;
        const sway = Math.sin(t * 0.4 + i) * 14;
        return (
          <g key={i}>
            <path d={`M${ox - w},0 Q${ox - w * 0.6 + sway},${-h * 0.5} ${ox + sway * 1.5},${-h} Q${ox + w * 0.6 + sway},${-h * 0.45} ${ox + w},0 Z`} fill="#FF5A14" opacity={0.9} />
            <path d={`M${ox - w * 0.5},0 Q${ox - w * 0.3 + sway},${-h * 0.35} ${ox + sway},${-h * 0.62} Q${ox + w * 0.3 + sway},${-h * 0.3} ${ox + w * 0.5},0 Z`} fill="#FFD25A" />
          </g>
        );
      })}
    </g>
  );
};

/** Humo oscuro que sube (determinista). */
export const Humo: React.FC<{ x: number; y: number; t: number; t0?: number; n?: number; semilla?: number; color?: string; escala?: number }> = ({ x, y, t, t0 = 0, n = 10, semilla = 6, color = "#2A2630", escala = 1 }) => {
  const d = t - t0;
  if (d < 0) return null;
  const r = azar(semilla);
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const fase = ((d * 0.6 + r() * 200) % 200) / 200;
        const px = x + (r() * 2 - 1) * 30 * escala + fase * 80 * escala;
        const py = y - fase * 420 * escala;
        return <circle key={i} cx={px} cy={py} r={(30 + fase * 90) * escala} fill={color} opacity={0.5 * (1 - fase) * Math.min(1, d / 20)} />;
      })}
    </g>
  );
};
