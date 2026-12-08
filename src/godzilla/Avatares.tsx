/**
 * MODEL SHEET de los tres avatares de la SIMULACIÓN (adultos, proporciones
 * naturales ≈ 7,5 cabezas, dos brazos y dos piernas con codos y rodillas).
 *   1: hombre joven, cabello oscuro corto, chaqueta turquesa, pantalón gris
 *   2: mujer joven, cabello oscuro recogido (moño), chaqueta mostaza, pantalón azul oscuro
 *   3: hombre joven, cabello rizado corto, chaqueta violeta, pantalón negro
 * Coordenadas locales: pies en y = 0, altura 180 unidades, perfil mirando a +x.
 */
import React from "react";
import { ik } from "./Godzilla";

type P = [number, number];

export type DatosAvatar = { chaqueta: string; chaquetaSombra: string; pantalon: string; piel: string; pielSombra: string; pelo: string; zapato: string };
export const AV: Record<1 | 2 | 3, DatosAvatar> = {
  1: { chaqueta: "#1FB5AC", chaquetaSombra: "#14857F", pantalon: "#6E727A", piel: "#C98F68", pielSombra: "#A87252", pelo: "#1C1716", zapato: "#2A2624" },
  2: { chaqueta: "#DBA62A", chaquetaSombra: "#A97C17", pantalon: "#22325A", piel: "#E4B590", pielSombra: "#C39370", pelo: "#211919", zapato: "#3A2A22" },
  3: { chaqueta: "#7C4FC4", chaquetaSombra: "#5A3693", pantalon: "#1B1B22", piel: "#8E5B3C", pielSombra: "#6F452C", pelo: "#151112", zapato: "#E8E4DC" },
};

export type Expr = "alerta" | "decidido" | "alivio";
export type PoseAv = {
  tobillos?: [P, P]; // [cercano, lejano] en perfil; [izq, der] de frente
  cadera?: P;
  brazos?: [number, number]; // balanceo en grados (perfil) o apertura (frente)
  inclin?: number; // inclinación del torso (grados, + = hacia delante)
  agachado?: number; // 0..1 (frente)
};

const MUSLO = 45;
const ESPINILLA = 43;

const sum = (a: P, b: P): P => [a[0] + b[0], a[1] + b[1]];
const rot = ([x, y]: P, g: number): P => {
  const r = (g * Math.PI) / 180;
  return [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)];
};

const Seg: React.FC<{ a: P; b: P; w: number; c: string; w2?: number }> = ({ a, b, w, c, w2 }) => (
  <g>
    <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={c} strokeWidth={w2 ? (w + w2) / 2 : w} strokeLinecap="round" />
  </g>
);

/** Cabello por avatar (de frente). */
const PeloFrente: React.FC<{ id: 1 | 2 | 3; c: string }> = ({ id, c }) => {
  if (id === 1)
    return <path d="M-11,-163 Q-12,-182 0,-181 Q12,-182 11,-163 L9,-168 Q4,-174 -3,-171 Q-8,-170 -9,-166 Z" fill={c} />;
  if (id === 2)
    return (
      <g>
        <circle cx={0} cy={-183} r={6.5} fill={c} />
        <path d="M-11,-160 Q-13,-181 0,-180 Q13,-181 11,-160 L9,-166 Q6,-173 0,-173.5 Q-6,-173 -9,-166 Z" fill={c} />
      </g>
    );
  return (
    <g fill={c}>
      {[-10, -6.5, -2.5, 2, 6, 9.5].map((x, i) => (
        <circle key={i} cx={x} cy={-176 - (i === 0 || i === 5 ? -3 : 1.5)} r={4.6} />
      ))}
      {[-8, -3, 3, 8].map((x, i) => (
        <circle key={i} cx={x} cy={-180.5} r={4.2} />
      ))}
      <circle cx={-11} cy={-167} r={3.4} />
      <circle cx={11} cy={-167} r={3.4} />
    </g>
  );
};

/** Cabello por avatar (perfil, mirando a +x). */
const PeloPerfil: React.FC<{ id: 1 | 2 | 3; c: string }> = ({ id, c }) => {
  if (id === 1) return <path d="M-10,-160 Q-13,-180 2,-181 Q12,-181 12,-170 Q6,-173 2,-170 L-3,-166 Q-6,-160 -10,-160 Z" fill={c} />;
  if (id === 2)
    return (
      <g>
        <circle cx={-11} cy={-172} r={6.2} fill={c} />
        <path d="M-10,-158 Q-13,-180 2,-180 Q12,-180 12,-171 Q6,-173 2,-170 L-3,-165 Q-6,-158 -10,-158 Z" fill={c} />
      </g>
    );
  return (
    <g fill={c}>
      {[[-9, -172], [-5, -178], [1, -180], [7, -178], [11, -173], [-10, -165], [-6, -170]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={4.5} />
      ))}
    </g>
  );
};

