/**
 * EL KAIJU — diseño ORIGINAL para este video (no es Godzilla):
 *  · bípedo encorvado, cuerpo casi horizontal, cuello corto y cabeza en cuña acorazada
 *  · dos cuernos largos hacia atrás, ojos ámbar que brillan, mandíbula partida con colmillos
 *  · piernas DIGITÍGRADAS (muslo, rodilla adelante, corvejón atrás, metatarso) y tres dedos
 *    con garras curvas que se clavan en el asfalto
 *  · brazos largos con tres garras de hoz
 *  · lomo de escudos superpuestos con espinas en gancho y FISURAS DE MAGMA que se encienden
 *    de la cola a la cabeza antes del ataque (una ola de calor anaranjada, no un rayo)
 *  · cola gruesa segmentada en anillos, con espinas dorsales, que ondula
 *  · piel pizarra verdosa con escamas hexagonales, vientre claro a bandas
 * Coordenadas locales: suelo en y = 0, mira hacia +x, altura total ≈ 820 (sin cuernos).
 */
import React from "react";
import { P, ik, mezclar } from "./estilo";

export const K = {
  piel: "#3A4741",
  pielOsc: "#202825",
  pielClara: "#5A6A60",
  vientre: "#8F8768",
  vientreOsc: "#625C48",
  placa: "#2A322F",
  placaBorde: "#6D7A70",
  cuerno: "#CFC3A2",
  cuernoOsc: "#7E745E",
  garra: "#E6DDC5",
  garraOsc: "#8F8670",
  ojo: "#FFB52E",
  magma: "#FF7418",
  magmaBlanco: "#FFE9A6",
  boca: "#3E1512",
};

export type PoseK = {
  t?: number;
  cadera?: P;
  inclin?: number;
  pieCerca?: P;
  pieLejos?: P;
  cabeza?: number;
  giro?: number;
  boca?: number;
  carga?: number;
  ataque?: number;
  brazoCerca?: number;
  brazoLejos?: number;
  colaAmp?: number;
  colaFase?: number;
  colaAlza?: number;
  colaLargo?: number;
  hundido?: boolean;
};

const sum = (a: P, b: P): P => [a[0] + b[0], a[1] + b[1]];
const mul = (a: P, k: number): P => [a[0] * k, a[1] * k];
const rot = ([x, y]: P, g: number): P => {
  const r = (g * Math.PI) / 180;
  return [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)];
};
const f1 = (p: P) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;

