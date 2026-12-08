/**
 * MODEL SHEET de Godzilla (interpretación ilustrada 2D del diseño de 2019).
 * Una única definición de formas que se reutiliza en TODOS los planos:
 *  - cuerpo robusto bípedo, cabeza relativamente pequeña, cuello potente
 *  - piel gris carbón con escamas y textura de roca
 *  - placas dorsales grandes e irregulares (tres filas, la central mayor)
 *  - cola larga y pesada que nace de la pelvis
 *  - antes del aliento: energía azul que recorre las placas de la cola al cuello
 *
 * Coordenadas locales: mira a la derecha (+x), suelo en y = 0, altura ≈ 1000
 * unidades (≈ 120 m). Articulaciones: cadera → rodilla → tobillo (cinemática
 * inversa de dos huesos), hombro → codo → mano, cola por segmentos desde la pelvis.
 */
import React from "react";
import { C, mezclar } from "./estilo";

export type PoseGz = {
  piernaCerca?: [number, number]; // tobillo de la pierna cercana (local)
  piernaLejos?: [number, number];
  cuerpo?: [number, number]; // desplazamiento de la cadera
  inclin?: number; // inclinación del torso (grados, + = hacia delante)
  cabeza?: number; // giro de cuello y cabeza (grados, + = hacia abajo)
  boca?: number; // 0..1
  brillo?: number; // 0..1 intensidad de las placas
  avance?: number; // 0..1 recorrido del brillo de la cola al cuello
  cola?: number; // giro de la cola desde la pelvis (grados)
  colaOnda?: number; // fase de la ondulación
  colaAmp?: number; // amplitud de la ondulación (grados)
  brazo?: number; // balanceo de brazos (grados)
};

const CADERA: [number, number] = [0, -440];
const MUSLO = 225;
const ESPINILLA = 215;
const TOBILLO_Y = -55;

type P = [number, number];
const rot = ([x, y]: P, g: number): P => {
  const r = (g * Math.PI) / 180;
  return [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)];
};
const sum = (a: P, b: P): P => [a[0] + b[0], a[1] + b[1]];

/** Cinemática inversa de dos huesos: rodilla hacia delante (+x). */
export const ik = (cad: P, tob: P, l1: number, l2: number, adelante = 1): P => {
  const dx = tob[0] - cad[0];
  const dy = tob[1] - cad[1];
  const d = Math.min(Math.hypot(dx, dy), l1 + l2 - 0.5);
  const a = Math.atan2(dy, dx);
  const b = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  const ang = a - adelante * b;
  return [cad[0] + l1 * Math.cos(ang), cad[1] + l1 * Math.sin(ang)];
};

/** Hueso con volumen: lados curvos y extremos redondeados (no se estira: largo fijo). */
const Hueso: React.FC<{ a: P; b: P; wa: number; wb: number; bulto?: number; fill: string; tex?: boolean }> = ({ a, b, wa, wb, bulto = 0, fill, tex = true }) => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L = Math.hypot(dx, dy) || 1;
  const n: P = [-dy / L, dx / L];
  const m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const wm = Math.max(wa, wb) / 2 + bulto;
  const p1 = sum(a, [n[0] * wa / 2, n[1] * wa / 2]);
  const p2 = sum(b, [n[0] * wb / 2, n[1] * wb / 2]);
  const p3 = sum(b, [-n[0] * wb / 2, -n[1] * wb / 2]);
  const p4 = sum(a, [-n[0] * wa / 2, -n[1] * wa / 2]);
  const c1 = sum(m, [n[0] * wm, n[1] * wm]);
  const c2 = sum(m, [-n[0] * wm, -n[1] * wm]);
  const d = `M${p1} Q${c1} ${p2} L${p3} Q${c2} ${p4} Z`;
  return (
    <g>
      <path d={d} fill={fill} />
      <circle cx={a[0]} cy={a[1]} r={wa / 2} fill={fill} />
      <circle cx={b[0]} cy={b[1]} r={wb / 2} fill={fill} />
      {tex ? <path d={d} fill="url(#gzEscamas)" opacity={0.55} /> : null}
    </g>
  );
};