const Cara: React.FC<{ expr: Expr; d: DatosAvatar }> = ({ expr, d }) => {
  const cejaY = expr === "alerta" ? -171 : -169.5;
  const inc = expr === "decidido" ? 1.2 : expr === "alerta" ? -0.8 : 0;
  return (
    <g>
      <ellipse cx={-10.5} cy={-165} rx={2} ry={3} fill={d.pielSombra} />
      <ellipse cx={10.5} cy={-165} rx={2} ry={3} fill={d.pielSombra} />
      <ellipse cx={0} cy={-165} rx={10.5} ry={12.5} fill={d.piel} />
      <path d="M3,-177 Q10,-172 10,-160 Q8,-154 2,-153 Q8,-160 3,-177 Z" fill={d.pielSombra} opacity={0.5} />
      <path d={`M-7.5,${cejaY + inc} L-2.5,${cejaY - inc * 0.5}`} stroke={d.pelo} strokeWidth={1.4} strokeLinecap="round" />
      <path d={`M7.5,${cejaY + inc} L2.5,${cejaY - inc * 0.5}`} stroke={d.pelo} strokeWidth={1.4} strokeLinecap="round" />
      <ellipse cx={-4.6} cy={-165.5} rx={1.6} ry={expr === "alerta" ? 2 : 1.6} fill="#fff" />
      <ellipse cx={4.6} cy={-165.5} rx={1.6} ry={expr === "alerta" ? 2 : 1.6} fill="#fff" />
      <circle cx={-4.4} cy={-165.3} r={1.05} fill="#1A1412" />
      <circle cx={4.8} cy={-165.3} r={1.05} fill="#1A1412" />
      <path d="M0.4,-164 L-1,-159.5 L1.2,-159.2" fill="none" stroke={d.pielSombra} strokeWidth={0.9} strokeLinecap="round" />
      {expr === "alivio" ? (
        <path d="M-3.6,-156.5 Q0,-153.5 3.6,-156.5" fill="none" stroke="#6B2B22" strokeWidth={1.2} strokeLinecap="round" />
      ) : expr === "alerta" ? (
        <ellipse cx={0} cy={-156} rx={1.7} ry={1.4} fill="#6B2B22" />
      ) : (
        <path d="M-2.8,-156 L2.8,-156" stroke="#6B2B22" strokeWidth={1.1} strokeLinecap="round" />
      )}
    </g>
  );
};

const CaraPerfil: React.FC<{ expr: Expr; d: DatosAvatar }> = ({ expr, d }) => (
  <g>
    <path d="M-9,-168 Q-10,-178 1,-178.5 Q11,-178 11,-168 L12.5,-162.5 L10.5,-161.5 L11,-157 Q9,-153 2,-153.5 Q-4,-153 -7,-157 Q-10,-161 -9,-168 Z" fill={d.piel} />
    <ellipse cx={-2} cy={-165} rx={2} ry={3} fill={d.pielSombra} />
    <path d={`M4,${expr === "alerta" ? -171 : -170} L9.5,${expr === "decidido" ? -169 : -171}`} stroke={d.pelo} strokeWidth={1.3} strokeLinecap="round" />
    <ellipse cx={7} cy={-166} rx={1.3} ry={1.6} fill="#fff" />
    <circle cx={7.6} cy={-166} r={0.95} fill="#1A1412" />
    <path d={expr === "alivio" ? "M7,-157 Q9,-156 10.5,-157.5" : "M7.5,-157 L10.5,-157"} fill="none" stroke="#6B2B22" strokeWidth={1} strokeLinecap="round" />
  </g>
);