/** Curva cerrada suave (Catmull-Rom → Bézier) por los puntos. */
export const curvaCerrada = (pts: P[]) => {
  const n = pts.length;
  let d = `M${f1(pts[0])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const c1: P = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: P = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${f1(c1)} ${f1(c2)} ${f1(p2)}`;
  }
  return d + " Z";
};
export const curvaAbierta = (pts: P[]) => {
  const n = pts.length;
  let d = `M${f1(pts[0])}`;
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(n - 1, i + 2)];
    const c1: P = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: P = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${f1(c1)} ${f1(c2)} ${f1(p2)}`;
  }
  return d;
};

/** Hueso con volumen (cápsula ahusada, con bulto de músculo). */
const hueso = (a: P, b: P, wa: number, wb: number, bulto = 0) => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const d: P = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  const n: P = [d[1], -d[0]];
  const m = mul(sum(a, b), 0.5);
  const a1 = sum(a, mul(n, wa / 2));
  const a2 = sum(a, mul(n, -wa / 2));
  const b1 = sum(b, mul(n, wb / 2));
  const b2 = sum(b, mul(n, -wb / 2));
  const m1 = sum(m, mul(n, (wa + wb) / 4 + bulto));
  const m2 = sum(m, mul(n, -(wa + wb) / 4 - bulto * 0.5));
  return `M${f1(a1)} Q${f1(m1)} ${f1(b1)} C${f1(sum(b1, mul(d, wb * 0.55)))} ${f1(sum(b2, mul(d, wb * 0.55)))} ${f1(b2)} Q${f1(m2)} ${f1(a2)} C${f1(sum(a2, mul(d, -wa * 0.55)))} ${f1(sum(a1, mul(d, -wa * 0.55)))} ${f1(a1)} Z`;
};

/** Definiciones (escamas, brillos). `id` evita choques entre instancias. */
export const KaijuDefs: React.FC<{ id: string; luz: string }> = ({ id, luz }) => (
  <defs>
    <pattern id={`${id}-esc`} width={30} height={26} patternUnits="userSpaceOnUse">
      <path d="M0,13 q7.5,-11 15,0 q7.5,-11 15,0 M-7.5,26 q7.5,-11 15,0 q7.5,-11 15,0 q7.5,-11 15,0" fill="none" stroke="#0A0F0D" strokeWidth={1.8} opacity={0.6} />
      <path d="M3,9 q4,-4 8,0 M18,22 q4,-4 8,0" fill="none" stroke="#9FB0A4" strokeWidth={1.2} opacity={0.22} />
    </pattern>
    <pattern id={`${id}-escG`} width={46} height={40} patternUnits="userSpaceOnUse">
      <path d="M0,20 q11.5,-17 23,0 q11.5,-17 23,0 M-11.5,40 q11.5,-17 23,0 q11.5,-17 23,0 q11.5,-17 23,0" fill="none" stroke="#0A0F0D" strokeWidth={2.6} opacity={0.6} />
      <path d="M5,14 q6,-6 12,0 M28,34 q6,-6 12,0" fill="none" stroke="#9FB0A4" strokeWidth={1.6} opacity={0.22} />
    </pattern>
    <linearGradient id={`${id}-vol`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={luz} stopOpacity={0.28} />
      <stop offset="0.45" stopColor="#000" stopOpacity={0} />
      <stop offset="1" stopColor="#000" stopOpacity={0.5} />
    </linearGradient>
    <linearGradient id={`${id}-cuerno`} x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor={K.cuernoOsc} />
      <stop offset="1" stopColor={K.cuerno} />
    </linearGradient>
    <radialGradient id={`${id}-ojo`}>
      <stop offset="0" stopColor="#FFF2B8" />
      <stop offset="0.35" stopColor={K.ojo} stopOpacity={0.9} />
      <stop offset="1" stopColor={K.ojo} stopOpacity={0} />
    </radialGradient>
    <filter id={`${id}-blur`} x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation={9} />
    </filter>
    <filter id={`${id}-blurS`} x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation={3} />
    </filter>
  </defs>
);

/** Marcha sin patinar: cada pie queda clavado en su huella mientras la cadera avanza `s`. */
export const marchaK = (s: number, zancada = 360, alzada = 110) => {
  const pie = (desfase: number): P => {
    const c = s / zancada + desfase;
    const n = Math.floor(c);
    const u = c - n;
    const Xn = (n - desfase) * zancada + 0.35 * zancada;
    if (u < 0.62) return [Xn - s, 0];
    const k = (u - 0.62) / 0.38;
    const e = k * k * (3 - 2 * k);
    return [Xn + e * zancada - s, -Math.sin(Math.PI * k) * alzada];
  };
  const fase = (s / zancada) * Math.PI * 2;
  return {
    pieCerca: pie(0),
    pieLejos: pie(0.5),
    bob: -14 * Math.abs(Math.sin(fase)),
    brazo: 10 * Math.sin(fase),
    /** fracciones de zancada en que cada pie toca el suelo (para sincronizar pisadas) */
  };
};

/** Fotogramas (en s = avance) en que un pie se apoya: útil para el golpe de sonido. */
export const apoyosK = (s0: number, s1: number, zancada = 360) => {
  const r: number[] = [];
  for (const des of [0, 0.5]) {
    for (let n = Math.floor(s0 / zancada) - 1; n <= Math.ceil(s1 / zancada) + 1; n++) {
      const s = (n + 1 - des) * zancada; // u = 0 → pie recién apoyado
      if (s >= s0 && s <= s1) r.push(s);
    }
  }
  return r.sort((a, b) => a - b);
};

type Datos = ReturnType<typeof calcular>;

const calcular = (pose: PoseK) => {
  const t = pose.t ?? 0;
  const inc = pose.inclin ?? 0;
  const H = pose.cadera ?? ([0, -470] as P);
  const resp = Math.sin(t / 22);
  const R = (p: P) => sum(H, rot(p, inc));
  const M = R([120, -95 + resp * 3]);
  const S = R([232, -186]);
  const N = R([322, -224]);
  const B = R([382, -236]);
  // cola: de la raíz a la punta
  const amp = pose.colaAmp ?? 26;
  const fase = pose.colaFase ?? t / 14;
  const alza = pose.colaAlza ?? 0;
  const cola: P[] = [];
  const anchoCola: number[] = [];
  const NC = 13;
  for (let k = 1; k <= NC; k++) {
    const u = k / NC;
    const x = -u * 820 * (pose.colaLargo ?? 1);
    const y = 30 * u + 400 * Math.pow(u, 1.5) * (1 - alza) - alza * 260 * u * u + amp * Math.sin(fase - u * 4.2) * u * 1.6;
    cola.push(sum(H, rot([x, y], inc * (1 - u) * 0.6)));
    anchoCola.push(Math.max(5, 112 * Math.pow(1 - u, 0.85)));
  }
  // espina completa: punta de la cola → base de la cabeza
  const espina: P[] = [...cola.slice().reverse(), H, M, S, N, B];
  const arriba = [...anchoCola.slice().reverse(), 108, 124 + resp * 4, 108, 74, 58];
  const abajo = [...anchoCola.slice().reverse().map((w) => w * 0.95), 116, 142 + resp * 7, 122, 70, 54];
  const normales: P[] = espina.map((p, i) => {
    const a = espina[Math.max(0, i - 1)];
    const b = espina[Math.min(espina.length - 1, i + 1)];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[1] - a[1]) / L, -(b[0] - a[0]) / L];
  });
  const up = espina.map((p, i) => sum(p, mul(normales[i], arriba[i])));
  const dn = espina.map((p, i) => sum(p, mul(normales[i], -abajo[i])));
  const anguloCabeza = inc + (pose.cabeza ?? 0) - 6;
  return { t, inc, H, M, S, N, B, espina, arriba, abajo, normales, up, dn, anguloCabeza, nCola: NC };
};

/** Boca (punto de salida del ataque) en coordenadas locales. */
export const bocaK = (pose: PoseK): P => {
  const d = calcular(pose);
  return sum(d.B, rot([215, 6], d.anguloCabeza));
};
/** Ojo en coordenadas locales. */
export const ojoK = (pose: PoseK): P => {
  const d = calcular(pose);
  return sum(d.B, rot([122, -30], d.anguloCabeza));
};

const Pierna: React.FC<{ d: Datos; bola: P; lejos?: boolean; id: string; hundido: boolean }> = ({ d, bola, lejos, id, hundido }) => {
  const cad = sum(d.H, rot([18, 34], d.inc));
  const alto = Math.max(0, -bola[1]);
  const apoyado = alto < 4;
  const curl = Math.min(38, alto * 0.45); // los dedos cuelgan hacia abajo en el aire
  const tob = sum(bola, rot([-96, -150], curl * 0.25));
  const rod = ik(cad, tob, 255, 232, 1);
  const pad = sum(bola, rot([-14, -30], curl));
  const base = lejos ? K.pielOsc : K.piel;
  const osc = mezclar(base, "#000000", 0.28);
  const piezas = [hueso(cad, rod, 210, 118, 26), hueso(rod, tob, 108, 72, 6), hueso(tob, pad, 76, 66, 6)];
  const hund = apoyado && hundido ? 16 : apoyado ? 3 : 0;
  const dedos = [
    { x: -4, y: -12, L: 112, c: osc },
    { x: 0, y: 0, L: 140, c: base },
    { x: -10, y: 4, L: 120, c: lejos ? osc : mezclar(K.piel, K.pielClara, 0.3) },
  ];
  return (
    <g>
      {piezas.map((p, i) => (
        <g key={i}>
          <path d={p} fill={base} />
          <path d={p} fill={`url(#${id}-esc)`} />
          <path d={p} fill="none" stroke={K.pielOsc} strokeWidth={3} opacity={0.7} />
        </g>
      ))}
      {/* placa de la rodilla y espolón del corvejón */}
      <g transform={`translate(${f1(rod)}) rotate(${((Math.atan2(rod[1] - cad[1], rod[0] - cad[0]) * 180) / Math.PI).toFixed(1)})`}>
        <path d="M-60,-46 Q10,-62 46,-20 Q30,10 -10,8 Q-40,-10 -60,-46 Z" fill={lejos ? K.pielOsc : K.placa} opacity={0.9} />
        <path d="M-52,-44 Q8,-56 40,-22" fill="none" stroke={K.placaBorde} strokeWidth={3} opacity={lejos ? 0.3 : 0.8} />
      </g>
      <path d={`M${f1(sum(tob, [-26, -4]))} q-34,8 -54,36 q28,-14 58,-14 Z`} fill={lejos ? K.garraOsc : K.garra} stroke={K.pielOsc} strokeWidth={2} />
      {/* pie: almohadilla y tres dedos largos con nudillos; garras que se clavan en el asfalto */}
      <g transform={`translate(${f1(bola)}) rotate(${curl.toFixed(1)})`}>
        <ellipse cx={-14} cy={-28} rx={52} ry={32} fill={base} />
        {dedos.map((g, i) => {
          const L = g.L;
          const x0 = g.x - 20;
          const y0 = g.y;
          const dedo = `M${x0},${y0 - 50} Q${x0 + L * 0.3},${y0 - 58} ${x0 + L * 0.55},${y0 - 44} Q${x0 + L * 0.75},${y0 - 40} ${x0 + L},${y0 - 26} L${x0 + L},${y0 - 4} Q${x0 + L * 0.5},${y0 + 2} ${x0},${y0 - 6} Z`;
          const tx = x0 + L;
          const garra = `M${tx - 6},${y0 - 30} Q${tx + 34},${y0 - 34} ${tx + 48},${y0 + hund} Q${tx + 26},${y0 - 8} ${tx - 4},${y0 - 3} Z`;
          return (
            <g key={i}>
              <path d={dedo} fill={g.c} stroke={K.pielOsc} strokeWidth={2.5} />
              <path d={dedo} fill={`url(#${id}-esc)`} />
              <path d={`M${x0 + L * 0.5},${y0 - 46} Q${x0 + L * 0.56},${y0 - 22} ${x0 + L * 0.5},${y0 - 2}`} fill="none" stroke={K.pielOsc} strokeWidth={3} opacity={0.7} />
              <path d={garra} fill={lejos ? K.garraOsc : K.garra} stroke={K.pielOsc} strokeWidth={2.5} />
              <path d={`M${tx + 4},${y0 - 26} Q${tx + 30},${y0 - 26} ${tx + 40},${y0 - 6 + hund * 0.6}`} fill="none" stroke={K.garraOsc} strokeWidth={3} opacity={0.7} />
            </g>
          );
        })}
      </g>
    </g>
  );
};

