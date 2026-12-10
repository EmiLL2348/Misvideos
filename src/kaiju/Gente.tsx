/**
 * Personas de "¿Sobrevivirías al Kaiju?" (v3): proporciones naturales (≈ 7 cabezas,
 * 180 unidades de alto, pies en y = 0), ropa y peinados variados, cara con
 * expresión (miedo, sorpresa, alivio…) y acciones animadas: caminar, correr,
 * agacharse, cubrirse la cabeza, mirar hacia arriba, tumbarse y celebrar.
 * Todas llevan sombra de contacto: nadie flota.
 */
import React from "react";
import { P, azar, ik, mezclar } from "./estilo";

export type Ropa = {
  top: string;
  pant: string;
  piel: string;
  pelo: string;
  peinado: 0 | 1 | 2 | 3 | 4; // corto · moño · rizado · coleta · gorra
  zap: string;
  falda?: boolean;
};

export const ROPAS: Ropa[] = [
  { top: "#D8573C", pant: "#2B3550", piel: "#E1AC86", pelo: "#2A1C16", peinado: 0, zap: "#2A2624" },
  { top: "#E0B53A", pant: "#3A2E4A", piel: "#8E5B3C", pelo: "#151112", peinado: 3, zap: "#F0ECE4" },
  { top: "#4F7FD0", pant: "#30343C", piel: "#C98F68", pelo: "#3A2418", peinado: 4, zap: "#2A2624" },
  { top: "#9A5BC8", pant: "#1E2230", piel: "#F0C6A2", pelo: "#C89A52", peinado: 1, zap: "#5A3A2A", falda: true },
  { top: "#3FA06A", pant: "#4A4038", piel: "#6E452E", pelo: "#151112", peinado: 2, zap: "#E8E4DC" },
  { top: "#E8E2D6", pant: "#405A7A", piel: "#D8A07A", pelo: "#5A3A26", peinado: 0, zap: "#3A2A22" },
  { top: "#C8344A", pant: "#22252E", piel: "#B07850", pelo: "#1C1716", peinado: 1, zap: "#2A2624" },
  { top: "#E07A2E", pant: "#2E4A3A", piel: "#E8B892", pelo: "#8A4A22", peinado: 3, zap: "#2A2624", falda: true },
];

/** TÚ: chaqueta turquesa propia (ningún extra la usa) y aro dorado en el suelo. */
export const ROPA_TU: Ropa = { top: "#14C6B8", pant: "#5E626C", piel: "#C98F68", pelo: "#1C1716", peinado: 0, zap: "#2A2624" };

export type Accion = "quieto" | "caminar" | "correr" | "agachado" | "cubrirse" | "mirar" | "celebrar" | "tumbado" | "señalar" | "sentado";
export type Gesto = "neutro" | "alerta" | "miedo" | "sorpresa" | "alivio" | "decidido";

const MUSLO = 46;
const ESPINILLA = 44;
const sum = (a: P, b: P): P => [a[0] + b[0], a[1] + b[1]];
const rot = ([x, y]: P, g: number): P => {
  const r = (g * Math.PI) / 180;
  return [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)];
};

type Esq = {
  cad: P;
  tob: [P, P]; // [cercano, lejano]
  inclin: number; // torso (grados, + hacia delante)
  cabeza: number; // giro de la cabeza (+ hacia abajo/delante, − mirar arriba)
  brazos: [[number, number], [number, number]]; // [hombro, codo] en grados (0 = colgando, + hacia delante)
  dy: number; // salto
};

const marcha = (s: number, correr: boolean): Esq => {
  const z = correr ? 110 : 64;
  const apoyo = correr ? 0.4 : 0.6;
  const alza = correr ? 24 : 12;
  const pie = (d: number): P => {
    const c = s / z + d;
    const n = Math.floor(c);
    const u = c - n;
    const Xn = (n - d) * z + (apoyo / 2) * z;
    if (u < apoyo) return [Xn - s, -6];
    const k = (u - apoyo) / (1 - apoyo);
    const e = k * k * (3 - 2 * k);
    return [Xn + e * z - s, -6 - Math.sin(Math.PI * k) * alza];
  };
  const fase = (s / z) * Math.PI * 2;
  const amp = correr ? 46 : 24;
  return {
    cad: [0, -94 + (correr ? 8 : 2) - Math.abs(Math.cos(fase)) * (correr ? 6 : 2.5)],
    tob: [pie(0), pie(0.5)],
    inclin: correr ? 12 : 3,
    cabeza: correr ? -6 : 0,
    brazos: [
      [-amp * Math.sin(fase), correr ? 85 : 25],
      [amp * Math.sin(fase), correr ? 85 : 25],
    ],
    dy: 0,
  };
};