/** Avatar de frente: de pie, en guardia o agachado (protegido). */
const Frente: React.FC<{ id: 1 | 2 | 3; expr: Expr; pose: PoseAv }> = ({ id, expr, pose }) => {
  const d = AV[id];
  const ag = pose.agachado ?? 0;
  const bajada = ag * 40;
  const ab = pose.brazos ?? [0, 0];
  const cadY = -92 + bajada;
  const torso = (y: number) => y + bajada * 0.95;
  const piernas = [-1, 1].map((s) => {
    const cad: P = [s * 8.5, cadY];
    const tob: P = [s * (9 + ag * 6), -6];
    // de frente las rodillas se abren hacia fuera al agacharse (largo de hueso fijo)
    const rod: P = ag > 0.05 ? ik(cad, tob, MUSLO, ESPINILLA, s) : [s * 9, (cadY - 6) / 2];
    return { cad, rod, tob, s };
  });
  return (
    <g>
      {/* piernas */}
      {piernas.map((p, i) => (
        <g key={i}>
          <Seg a={p.cad} b={p.rod} w={14} c={d.pantalon} />
          <Seg a={p.rod} b={p.tob} w={11.5} c={d.pantalon} />
          <ellipse cx={p.tob[0] + p.s * 2} cy={-3} rx={7} ry={4} fill={d.zapato} stroke="#00000055" strokeWidth={0.8} />
        </g>
      ))}
      {/* torso: chaqueta con cuello, cremallera y sombra a la derecha (luz desde la izquierda) */}
      <path d={`M-21,${torso(-146)} Q0,${torso(-150)} 21,${torso(-146)} L18,${torso(-90)} Q0,${torso(-86)} -18,${torso(-90)} Z`} fill={d.chaqueta} />
      <path d={`M6,${torso(-148)} Q16,${torso(-148)} 21,${torso(-146)} L18,${torso(-90)} Q10,${torso(-88)} 6,${torso(-88)} Z`} fill={d.chaquetaSombra} opacity={0.6} />
      <path d={`M0,${torso(-147)} L0,${torso(-88)}`} stroke={d.chaquetaSombra} strokeWidth={1.4} />
      <path d={`M-7,${torso(-150)} L0,${torso(-140)} L7,${torso(-150)}`} fill="none" stroke={d.chaquetaSombra} strokeWidth={2.2} />
      <rect x={-3.5} y={torso(-155)} width={7} height={7} fill={d.pielSombra} />
      {/* brazos (hombro → codo → muñeca) */}
      {[-1, 1].map((s, i) => {
        const h: P = [s * 20, torso(-142)];
        const codo = sum(h, rot([0, 29], -s * (6 + ab[i])));
        const mu = sum(codo, rot([0, 27], -s * (2 + ab[i] * 1.6) - (ag > 0.3 ? s * 40 : 0)));
        return (
          <g key={i}>
            <Seg a={h} b={codo} w={10.5} c={s > 0 ? d.chaquetaSombra : d.chaqueta} />
            <Seg a={codo} b={mu} w={9} c={s > 0 ? d.chaquetaSombra : d.chaqueta} />
            <circle cx={mu[0]} cy={mu[1] + 3} r={4.3} fill={d.piel} />
          </g>
        );
      })}
      <g transform={`translate(0,${bajada * 0.95})`}>
        <Cara expr={expr} d={d} />
        <PeloFrente id={id} c={d.pelo} />
      </g>
    </g>
  );
};

/** Avatar de perfil mirando a +x (caminar, correr, subir escaleras o rampas). */
const Perfil: React.FC<{ id: 1 | 2 | 3; expr: Expr; pose: PoseAv }> = ({ id, expr, pose }) => {
  const d = AV[id];
  const cad = pose.cadera ?? [0, -92];
  const inc = pose.inclin ?? 0;
  const [tC, tL] = pose.tobillos ?? [[4, -6], [-4, -6]];
  const [bC, bL] = pose.brazos ?? [0, 0];
  const pierna = (tob: P, c: string, zap: string) => {
    const rod = ik(cad, tob, MUSLO, ESPINILLA, 1);
    return (
      <g>
        <Seg a={cad} b={rod} w={14} c={c} />
        <Seg a={rod} b={tob} w={11.5} c={c} />
        <path d={`M${tob[0] - 5},${tob[1] - 2} L${tob[0] + 11},${tob[1] + 1} Q${tob[0] + 13},${tob[1] + 6} ${tob[0] + 9},${tob[1] + 6} L${tob[0] - 6},${tob[1] + 6} Z`} fill={zap} />
      </g>
    );
  };
  const brazo = (ang: number, c: string) => {
    const h: P = [0, -140];
    const codo = sum(h, rot([0, 29], -ang));
    const mu = sum(codo, rot([0, 27], -ang - 25 - Math.max(0, ang) * 0.6));
    return (
      <g>
        <Seg a={h} b={codo} w={10} c={c} />
        <Seg a={codo} b={mu} w={8.5} c={c} />
        <circle cx={mu[0]} cy={mu[1] + 2} r={4.2} fill={d.piel} />
      </g>
    );
  };
  return (
    <g>
      {pierna(tL, d.pantalon, d.zapato)}
      <g transform={`translate(${cad[0]},${cad[1] + 92}) rotate(${inc} 0 -92)`}>
        {brazo(bL, d.chaquetaSombra)}
        <path d="M-11,-145 Q2,-150 13,-143 L12,-90 Q0,-86 -11,-90 Z" fill={d.chaqueta} />
        <path d="M-11,-145 Q-4,-148 0,-147 L-1,-88 Q-6,-88 -11,-90 Z" fill={d.chaquetaSombra} opacity={0.45} />
        <rect x={-2} y={-156} width={7} height={8} fill={d.pielSombra} />
        <CaraPerfil expr={expr} d={d} />
        <PeloPerfil id={id} c={d.pelo} />
      </g>
      {pierna(tC, d.pantalon, d.zapato)}
      <g transform={`translate(${cad[0]},${cad[1] + 92}) rotate(${inc} 0 -92)`}>{brazo(bC, d.chaqueta)}</g>
    </g>
  );
};