const Brazo: React.FC<{ d: Datos; ang: number; lejos?: boolean; id: string }> = ({ d, ang, lejos, id }) => {
  const hombro = sum(d.H, rot([236, -112], d.inc));
  const codo = sum(hombro, rot([168, 0], 74 + ang));
  const mano = sum(codo, rot([150, 0], 12 + ang * 0.7));
  const base = lejos ? K.pielOsc : K.piel;
  const ps = [hueso(hombro, codo, 84, 60, 10), hueso(codo, mano, 60, 50, 4)];
  const dm = rot([1, 0], 12 + ang * 0.7);
  return (
    <g>
      {ps.map((p, i) => (
        <g key={i}>
          <path d={p} fill={base} />
          <path d={p} fill={`url(#${id}-esc)`} />
        </g>
      ))}
      {[-18, 0, 18].map((o, i) => {
        const b = sum(mano, [-dm[1] * o, dm[0] * o]);
        const tip = sum(b, rot([86, 0], 12 + ang * 0.7 + 58 + i * 8));
        const ctrl = sum(b, rot([70, 0], 12 + ang * 0.7 + 12));
        return <path key={i} d={`M${f1(sum(b, [0, -8]))} Q${f1(ctrl)} ${f1(tip)} Q${f1(sum(ctrl, [-14, 10]))} ${f1(sum(b, [0, 10]))} Z`} fill={lejos ? K.garraOsc : K.garra} stroke={K.pielOsc} strokeWidth={2} />;
      })}
    </g>
  );
};