/** Placa dorsal irregular (forma de hoja con picos). Base sobre y = 0, punta hacia -y. */
const formaPlaca = (w: number, h: number, v: number) => {
  const j = (k: number) => 1 + 0.12 * Math.sin(v * 7.1 + k * 2.3);
  const pts: P[] = [
    [-w / 2, 0],
    [-w * 0.44, -h * 0.3 * j(1)],
    [-w * 0.63 * j(2), -h * 0.4],
    [-w * 0.33, -h * 0.55 * j(3)],
    [-w * 0.45 * j(4), -h * 0.7],
    [-w * 0.14, -h * 0.82],
    [w * 0.02, -h],
    [w * 0.16, -h * 0.8 * j(5)],
    [w * 0.4 * j(6), -h * 0.84],
    [w * 0.3, -h * 0.58],
    [w * 0.52 * j(7), -h * 0.52],
    [w * 0.4, -h * 0.26],
    [w / 2, 0],
  ];
  return "M" + pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" L") + " Z";
};

/** Línea del lomo (relativa a la cadera) donde nacen las placas: del cuello a la base de la cola. */
const LOMO: P[] = [
  [185, -470],
  [150, -440],
  [105, -405],
  [55, -355],
  [5, -290],
  [-45, -215],
  [-90, -140],
  [-125, -70],
];
const TAM_LOMO = [80, 125, 175, 215, 225, 205, 170, 135];

/** Ángulos base de la cola (cuelga y luego descansa sobre el suelo). */
const COLA_ANG = [140, 142, 145, 149, 154, 160, 166, 171, 175, 178, 180, 181, 182, 182, 182, 182];
const COLA_SEG = 80;

export const puntosCola = (pose: PoseGz, cad: P) => {
  const base: P = sum(cad, [-125, -5]);
  const pts: P[] = [base];
  const N = COLA_ANG.length;
  let p = base;
  const amp = pose.colaAmp ?? 0;
  const fase = pose.colaOnda ?? 0;
  for (let i = 0; i < N; i++) {
    const ang = COLA_ANG[i] + (pose.cola ?? 0) * (1 - i / (N * 1.6)) + amp * Math.sin(fase - i * 0.45) * (i / N);
    const r = (ang * Math.PI) / 180;
    p = [p[0] + COLA_SEG * Math.cos(r), p[1] + COLA_SEG * Math.sin(r)];
    pts.push(p);
  }
  // la cola descansa sobre el suelo: nunca lo atraviesa
  const anchos = pts.map((_, i) => 150 * Math.pow(1 - i / (N + 1), 0.9) + 10);
  const apoyados = pts.map((q, i) => [q[0], Math.min(q[1], -anchos[i] * 0.42)] as P);
  return { pts: apoyados, anchos };
};

const Cola: React.FC<{ pose: PoseGz; cad: P; luz: string }> = ({ pose, cad }) => {
  const { pts, anchos } = puntosCola(pose, cad);
  const arriba: P[] = [];
  const abajo: P[] = [];
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const L = Math.hypot(dx, dy) || 1;
    const n: P = [-dy / L, dx / L]; // hacia arriba cuando la cola va a la izquierda
    arriba.push(sum(p, [(n[0] * anchos[i]) / 2, (n[1] * anchos[i]) / 2]));
    abajo.push(sum(p, [(-n[0] * anchos[i]) / 2, (-n[1] * anchos[i]) / 2]));
  });
  const suave = (q: P[]) => {
    let d = `${q[0][0].toFixed(1)},${q[0][1].toFixed(1)}`;
    for (let i = 1; i < q.length - 1; i++) {
      const m: P = [(q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2];
      d += ` Q${q[i][0].toFixed(1)},${q[i][1].toFixed(1)} ${m[0].toFixed(1)},${m[1].toFixed(1)}`;
    }
    d += ` L${q[q.length - 1][0].toFixed(1)},${q[q.length - 1][1].toFixed(1)}`;
    return d;
  };
  const punta = pts[pts.length - 1];
  const d = `M${suave(arriba)} L${punta[0]},${punta[1]} L${suave([...abajo].reverse())} Z`;
  // placas pequeñas a lo largo de la cola
  const placas = pts.slice(1, 11).map((p, k) => {
    const i = k + 1;
    const a = pts[i - 1];
    const b = pts[i + 1];
    const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI + 180; // tangente apuntando al cuerpo
    const top = arriba[i];
    return { x: top[0], y: top[1], ang, h: 90 * (1 - k / 11) + 18, w: 70 * (1 - k / 12) + 18, idx: 8 + k };
  });
  return (
    <g>
      <PlacasFila placas={placas} pose={pose} />
      <path d={d} fill={C.gz} />
      <path d={d} fill="url(#gzEscamas)" opacity={0.6} />
      <path d={d} fill="url(#gzLuz)" />
      <path d={`M${suave(abajo)}`} fill="none" stroke={C.gzBorde} strokeWidth={6} opacity={0.5} />
    </g>
  );
};