const esqueleto = (accion: Accion, s: number): Esq => {
  const resp = Math.sin(s / 14) * 1.2;
  switch (accion) {
    case "caminar":
      return marcha(s, false);
    case "correr":
      return marcha(s, true);
    case "agachado":
      return { cad: [-14, -50 + resp], tob: [[16, -6], [-6, -6]], inclin: 38, cabeza: -10, brazos: [[62, 70], [56, 80]], dy: 0 };
    case "cubrirse": {
      const tiembla = Math.sin(s * 1.9) * 1.5;
      return { cad: [-14, -48], tob: [[16, -6], [-6, -6]], inclin: 46 + tiembla, cabeza: 18, brazos: [[150, 120], [142, 128]], dy: 0 };
    }
    case "mirar":
      return { cad: [0, -94 + resp], tob: [[8, -6], [-8, -6]], inclin: -7, cabeza: -26, brazos: [[34 + Math.sin(s / 9) * 4, 70], [-8, 20]], dy: 0 };
    case "señalar":
      return { cad: [0, -94 + resp], tob: [[8, -6], [-8, -6]], inclin: -3, cabeza: -18, brazos: [[118, 8], [-10, 20]], dy: 0 };
    case "celebrar": {
      const salto = Math.max(0, Math.sin(s / 5)) * 16;
      const k = Math.sin(s / 5);
      return { cad: [0, -94 + (salto > 0 ? 0 : 4)], tob: [[8, -6 - salto * 0.3], [-8, -6 - salto * 0.3]], inclin: -4, cabeza: -10, brazos: [[168 + k * 8, 10], [160 - k * 8, 14]], dy: salto };
    }
    case "sentado":
      return { cad: [-6, -52], tob: [[40, -6], [32, -6]], inclin: 4, cabeza: 0, brazos: [[30, 40], [24, 50]], dy: 0 };
    case "tumbado":
      return { cad: [0, -94], tob: [[4, -6], [-4, -6]], inclin: 0, cabeza: 6, brazos: [[176, 40], [170, 46]], dy: 0 };
    default:
      return { cad: [0, -94 + resp], tob: [[7, -6], [-7, -6]], inclin: 0, cabeza: 0, brazos: [[6, 12], [-6, 14]], dy: 0 };
  }
};

const Seg: React.FC<{ a: P; b: P; w: number; c: string }> = ({ a, b, w, c }) => (
  <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={c} strokeWidth={w} strokeLinecap="round" />
);

const Pelo: React.FC<{ r: Ropa; detras?: boolean }> = ({ r, detras }) => {
  const c = r.pelo;
  if (detras) {
    if (r.peinado === 3) return <path d="M-8,-8 Q-22,4 -18,26 Q-12,14 -4,4 Z" fill={c} />;
    if (r.peinado === 1) return <circle cx={-10} cy={-14} r={6.5} fill={c} />;
    return null;
  }
  switch (r.peinado) {
    case 2:
      return (
        <g fill={c}>
          {[[-9, -9], [-5, -14], [1, -15.5], [7, -13], [10, -7], [-11, -2]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={5} />
          ))}
        </g>
      );
    case 4:
      return (
        <g>
          <path d="M-11,-4 Q-12,-17 1,-17 Q12,-17 12,-6 Z" fill={r.top === "#4F7FD0" ? "#C8342A" : "#2E3A4E"} />
          <path d="M6,-7 L19,-5 L18,-2 L6,-3 Z" fill={r.top === "#4F7FD0" ? "#A02A22" : "#1E2838"} />
          <path d="M-11,-4 Q-12,4 -9,6 L-8,-3 Z" fill={c} />
        </g>
      );
    default:
      return <path d="M-11,2 Q-13,-16 1,-16 Q12,-16 12,-6 Q6,-9 2,-7 L-3,-4 Q-6,2 -11,2 Z" fill={c} />;
  }
};