/** Cabeza en cuña acorazada (origen en la base del cráneo, mira a +x). */
export const CabezaK: React.FC<{ id: string; boca?: number; ataque?: number; carga?: number; luz: string }> = ({ id, boca = 0, ataque = 0, carga = 0, luz }) => {
  const ab = boca * 32;
  const fuego = Math.max(ataque, carga * 0.5);
  return (
    <g>
      {/* cuernos (detrás del cráneo) */}
      <path d="M30,-58 Q-50,-112 -170,-128 Q-150,-114 -60,-74 Q-20,-52 0,-28 Z" fill={`url(#${id}-cuerno)`} stroke={K.pielOsc} strokeWidth={3} />
      <path d="M58,-62 Q0,-140 -112,-182 Q-96,-160 -30,-102 Q4,-70 22,-44 Z" fill={`url(#${id}-cuerno)`} stroke={K.pielOsc} strokeWidth={3} />
      {[-40, -80, -120].map((x, i) => (
        <path key={i} d={`M${x},${-84 - i * 12} l10,-16`} stroke={K.cuernoOsc} strokeWidth={3} opacity={0.7} />
      ))}
      {/* mandíbula inferior partida (gira desde la bisagra) */}
      <g transform={`rotate(${ab} 6 14)`}>
        <path d="M-14,12 Q60,44 186,26 Q200,32 186,44 Q100,64 -4,48 Z" fill={K.pielOsc} />
        <path d="M-14,12 Q60,44 186,26 Q200,32 186,44 Q100,64 -4,48 Z" fill={`url(#${id}-esc)`} />
        <path d="M60,44 L118,30" stroke="#0A0F0D" strokeWidth={3} />
        {/* colmillos de la mandíbula partida */}
        <path d="M150,30 Q160,0 148,-18 Q172,2 170,28 Z" fill={K.garra} stroke={K.pielOsc} strokeWidth={2} />
        <path d="M172,27 Q182,6 176,-6 Q192,8 188,26 Z" fill={K.garra} stroke={K.pielOsc} strokeWidth={2} />
        {boca > 0.05 ? <path d="M30,30 l8,-12 l7,12 M58,30 l8,-12 l7,12 M86,30 l8,-12 l7,12 M114,28 l7,-11 l6,11" fill={K.garra} stroke={K.garra} strokeWidth={2} /> : null}
      </g>
      {/* interior de la boca: rojo oscuro, se vuelve brasa con el ataque */}
      {boca > 0.05 ? (
        <path d={`M10,16 L186,22 L176,${24 + boca * 46} Q90,${28 + boca * 52} 8,24 Z`} fill={mezclar(K.boca, K.magma, fuego)} />
      ) : null}
      {boca > 0.05 && fuego > 0.2 ? <ellipse cx={120} cy={24 + boca * 26} rx={60} ry={20 + boca * 16} fill={K.magmaBlanco} opacity={fuego * 0.7} filter={`url(#${id}-blur)`} /> : null}
      {/* cráneo */}
      <path d="M-34,-24 Q6,-74 86,-66 Q156,-54 208,-20 Q230,-6 226,10 Q206,22 152,20 L40,26 Q-18,30 -40,8 Z" fill={K.piel} />
      <path d="M-34,-24 Q6,-74 86,-66 Q156,-54 208,-20 Q230,-6 226,10 Q206,22 152,20 L40,26 Q-18,30 -40,8 Z" fill={`url(#${id}-esc)`} />
      <path d="M-34,-24 Q6,-74 86,-66 Q156,-54 208,-20 Q230,-6 226,10 Q206,22 152,20 L40,26 Q-18,30 -40,8 Z" fill={`url(#${id}-vol)`} />
      {/* placa de armadura: ceja y caballete nasal */}
      <path d="M14,-62 Q96,-72 196,-26 Q150,-36 112,-36 Q70,-36 40,-28 Q16,-34 14,-62 Z" fill={K.placa} stroke={K.placaBorde} strokeWidth={3} />
      <path d="M-30,-18 Q10,-50 60,-52" fill="none" stroke={luz} strokeWidth={4} opacity={0.75} />
      {/* crestas de la mejilla */}
      <path d="M20,4 Q50,-8 84,4 M30,16 Q60,6 96,14" fill="none" stroke="#0A0F0D" strokeWidth={3} opacity={0.7} />
      {[150, 176, 200].map((x, i) => (boca > 0.05 ? <path key={i} d={`M${x},${20 - i} l6,12 l6,-12`} fill={K.garra} /> : null))}
      {/* ojo: brillo ámbar, pupila rasgada */}
      <circle cx={122} cy={-30} r={34} fill={`url(#${id}-ojo)`} opacity={0.55 + 0.45 * Math.max(carga, ataque)} />
      <path d="M100,-30 Q122,-44 144,-30 Q122,-20 100,-30 Z" fill={K.ojo} />
      <path d="M122,-40 Q127,-30 122,-21 Q117,-30 122,-40 Z" fill="#1A0E04" />
      <circle cx={116} cy={-34} r={2.6} fill="#FFF6D8" />
      <circle cx={206} cy={-6} r={4} fill="#0A0F0D" />
    </g>
  );
};