type PlacaDato = { x: number; y: number; ang: number; h: number; w: number; idx: number };
const TOTAL_PLACAS = 19;

/** Brillo de cada placa: el azul avanza de la punta de la cola (idx alto) al cuello (idx 0). */
const brilloPlaca = (pose: PoseGz, idx: number) => {
  const b = pose.brillo ?? 0;
  if (b <= 0) return 0;
  const av = pose.avance ?? 1;
  const pos = 1 - idx / TOTAL_PLACAS; // 0 en la cola, 1 en el cuello
  const k = Math.max(0, Math.min(1, (av * 1.25 - pos) / 0.25));
  return b * k;
};

const PlacasFila: React.FC<{ placas: PlacaDato[]; pose: PoseGz; trasera?: boolean }> = ({ placas, pose, trasera = false }) => (
  <g>
    {placas.map((p, i) => {
      const g = brilloPlaca(pose, p.idx);
      const esc = trasera ? 0.82 : 1;
      const forma = formaPlaca(p.w * esc, p.h * esc, p.idx + (trasera ? 3 : 0));
      const base = trasera ? C.placaOscura : C.placa;
      return (
        <g key={i} transform={`translate(${p.x + (trasera ? -14 : 0)},${p.y + (trasera ? 8 : 0)}) rotate(${p.ang - 90 + 18})`}>
          {g > 0.02 ? <path d={forma} fill={C.azul} opacity={0.75 * g} filter="url(#gzHalo)" transform="scale(1.15)" /> : null}
          <path d={forma} fill={mezclar(base, trasera ? "#3FB8E8" : C.azul, g)} stroke={mezclar(C.gzBorde, "#BFF4FF", g)} strokeWidth={4} />
          {!trasera ? <path d={forma} fill="none" stroke={mezclar(C.placaClara, C.azulBlanco, g)} strokeWidth={3} opacity={0.6} transform="translate(-3,-3) scale(0.82)" /> : null}
          {!trasera ? <path d={`M0,0 L${p.w * 0.02},${-p.h * 0.9}`} stroke={mezclar(C.placaOscura, C.azulBlanco, g)} strokeWidth={4} opacity={0.6} /> : null}
        </g>
      );
    })}
  </g>
);

/** Definiciones (texturas, luz, halo). Se incluyen una vez por SVG que dibuje a Godzilla. */
export const GzDefs: React.FC<{ flip?: boolean }> = ({ flip = false }) => (
  <defs>
    <pattern id="gzEscamas" width="34" height="28" patternUnits="userSpaceOnUse">
      <path d="M2,8 q6,-7 13,0 q-6,7 -13,0 Z M18,22 q6,-7 13,0 q-6,7 -13,0 Z M20,4 q4,-4 9,0" fill="none" stroke={C.gzOscuro} strokeWidth="2.2" />
      <path d="M8,18 l5,-2 M26,12 l4,3 M3,25 l6,1" stroke={C.gzClaro} strokeWidth="1.8" opacity="0.8" />
    </pattern>
    <linearGradient id="gzLuz" x1={flip ? "1" : "0"} y1="0" x2={flip ? "0" : "1"} y2="0.25">
      <stop offset="0" stopColor="#F2A985" stopOpacity="0.28" />
      <stop offset="0.35" stopColor="#000" stopOpacity="0" />
      <stop offset="1" stopColor="#0A0B14" stopOpacity="0.45" />
    </linearGradient>
    <filter id="gzHalo" x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation="14" />
    </filter>
  </defs>
);