/** Cabeza en 3/4 mirando a +x, centrada en (0,0) (radio ≈ 12). */
const Cabeza: React.FC<{ r: Ropa; gesto: Gesto; parpadeo: boolean }> = ({ r, gesto, parpadeo }) => {
  const sombra = mezclar(r.piel, "#000000", 0.22);
  const ojoRy = gesto === "miedo" || gesto === "sorpresa" ? 2.8 : gesto === "alerta" ? 2.3 : 1.8;
  const ojoRx = gesto === "miedo" || gesto === "sorpresa" ? 2.1 : 1.8;
  const cejaY = gesto === "miedo" || gesto === "sorpresa" ? -7.5 : gesto === "decidido" ? -5 : -6;
  // cejas: miedo → suben por dentro; decidido → bajan por dentro
  const ceja = (cx: number) => {
    const dentro = cx < 4 ? 1 : -1;
    const inc = gesto === "miedo" ? -1.6 : gesto === "decidido" ? 1.4 : 0;
    return `M${cx - 2.6},${cejaY + (dentro > 0 ? 0 : inc)} L${cx + 2.6},${cejaY + (dentro > 0 ? inc : 0)}`;
  };
  return (
    <g>
      <Pelo r={r} detras />
      <ellipse cx={-9} cy={0} rx={2.4} ry={3.4} fill={sombra} />
      <ellipse cx={1} cy={-1} rx={11} ry={12.5} fill={r.piel} />
      <path d="M-6,-12 Q-12,-6 -10,4 Q-7,10 -1,11.5 Q-8,4 -6,-12 Z" fill={sombra} opacity={0.35} />
      {/* ojos (3/4: el lejano más estrecho) */}
      {parpadeo && gesto !== "miedo" && gesto !== "sorpresa" ? (
        <g stroke="#1A1412" strokeWidth={1.1} strokeLinecap="round">
          <path d="M-0.5,-2 L3,-2" />
          <path d="M6.2,-2 L9.2,-2" />
        </g>
      ) : gesto === "alivio" ? (
        <g stroke="#1A1412" strokeWidth={1.2} fill="none" strokeLinecap="round">
          <path d="M-0.5,-1.6 Q1.3,-3.6 3.1,-1.6" />
          <path d="M6,-1.6 Q7.7,-3.6 9.4,-1.6" />
        </g>
      ) : (
        <g>
          <ellipse cx={1.3} cy={-2} rx={ojoRx} ry={ojoRy} fill="#fff" />
          <ellipse cx={7.7} cy={-2} rx={ojoRx * 0.8} ry={ojoRy} fill="#fff" />
          <circle cx={1.9} cy={-2 + (gesto === "miedo" ? -0.4 : 0)} r={1.15} fill="#1A1412" />
          <circle cx={8.1} cy={-2 + (gesto === "miedo" ? -0.4 : 0)} r={1.05} fill="#1A1412" />
        </g>
      )}
      <g stroke={mezclar(r.pelo, "#000000", 0.1)} strokeWidth={1.3} strokeLinecap="round">
        <path d={ceja(1.3)} />
        <path d={ceja(7.7)} />
      </g>
      {/* nariz */}
      <path d="M5.6,-0.6 L8.6,3.6 L5.8,4" fill="none" stroke={sombra} strokeWidth={1} strokeLinecap="round" />
      {/* boca */}
      {gesto === "miedo" ? (
        <path d="M2,8.6 Q5,5.6 8,8.6 Q5,10.2 2,8.6 Z" fill="#5A1E18" />
      ) : gesto === "sorpresa" ? (
        <ellipse cx={5} cy={8} rx={1.9} ry={2.4} fill="#5A1E18" />
      ) : gesto === "alivio" ? (
        <path d="M1.4,6.6 Q5,10.6 8.6,6.6 Q5,8 1.4,6.6 Z" fill="#7A2A22" stroke="#7A2A22" strokeWidth={0.8} />
      ) : gesto === "alerta" ? (
        <ellipse cx={5} cy={7.6} rx={1.5} ry={1.1} fill="#5A1E18" />
      ) : (
        <path d="M2.6,7.6 L7.4,7.4" stroke="#6B2B22" strokeWidth={1.1} strokeLinecap="round" />
      )}
      <Pelo r={r} />
      {/* sudor (miedo) */}
      {gesto === "miedo" ? <path d="M-7,-9 q-1.6,3 0,4 q1.6,-1 0,-4 Z" fill="#CFEAFF" /> : null}
    </g>
  );
};