export const KaijuCuerpo: React.FC<{ pose?: PoseK; id?: string; luz?: string; luzDir?: number }> = ({ pose = {}, id = "k", luz = "#FF9A4A", luzDir = 1 }) => {
  const d = calcular(pose);
  const carga = pose.carga ?? 0;
  const ataque = pose.ataque ?? 0;
  const contorno = curvaCerrada([...d.up, ...d.dn.slice().reverse()]);
  const n = d.espina.length;
  const iH = d.nCola; // índice de la cadera en la espina
  // vientre: de la cadera al cuello
  const vSup: P[] = [];
  const vInf: P[] = [];
  for (let i = iH - 1; i < n - 1; i++) {
    vSup.push(sum(d.espina[i], mul(d.normales[i], -d.abajo[i] * 0.2)));
    vInf.push(sum(d.espina[i], mul(d.normales[i], -d.abajo[i] * 0.97)));
  }
  const vientre = curvaCerrada([...vSup, ...vInf.slice().reverse()]);
  // escudos del lomo: del cuello hacia la cola, cada uno más pequeño
  const escudos: { c: P; ang: number; L: number; h: number; u: number }[] = [];
  for (let i = n - 2; i >= 3; i--) {
    for (const s of [0, 0.5]) {
      const a = d.espina[i];
      const b = d.espina[i - 1];
      const p = sum(mul(a, 1 - s), mul(b, s));
      const nrm: P = d.normales[i];
      const w = d.arriba[i] * (1 - s) + d.arriba[i - 1] * s;
      const c = sum(p, mul(nrm, w * 0.8));
      const ang = (Math.atan2(a[1] - b[1], a[0] - b[0]) * 180) / Math.PI;
      escudos.push({ c, ang, L: Math.max(16, w * 0.62), h: Math.max(10, w * 0.42), u: (i - s) / (n - 1) });
    }
  }
  // la carga sube de la cola (u bajo) a la cabeza (u alto)
  const fisura = (u: number) => Math.max(0, Math.min(1, (carga * 1.25 - u * 0.95) * 4));
  const linea = curvaAbierta(d.espina.slice(2).map((p, i) => sum(p, mul(d.normales[i + 2], d.arriba[i + 2] * 0.74))));
  const ox = 10 * luzDir;
  return (
    <g>
      <KaijuDefs id={id} luz={luz} />
      <clipPath id={`${id}-clip`}>
        <path d={contorno} />
      </clipPath>
      {/* extremidades lejanas */}
      <Brazo d={d} ang={(pose.brazoLejos ?? 0) - 10} lejos id={id} />
      <Pierna d={d} bola={pose.pieLejos ?? [-70, 0]} lejos id={id} hundido={!!pose.hundido} />
      {/* fisuras de magma (bajo los escudos) */}
      {carga > 0
        ? d.espina.slice(3).map((p, i) => {
            const j = i + 3;
            const u = j / (n - 1);
            const g = fisura(u);
            if (g <= 0) return null;
            const q = sum(p, mul(d.normales[j], d.arriba[j] * 0.78));
            return <circle key={j} cx={q[0]} cy={q[1]} r={d.arriba[j] * 0.55 + 20} fill={K.magma} opacity={g * 0.55} filter={`url(#${id}-blur)`} />;
          })
        : null}
      {/* cuerpo + cola (un solo volumen) */}
      <path d={contorno} fill={K.piel} />
      <g clipPath={`url(#${id}-clip)`}>
        <path d={vientre} fill={K.vientre} />
        {vSup.map((p, i) => (i % 1 === 0 && i > 0 ? <path key={i} d={`M${f1(p)} L${f1(vInf[i])}`} stroke={K.vientreOsc} strokeWidth={6} opacity={0.75} /> : null))}
        <path d={contorno} fill={`url(#${id}-escG)`} />
        {/* anillos de la cola */}
        {d.espina.slice(1, iH).map((p, i) => (
          <path key={i} d={`M${f1(d.up[i + 1])} Q${f1(sum(p, mul(d.normales[i + 1], 0)))} ${f1(d.dn[i + 1])}`} fill="none" stroke={K.pielOsc} strokeWidth={Math.max(2, 7 - i * 0.3)} opacity={0.65} />
        ))}
        <path d={contorno} fill={`url(#${id}-vol)`} />
        {/* luz de borde (rim light) del lado de la luz */}
        <path d={contorno} fill="none" stroke={luz} strokeWidth={18} opacity={0.75} />
        <path d={contorno} fill={K.piel} transform={`translate(${ox},10)`} opacity={0.92} />
        <path d={contorno} fill={`url(#${id}-escG)`} transform={`translate(${ox},10)`} opacity={0.9} />
        <path d={contorno} fill={`url(#${id}-vol)`} transform={`translate(${ox},10)`} />
        <path d={vientre} fill={K.vientre} transform={`translate(${ox},10)`} opacity={0.9} />
        {vSup.map((p, i) => (i > 0 ? <path key={i} d={`M${f1(p)} L${f1(vInf[i])}`} transform={`translate(${ox},10)`} stroke={K.vientreOsc} strokeWidth={6} opacity={0.7} /> : null))}
        {d.espina.slice(1, iH).map((p, i) => (
          <path key={i} d={`M${f1(d.up[i + 1])} L${f1(d.dn[i + 1])}`} transform={`translate(${ox},10)`} fill="none" stroke={K.pielOsc} strokeWidth={Math.max(2, 7 - i * 0.3)} opacity={0.55} />
        ))}
      </g>
      {/* fisura encendida a lo largo del lomo */}
      {carga > 0 ? <path d={linea} fill="none" stroke={K.magmaBlanco} strokeWidth={8} opacity={Math.min(1, carga * 1.6)} strokeDasharray={`${carga * 2600} 4000`} strokeLinecap="round" /> : null}
      {/* escudos superpuestos con espina en gancho */}
      {escudos.map((e, i) => {
        const g = fisura(e.u);
        return (
          <g key={i} transform={`translate(${f1(e.c)}) rotate(${e.ang.toFixed(1)})`}>
            <path d={`M${e.L * 0.9},${e.h * 0.2} Q${e.L * 0.7},${-e.h} ${-e.L * 0.2},${-e.h * 0.95} Q${-e.L * 0.9},${-e.h * 0.7} ${-e.L},${e.h * 0.3} Z`} fill={K.placa} stroke={g > 0.1 ? mezclar(K.placaBorde, K.magma, g) : K.placaBorde} strokeWidth={3 + g * 3} />
            <path d={`M${-e.L * 0.05},${-e.h * 0.9} Q${-e.L * 0.45},${-e.h * 1.9} ${-e.L * 1.05},${-e.h * 1.75} Q${-e.L * 0.55},${-e.h * 1.4} ${-e.L * 0.5},${-e.h * 0.75} Z`} fill={K.cuernoOsc} stroke={K.pielOsc} strokeWidth={2} />
            <path d={`M${e.L * 0.6},${-e.h * 0.35} Q${0},${-e.h * 0.85} ${-e.L * 0.7},${-e.h * 0.4}`} fill="none" stroke={luz} strokeWidth={3} opacity={0.6} />
          </g>
        );
      })}
      {/* cabeza */}
      <g transform={`translate(${f1(d.B)}) rotate(${d.anguloCabeza.toFixed(1)}) scale(${(1 - 0.3 * (pose.giro ?? 0)).toFixed(3)},1)`}>
        <CabezaK id={id} boca={pose.boca ?? 0} ataque={ataque} carga={carga} luz={luz} />
      </g>
      {/* extremidades cercanas */}
      <Pierna d={d} bola={pose.pieCerca ?? [60, 0]} id={id} hundido={!!pose.hundido} />
      <Brazo d={d} ang={pose.brazoCerca ?? 0} id={id} />
    </g>
  );
};