/** Punto de la boca (local) para el origen del aliento atómico. */
export const bocaGz = (pose: PoseGz): P => {
  const cad = sum(CADERA, pose.cuerpo ?? [0, 0]);
  const N: P = [215, -490];
  const local = sum(N, rot([138, 4], pose.cabeza ?? 0));
  return sum(cad, rot(local, pose.inclin ?? 0));
};

/** Postura de marcha sin patinar: cada pie se apoya en su huella mientras la cadera avanza. */
export const marchaGz = (s: number, zancada = 300): Pick<PoseGz, "piernaCerca" | "piernaLejos" | "cuerpo" | "brazo"> => {
  const pie = (desfase: number): [number, number] => {
    const c = s / zancada + desfase;
    const n = Math.floor(c);
    const u = c - n;
    const Xn = (n - desfase) * zancada + 0.3 * zancada;
    if (u < 0.6) return [Xn - s, TOBILLO_Y];
    const k = (u - 0.6) / 0.4;
    const e = k * k * (3 - 2 * k);
    return [Xn + e * zancada - s, TOBILLO_Y - Math.sin(Math.PI * k) * 70];
  };
  const fase = (s / zancada) * Math.PI * 2;
  return { piernaCerca: pie(0), piernaLejos: pie(0.5), cuerpo: [0, -10 * Math.abs(Math.sin(fase))], brazo: 8 * Math.sin(fase) };
};

const Pierna: React.FC<{ cad: P; tob: P; fill: string }> = ({ cad, tob, fill }) => {
  const rod = ik(cad, tob, MUSLO, ESPINILLA, 1);
  return (
    <g>
      <Hueso a={cad} b={rod} wa={215} wb={135} bulto={22} fill={fill} />
      <Hueso a={rod} b={tob} wa={135} wb={100} bulto={6} fill={fill} />
      {/* pie: talón, planta y tres dedos con garras; apoyado cuando tob.y = -55 */}
      <g transform={`translate(${tob[0]},${tob[1]})`}>
        <path d="M-62,-10 Q-70,40 -58,55 L118,55 Q128,40 112,22 Q70,-6 30,-22 Q-20,-30 -62,-10 Z" fill={fill} />
        <path d="M-62,-10 Q-70,40 -58,55 L118,55 Q128,40 112,22 Q70,-6 30,-22 Q-20,-30 -62,-10 Z" fill="url(#gzEscamas)" opacity={0.55} />
        <path d="M70,40 l38,12 l-30,4 Z M30,42 l40,12 l-34,3 Z M100,30 l30,20 l-26,5 Z" fill={C.placaClara} stroke={C.gzBorde} strokeWidth={2} />
        <path d="M-58,55 L118,55" stroke={C.gzBorde} strokeWidth={5} opacity={0.5} />
      </g>
    </g>
  );
};

const Brazo: React.FC<{ hombro: P; ang: number; fill: string }> = ({ hombro, ang, fill }) => {
  const codo = sum(hombro, rot([125, 0], 70 + ang));
  const mano = sum(codo, rot([110, 0], -8 + ang * 0.5));
  const d = rot([1, 0], -8 + ang * 0.5);
  return (
    <g>
      <Hueso a={hombro} b={codo} wa={66} wb={50} bulto={6} fill={fill} />
      <Hueso a={codo} b={mano} wa={50} wb={38} fill={fill} />
      {[-14, 0, 14].map((o, i) => {
        const base = sum(mano, [-d[1] * o, d[0] * o]);
        const tip = sum(base, rot([34, 0], -8 + ang * 0.5 + 35 + i * 6));
        return <path key={i} d={`M${base} L${tip} L${sum(base, [d[0] * 8, d[1] * 8 + 6])} Z`} fill={C.placaClara} stroke={C.gzBorde} strokeWidth={2} />;
      })}
    </g>
  );
};

/** Torso + cuello + cabeza (relativo a la cadera). */
const TORSO =
  "M-160,40 L-150,-60 Q-125,-160 -60,-250 Q10,-350 100,-420 Q150,-462 196,-512 L252,-468 Q262,-420 258,-372 Q262,-320 240,-268 Q218,-170 192,-110 Q150,-20 70,25 Q-60,45 -160,40 Z";