/** Una persona completa. `s`: avance en unidades (caminar/correr) o tiempo (resto de acciones). */
export const Humano: React.FC<{
  x: number;
  y: number;
  escala?: number;
  mira?: number;
  ropa?: Ropa;
  accion?: Accion;
  s?: number;
  gesto?: Gesto;
  sombra?: boolean;
  tu?: boolean;
}> = ({ x, y, escala = 1, mira = 1, ropa = ROPAS[0], accion = "quieto", s = 0, gesto = "alerta", sombra = true, tu = false }) => {
  const q = esqueleto(accion, s);
  const r = ropa;
  const topOsc = mezclar(r.top, "#000000", 0.26);
  const pantOsc = mezclar(r.pant, "#000000", 0.25);
  const parpadeo = Math.floor(s / 3 + x) % 47 === 0;
  // torso: de la cadera al hombro, inclinado
  const hombro = sum(q.cad, rot([0, -52], q.inclin));
  const cuello = sum(q.cad, rot([0, -60], q.inclin));
  const cab = sum(cuello, rot([0, -13], q.inclin + q.cabeza));
  const pierna = (tob: P, c: string, zc: string) => {
    const rod = ik(q.cad, tob, MUSLO, ESPINILLA, 1);
    return (
      <g>
        <Seg a={q.cad} b={rod} w={15} c={c} />
        <Seg a={rod} b={tob} w={12} c={c} />
        <path d={`M${tob[0] - 5},${tob[1] - 3} L${tob[0] + 12},${tob[1] + 1} Q${tob[0] + 14},${tob[1] + 6} ${tob[0] + 9},${tob[1] + 6} L${tob[0] - 6},${tob[1] + 6} Z`} fill={zc} />
      </g>
    );
  };
  const brazo = ([a1, a2]: [number, number], c: string, adelante: boolean) => {
    const h = sum(hombro, rot([adelante ? 2 : -2, 4], q.inclin));
    const codo = sum(h, rot([0, 30], -a1));
    const mu = sum(codo, rot([0, 27], -a1 - a2));
    return (
      <g>
        <Seg a={h} b={codo} w={11} c={c} />
        <Seg a={codo} b={mu} w={9} c={c} />
        <circle cx={mu[0]} cy={mu[1]} r={4.8} fill={r.piel} />
      </g>
    );
  };
  const cuerpo = (
    <g transform={`translate(0,${-q.dy})`}>
      {brazo(q.brazos[1], topOsc, false)}
      {pierna(q.tob[1], pantOsc, mezclar(r.zap, "#000000", 0.2))}
      {/* torso */}
      <g transform={`translate(${q.cad[0]},${q.cad[1]}) rotate(${q.inclin})`}>
        {r.falda ? <path d="M-13,-4 L13,-4 L17,22 L-17,22 Z" fill={r.pant} /> : null}
        <path d="M-12,-56 Q2,-62 14,-55 L13,2 Q0,6 -12,2 Z" fill={r.top} />
        <path d="M-12,-56 Q-5,-59 -1,-58 L-2,4 Q-7,4 -12,2 Z" fill={topOsc} opacity={0.6} />
        <path d="M-12,-6 L13,-6" stroke={topOsc} strokeWidth={2} opacity={0.6} />
        <rect x={-3} y={-66} width={8} height={10} fill={mezclar(r.piel, "#000000", 0.2)} />
      </g>
      {pierna(q.tob[0], r.pant, r.zap)}
      <g transform={`translate(${cab[0]},${cab[1]}) rotate(${q.inclin + q.cabeza})`}>
        <Cabeza r={r} gesto={gesto} parpadeo={parpadeo} />
      </g>
      {brazo(q.brazos[0], r.top, true)}
    </g>
  );
  const tumbado = accion === "tumbado";
  return (
    <g transform={`translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${(escala * mira).toFixed(3)},${escala.toFixed(3)})`}>
      {tu ? <ellipse cx={0} cy={0} rx={tumbado ? 110 : 34} ry={8} fill="none" stroke="#FFD27A" strokeWidth={4} opacity={0.9} /> : null}
      {sombra ? <ellipse cx={tumbado ? 0 : 3} cy={0} rx={tumbado ? 100 : accion === "agachado" || accion === "cubrirse" ? 30 : 24} ry={5} fill="#000" opacity={0.32} /> : null}
      {tumbado ? <g transform="translate(-92,-13) rotate(90)">{cuerpo}</g> : cuerpo}
    </g>
  );
};

/**
 * Multitud: personas con ropa distinta que corren (o caminan) con ritmo propio,
 * escaladas por profundidad. `huir`: miran atrás de vez en cuando.
 */
export const Gentio: React.FC<{
  t: number;
  n?: number;
  x0: number;
  x1: number;
  suelo: number;
  dir?: number;
  semilla?: number;
  escala?: number;
  vel?: number;
  prof?: number;
  accion?: Accion;
}> = ({ t, n = 8, x0, x1, suelo, dir = 1, semilla = 3, escala = 0.5, vel = 6, prof = 20, accion = "correr" }) => {
  const r = azar(semilla);
  const span = x1 - x0;
  const gente = Array.from({ length: n }).map((_, i) => {
    const off = r() * span;
    const v = vel * (0.8 + r() * 0.45);
    const dy = r() * prof;
    const ropa = ROPAS[Math.floor(r() * ROPAS.length)];
    const x = x0 + ((((off + dir * t * v) % span) + span) % span);
    const k = escala * (0.88 + (dy / Math.max(1, prof)) * 0.24);
    const gesto: Gesto = r() > 0.5 ? "miedo" : "sorpresa";
    return { x, dy, ropa, s: (t * v) / k, i, k, gesto };
  });
  gente.sort((a, b) => a.dy - b.dy);
  return (
    <g>
      {gente.map((g) => (
        <Humano key={g.i} x={g.x} y={suelo + g.dy} escala={g.k} mira={dir} ropa={g.ropa} accion={accion} s={accion === "correr" || accion === "caminar" ? g.s : t + g.i * 13} gesto={g.gesto} />
      ))}
    </g>
  );
};