/**
 * Kaiju colocado en la escena: (x, y) = punto del suelo bajo la cadera,
 * `escala` 1 ≈ 820 px de alto. `mira` = 1 hacia la derecha, -1 hacia la izquierda.
 * Incluye su sombra de contacto (no flota).
 */
export const Kaiju: React.FC<{ x: number; y: number; escala: number; mira?: number; pose?: PoseK; id?: string; luz?: string; sombra?: string; sinSombra?: boolean }> = ({
  x,
  y,
  escala,
  mira = 1,
  pose = {},
  id = "k",
  luz = "#FF9A4A",
  sombra = "rgba(0,0,0,0.45)",
  sinSombra,
}) => {
  const pc = pose.pieCerca ?? [60, 0];
  const pl = pose.pieLejos ?? [-70, 0];
  return (
    <g transform={`translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${(escala * mira).toFixed(4)},${escala.toFixed(4)})`}>
      {!sinSombra ? (
        <g>
          <ellipse cx={-120} cy={8} rx={620} ry={46} fill={sombra} opacity={0.55} />
          {[pc, pl].map((p, i) => (
            <ellipse key={i} cx={p[0]} cy={6} rx={110 * (1 + Math.min(0, p[1]) / -400)} ry={20} fill={sombra} opacity={p[1] > -4 ? 0.9 : 0.5} />
          ))}
        </g>
      ) : null}
      <KaijuCuerpo pose={pose} id={id} luz={luz} luzDir={mira} />
    </g>
  );
};