const VIENTRE = "M256,-380 Q262,-320 240,-268 Q215,-170 190,-110 Q150,-20 70,25 L60,0 Q130,-40 170,-120 Q200,-200 210,-300 Q214,-360 225,-400 Z";

const Cabeza: React.FC<{ pose: PoseGz }> = ({ pose }) => {
  const boca = pose.boca ?? 0;
  const g = pose.brillo ?? 0;
  const ab = boca * 26; // grados de apertura de la mandíbula
  return (
    <g>
      {/* mandíbula inferior: gira desde la bisagra */}
      <g transform={`rotate(${ab} 30 8)`}>
        <path d="M-5,14 Q40,30 118,16 Q126,24 112,34 Q60,46 5,40 Z" fill={C.gzOscuro} />
        {boca > 0.05 ? <path d="M40,18 l6,-9 l5,9 M62,18 l6,-9 l5,9 M84,16 l6,-9 l5,9 M104,15 l5,-8 l5,8" fill="#E9E2D2" stroke="#E9E2D2" strokeWidth={2} /> : null}
      </g>
      {/* interior de la boca (azul cuando dispara) */}
      {boca > 0.05 ? <path d={`M20,10 L125,8 L${110},${10 + boca * 40} Q60,${16 + boca * 36} 18,18 Z`} fill={g > 0.6 ? mezclar("#7A2E2E", C.azulBlanco, (g - 0.6) / 0.4) : "#5A2626"} /> : null}
      {/* cráneo y hocico */}
      <path d="M-20,-6 Q-6,-40 40,-44 Q90,-42 118,-28 Q136,-18 142,-4 Q140,8 128,10 L20,12 Q-8,14 -20,-6 Z" fill={C.gz} />
      <path d="M-20,-6 Q-6,-40 40,-44 Q90,-42 118,-28 Q136,-18 142,-4 Q140,8 128,10 L20,12 Q-8,14 -20,-6 Z" fill="url(#gzEscamas)" opacity={0.6} />
      {boca > 0.05 ? <path d="M48,10 l6,9 l5,-9 M70,10 l6,9 l5,-9 M92,10 l6,9 l5,-9 M112,9 l5,8 l5,-8" fill="#E9E2D2" stroke="#E9E2D2" strokeWidth={2} /> : null}
      {/* ceja, ojo, fosa nasal */}
      <path d="M56,-30 Q76,-38 98,-28" fill="none" stroke={C.gzBorde} strokeWidth={7} strokeLinecap="round" />
      <ellipse cx={80} cy={-20} rx={9} ry={6} fill="#E8B24C" />
      <circle cx={82} cy={-20} r={3.5} fill="#1A1208" />
      <circle cx={132} cy={-14} r={3.5} fill={C.gzBorde} />
      <path d="M-14,-4 Q10,-14 30,-8" fill="none" stroke={C.gzOscuro} strokeWidth={4} opacity={0.6} />
    </g>
  );
};