/**
 * Marcha sin patinar: cada pie queda fijo en su huella durante el apoyo.
 * `suelo(x)` da la altura del suelo bajo cada pie (escaleras, rampas).
 */
export const marchaAv = (s: number, opciones: { zancada?: number; correr?: boolean; suelo?: (x: number) => number } = {}): PoseAv => {
  const z = opciones.zancada ?? (opciones.correr ? 105 : 62);
  const suelo = opciones.suelo ?? (() => 0);
  const apoyo = opciones.correr ? 0.42 : 0.6;
  const alza = opciones.correr ? 22 : 12;
  const pie = (desfase: number): P => {
    const c = s / z + desfase;
    const n = Math.floor(c);
    const u = c - n;
    const Xn = (n - desfase) * z + (apoyo / 2) * z;
    if (u < apoyo) return [Xn - s, suelo(Xn) - 6];
    const k = (u - apoyo) / (1 - apoyo);
    const e = k * k * (3 - 2 * k);
    const x = Xn + e * z;
    const y = Math.min(suelo(Xn), suelo(Xn + z)) - 6 - Math.sin(Math.PI * k) * alza;
    return [x - s, y];
  };
  const fase = (s / z) * Math.PI * 2;
  const cerca = pie(0);
  const lejos = pie(0.5);
  const base = Math.min(cerca[1], lejos[1]) + 6;
  const amp = opciones.correr ? 38 : 22;
  return {
    tobillos: [cerca, lejos],
    cadera: [0, Math.min(suelo(s), base) - 92 + (opciones.correr ? 6 : 2) - Math.abs(Math.cos(fase)) * (opciones.correr ? 5 : 2.5)],
    brazos: [-amp * Math.sin(fase), amp * Math.sin(fase)],
    inclin: opciones.correr ? 10 : 3,
  };
};

export const Avatar: React.FC<{
  id: 1 | 2 | 3;
  x: number;
  y: number;
  escala?: number;
  vista?: "frente" | "perfil";
  mira?: number;
  expr?: Expr;
  pose?: PoseAv;
  sombra?: boolean;
}> = ({ id, x, y, escala = 1, vista = "frente", mira = 1, expr = "alerta", pose = {}, sombra = true }) => (
  <g transform={`translate(${x},${y}) scale(${escala * mira},${escala})`}>
    {sombra ? <ellipse cx={4} cy={0} rx={22} ry={4} fill="#000" opacity={0.28} /> : null}
    {vista === "frente" ? <Frente id={id} expr={expr} pose={pose} /> : <Perfil id={id} expr={expr} pose={pose} />}
  </g>
);

/** Retrato (cabeza y hombros) para las tarjetas de opciones. */
export const Retrato: React.FC<{ id: 1 | 2 | 3; tam: number; expr?: Expr; gris?: boolean }> = ({ id, tam, expr = "alerta", gris = false }) => (
  <svg width={tam} height={tam} viewBox="-30 -196 60 60" style={{ display: "block", filter: gris ? "grayscale(1) brightness(0.7)" : undefined }}>
    <Avatar id={id} x={0} y={0} escala={1} expr={expr} sombra={false} />
  </svg>
);