/**
 * PIE de frente, desde muy abajo (plano del gancho): metatarso, tobillo y tres dedos
 * abiertos con garras. Origen en el centro de la planta sobre el suelo; ancho ≈ 1100.
 * `presion` 0..1 abre los dedos al apoyar.
 */
export const PieFrente: React.FC<{ id?: string; presion?: number; luz?: string }> = ({ id = "pf", presion = 0, luz = "#FF9A4A" }) => {
  const abre = presion * 46;
  const META = "M-290,-430 C-390,-640 -250,-880 -340,-1130 C-400,-1380 -250,-1700 -300,-1980 L300,-1980 C250,-1700 400,-1380 340,-1130 C250,-880 390,-640 290,-430 Z";
  const dedos = [
    { x: -300 - abre, a: -22, w: 210, L: 300, c: mezclar(K.piel, "#000000", 0.2) },
    { x: 300 + abre, a: 22, w: 210, L: 300, c: mezclar(K.piel, "#000000", 0.2) },
    { x: 0, a: 0, w: 260, L: 340, c: K.piel },
  ];
  return (
    <g>
      <KaijuDefs id={id} luz={luz} />
      {/* metatarso musculoso (no es una columna): bultos, tendones y corvejón */}
      <path d={META} fill={K.piel} />
      <path d={META} fill={`url(#${id}-escG)`} />
      <path d={META} fill={`url(#${id}-vol)`} />
      <path d="M-120,-1950 C-150,-1500 -90,-1000 -140,-520 M120,-1950 C150,-1500 90,-1000 140,-520" fill="none" stroke={K.pielOsc} strokeWidth={16} opacity={0.5} />
      {/* escudos frontales */}
      {[-1780, -1540, -1300, -1060, -820].map((y, i) => (
        <path key={i} d={`M${-170 + i * 8},${y} Q0,${y - 90} ${170 - i * 8},${y} Q0,${y + 70} ${-170 + i * 8},${y} Z`} fill={K.placa} stroke={K.placaBorde} strokeWidth={6} />
      ))}
      <path d="M-300,-1980 C-250,-1700 -400,-1380 -340,-1130 C-250,-880 -390,-640 -290,-430" fill="none" stroke={luz} strokeWidth={20} opacity={0.65} />
      {/* almohadilla del pie */}
      <ellipse cx={0} cy={-360} rx={360} ry={170} fill={K.pielOsc} />
      <ellipse cx={0} cy={-390} rx={330} ry={140} fill={K.piel} />
      <ellipse cx={0} cy={-390} rx={330} ry={140} fill={`url(#${id}-escG)`} />
      {dedos.map((g, i) => (
        <g key={i} transform={`translate(${g.x},-300) rotate(${g.a})`}>
          {/* falange proximal */}
          <path d={`M${-g.w / 2},-120 Q${-g.w * 0.6},${g.L * 0.2} ${-g.w * 0.42},${g.L * 0.42} L${g.w * 0.42},${g.L * 0.42} Q${g.w * 0.6},${g.L * 0.2} ${g.w / 2},-120 Z`} fill={g.c} stroke={K.pielOsc} strokeWidth={6} />
          <path d={`M${-g.w / 2},-120 Q${-g.w * 0.6},${g.L * 0.2} ${-g.w * 0.42},${g.L * 0.42} L${g.w * 0.42},${g.L * 0.42} Q${g.w * 0.6},${g.L * 0.2} ${g.w / 2},-120 Z`} fill={`url(#${id}-escG)`} />
          {/* nudillo y falange distal */}
          <ellipse cx={0} cy={g.L * 0.42} rx={g.w * 0.46} ry={g.w * 0.2} fill={g.c} stroke={K.pielOsc} strokeWidth={6} />
          <path d={`M${-g.w * 0.4},${g.L * 0.44} Q${-g.w * 0.42},${g.L * 0.7} ${-g.w * 0.3},${g.L * 0.76} L${g.w * 0.3},${g.L * 0.76} Q${g.w * 0.42},${g.L * 0.7} ${g.w * 0.4},${g.L * 0.44} Z`} fill={g.c} stroke={K.pielOsc} strokeWidth={6} />
          <path d={`M${-g.w * 0.4},${g.L * 0.44} Q${-g.w * 0.42},${g.L * 0.7} ${-g.w * 0.3},${g.L * 0.76} L${g.w * 0.3},${g.L * 0.76} Q${g.w * 0.42},${g.L * 0.7} ${g.w * 0.4},${g.L * 0.44} Z`} fill={`url(#${id}-escG)`} />
          <path d={`M${-g.w * 0.36},${g.L * 0.6} Q0,${g.L * 0.66} ${g.w * 0.36},${g.L * 0.6}`} fill="none" stroke={K.pielOsc} strokeWidth={8} opacity={0.7} />
          {/* garra en gancho hacia la cámara y el suelo */}
          <path d={`M${-g.w * 0.3},${g.L * 0.74} Q${-g.w * 0.32},${g.L * 1.08} 0,${g.L * 1.24} Q${g.w * 0.32},${g.L * 1.08} ${g.w * 0.3},${g.L * 0.74} Z`} fill={K.garra} stroke={K.pielOsc} strokeWidth={6} />
          <path d={`M${-g.w * 0.1},${g.L * 0.8} Q${-g.w * 0.08},${g.L * 1.02} 0,${g.L * 1.16}`} fill="none" stroke={K.garraOsc} strokeWidth={10} opacity={0.8} />
          <path d={`M${-g.w * 0.46},-110 Q${-g.w * 0.56},${g.L * 0.2} ${-g.w * 0.4},${g.L * 0.4}`} fill="none" stroke={luz} strokeWidth={8} opacity={0.55} />
        </g>
      ))}
    </g>
  );
};