export const GodzillaCuerpo: React.FC<{ pose: PoseGz }> = ({ pose }) => {
  const cad = sum(CADERA, pose.cuerpo ?? [0, 0]);
  const inc = pose.inclin ?? 0;
  const tobC = pose.piernaCerca ?? [45, TOBILLO_Y];
  const tobL = pose.piernaLejos ?? [-55, TOBILLO_Y];
  const placasLomo: PlacaDato[] = LOMO.map((p, i) => {
    const a = LOMO[Math.max(0, i - 1)];
    const b = LOMO[Math.min(LOMO.length - 1, i + 1)];
    const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI + 180;
    return { x: p[0], y: p[1], ang, h: TAM_LOMO[i], w: TAM_LOMO[i] * 0.62, idx: i };
  });
  const brazoAng = pose.brazo ?? 0;
  return (
    <g>
      {/* pierna y brazo lejanos (más oscuros, detrás) */}
      <Pierna cad={sum(cad, [-25, -8])} tob={tobL} fill={C.gzOscuro} />
      <Cola pose={pose} cad={cad} luz="" />
      <g transform={`translate(${cad[0]},${cad[1]}) rotate(${inc})`}>
        <Brazo hombro={[130, -315]} ang={-brazoAng} fill={C.gzOscuro} />
        <PlacasFila placas={placasLomo} pose={pose} trasera />
        <PlacasFila placas={placasLomo} pose={pose} />
        <PlacasFila placas={placasLomo.map((p) => ({ ...p, x: p.x + 16, y: p.y + 14, h: p.h * 0.62, w: p.w * 0.7, idx: p.idx }))} pose={pose} />
        <path d={TORSO} fill={C.gz} />
        <path d={TORSO} fill="url(#gzEscamas)" opacity={0.6} />
        <path d={VIENTRE} fill={C.gzOscuro} opacity={0.7} />
        <path d="M222,-360 q-14,4 -8,14 M226,-320 q-14,4 -9,14 M222,-280 q-14,4 -10,14 M212,-240 q-14,4 -10,14 M198,-200 q-14,4 -10,14 M182,-160 q-14,4 -10,14" stroke={C.gzClaro} strokeWidth={4} fill="none" opacity={0.6} />
        <path d={TORSO} fill="url(#gzLuz)" />
        <g transform={`translate(215,-490) rotate(${pose.cabeza ?? 0})`}>
          <Cabeza pose={pose} />
        </g>
      </g>
      <Pierna cad={sum(cad, [10, 8])} tob={tobC} fill={C.gz} />
      <g transform={`translate(${cad[0]},${cad[1]}) rotate(${inc})`}>
        <Brazo hombro={[160, -330]} ang={brazoAng} fill={C.gz} />
      </g>
    </g>
  );
};

/** Godzilla colocado en la escena: (x, y) = punto en el suelo bajo la cadera, escala en px por unidad. */
export const Godzilla: React.FC<{ x: number; y: number; escala: number; mira?: number; pose?: PoseGz }> = ({ x, y, escala, mira = 1, pose = {} }) => (
  <g transform={`translate(${x},${y}) scale(${escala * mira},${escala})`}>
    <GodzillaCuerpo pose={pose} />
  </g>
);

/** Pie visto desde arriba (plano elevado de la ronda 1): espinilla que baja y pie con cuatro dedos. */
export const PieDesdeArriba: React.FC<{ x: number; y: number; escala: number; alturaFuera?: number }> = ({ x, y, escala, alturaFuera = 900 }) => (
  <g transform={`translate(${x},${y}) scale(${escala})`}>
    {/* espinilla: sale por arriba del cuadro */}
    <path d={`M-120,${-alturaFuera} L120,${-alturaFuera} L135,-40 Q0,10 -135,-40 Z`} fill={C.gz} />
    <path d={`M-120,${-alturaFuera} L120,${-alturaFuera} L135,-40 Q0,10 -135,-40 Z`} fill="url(#gzEscamas)" opacity={0.6} />
    <path d={`M-120,${-alturaFuera} L-135,-40 Q-60,-10 -40,-30 L-50,${-alturaFuera} Z`} fill="#F2A985" opacity={0.12} />
    <path d={`M60,${-alturaFuera} L135,-40 Q100,-20 80,-30 Z`} fill="#000" opacity={0.25} />
    {/* empeine y dedos */}
    <path d="M-170,-40 Q-190,40 -150,90 L-110,120 Q-70,150 -30,128 Q0,160 35,128 Q75,150 110,120 L150,90 Q190,40 170,-40 Q0,-90 -170,-40 Z" fill={C.gz} />
    <path d="M-170,-40 Q-190,40 -150,90 L-110,120 Q-70,150 -30,128 Q0,160 35,128 Q75,150 110,120 L150,90 Q190,40 170,-40 Q0,-90 -170,-40 Z" fill="url(#gzEscamas)" opacity={0.6} />
    <path d="M-95,70 L-80,128 M-10,80 L0,140 M70,72 L82,128" stroke={C.gzBorde} strokeWidth={6} opacity={0.5} />
    {[-118, -40, 42, 120].map((cx, i) => (
      <path key={i} d={`M${cx - 18},${116 + (i === 1 || i === 2 ? 14 : 0)} L${cx},${160 + (i === 1 || i === 2 ? 14 : 0)} L${cx + 18},${116 + (i === 1 || i === 2 ? 14 : 0)} Z`} fill={C.placaClara} stroke={C.gzBorde} strokeWidth={3} />
    ))}
  </g>
);
