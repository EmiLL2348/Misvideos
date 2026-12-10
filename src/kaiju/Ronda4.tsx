/**
 * RONDA 4 — LA COLA (difícil) · respuesta 5: tirarte al suelo.
 * Tormenta. El kaiju se aleja por la izquierda y su cola barre la acera A UNA
 * ALTURA FIJA (no a ras de suelo): pasa a la altura de la cintura de un adulto.
 * PISTA: la RAYA horizontal que las pasadas anteriores dejaron en las paredes, en
 * las farolas dobladas y en el borde mordido del muro bajo. Es la altura exacta de
 * la cola: todo lo que asoma por encima se lo lleva; lo que queda debajo, se salva.
 * TRAMPAS lógicas: la estatua y el coche (parecen escudos), el muro (parece bajo).
 *   1 tras la estatua — pesada y sólida / es mucho más alta que la raya
 *   2 dentro del coche — metal / su techo sobresale de la raya
 *   3 tras el muro bajo — parece por debajo / su borde ya está mordido: llega justo
 *   4 bajo la marquesina — techo / sus patas cruzan la raya
 *   5 tirarte al suelo — al descubierto / queda por debajo de la raya (✓)
 */
import React from "react";
import { Gentio, Humano, ROPAS } from "./Gente";
import { Efecto } from "./Hud";
import { K, Kaiju, curvaCerrada } from "./Kaiju";
import { Cielo, Coche, Escombros, Farola, Lluvia, Papeles, Polvo, Skyline } from "./Mundo";
import { CfgRonda, Estado, RondaBase } from "./Ronda";
import { P, PAL, mezclar, sacudidas } from "./estilo";

const pal = PAL[4];
const G = 880; // suelo de la acera (y de la fachada)
const BANDA = G - 80; // altura del barrido (centro de la cola)
const KX = -60;
const KESC = 1.2;
const RAIZ: P = [KX + 40, G - 470 * KESC + 30];

const ease = (x: number) => x * x * (3 - 2 * x);
/** Punta de la cola según el tiempo relativo al barrido. */
const puntaCola = (rel: number, t: number) => {
  const reposo = 330 + 60 * Math.sin(t / 30);
  if (rel < -30) return reposo;
  if (rel < 0) return reposo + (300 - reposo) * ease((rel + 30) / 30);
  if (rel < 30) return 300 + (2060 - 300) * ease(rel / 30);
  return 2060 + (420 - 2060) * ease(Math.min(1, (rel - 30) / 60));
};
/** rel en que la punta alcanza x. */
const golpe = (x: number) => {
  for (let r = 0; r < 40; r += 0.5) if (puntaCola(r, 0) >= x) return r;
  return 999;
};

const ColaBarrido: React.FC<{ e: Estado }> = ({ e }) => {
  const tip = puntaCola(e.rel, e.t);
  const tipAntes = puntaCola(e.rel - 2, e.t - 2);
  const rapidez = Math.min(1, Math.abs(tip - tipAntes) / 120);
  const N = 22;
  const pts: P[] = [];
  const anchos: number[] = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const x = RAIZ[0] + (tip - RAIZ[0]) * u;
    const caida = ease(Math.min(1, u / 0.3));
    const y = RAIZ[1] + (BANDA - RAIZ[1]) * caida + Math.sin(e.t * 0.3 - u * 8) * 5 * u;
    pts.push([x, y]);
    anchos.push(Math.max(16, 130 * Math.pow(1 - u, 0.8)));
  }
  const nrm = pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(N, i + 1)];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[1] - a[1]) / L, -(b[0] - a[0]) / L] as P;
  });
  const up = pts.map((p, i) => [p[0] + nrm[i][0] * anchos[i] * 0.5, p[1] + nrm[i][1] * anchos[i] * 0.5] as P);
  const dn = pts.map((p, i) => [p[0] - nrm[i][0] * anchos[i] * 0.5, p[1] - nrm[i][1] * anchos[i] * 0.5] as P);
  const contorno = curvaCerrada([...up, ...dn.slice().reverse()]);
  return (
    <g>
      {rapidez > 0.15 ? <path d={contorno} fill={K.pielOsc} opacity={0.25 * rapidez} transform={`translate(${(tipAntes - tip) * 0.5},0)`} /> : null}
      {/* sombra de la cola en el suelo (la cola va por encima, no lo toca) */}
      <ellipse cx={(RAIZ[0] + tip) / 2 + 100} cy={G + 4} rx={Math.max(40, (tip - RAIZ[0]) / 2)} ry={10} fill="#000" opacity={0.25} />
      <path d={contorno} fill={K.piel} />
      <path d={contorno} fill="url(#k4-escG)" />
      <path d={contorno} fill="url(#k4-vol)" />
      {pts.slice(1, N).map((p, i) => (
        <path key={i} d={`M${up[i + 1][0]},${up[i + 1][1]} L${dn[i + 1][0]},${dn[i + 1][1]}`} stroke={K.pielOsc} strokeWidth={Math.max(2, 7 - i * 0.3)} opacity={0.6} />
      ))}
      {up.slice(1, N - 1).map((p, i) => {
        const h = anchos[i + 1] * 0.4;
        return <path key={i} d={`M${p[0] - h * 0.5},${p[1] + 3} L${p[0] - h * 0.2},${p[1] - h} L${p[0] + h * 0.4},${p[1] + 3} Z`} fill={K.cuernoOsc} stroke={K.pielOsc} strokeWidth={2} />;
      })}
      <path d={contorno} fill="none" stroke={pal.luz} strokeWidth={3} opacity={0.5} />
      {rapidez > 0.2
        ? Array.from({ length: 8 }).map((_, i) => <ellipse key={i} cx={tip - 60 - i * 50} cy={BANDA + (i % 3) * 8} rx={20} ry={5} fill="#CFE6F5" opacity={0.45 * rapidez * (1 - i / 8)} />)
        : null}
    </g>
  );
};

const LOCALES: [number, number, string, string, string][] = [
  [-200, 520, "#4A5260", "FARMACIA", "#3A8A5A"],
  [320, 480, "#55606E", "HOTEL", "#8A3A3A"],
  [800, 560, "#4E5866", "", "#3A6A8A"],
  [1360, 600, "#525C6A", "BANCO", "#6A5A3A"],
];

/** Fachada continua al fondo de la acera con la RAYA de las pasadas anteriores. */
const Fachada: React.FC<{ t: number }> = ({ t }) => (
  <g>
    {LOCALES.map(([x, w, c, letrero, toldo], i) => {
      const cols = Math.floor(w / 110);
      return (
        <g key={i}>
          <rect x={x} y={G - 560} width={w} height={560} fill={c} />
          {Array.from({ length: 4 * cols }).map((_, k) => (
            <rect key={k} x={x + 30 + (k % cols) * 110} y={G - 530 + Math.floor(k / cols) * 90} width={60} height={56} fill={pal.ventana} opacity={0.25 + 0.15 * Math.sin(t / 20 + k)} />
          ))}
          <rect x={x + 20} y={G - 300} width={w - 40} height={22} fill={toldo} />
          {letrero ? (
            <text x={x + w / 2} y={G - 310} textAnchor="middle" fontFamily="Arial Black, sans-serif" fontSize={26} fill="#E8EEF4" opacity={0.85}>
              {letrero}
            </text>
          ) : null}
          <rect x={x + 30} y={G - 276} width={w - 60} height={130} fill="#2A323C" opacity={0.7} />
        </g>
      );
    })}
    {/* zócalo de piedra clara a lo largo de toda la calle */}
    <rect x={-800} y={G - 146} width={3600} height={146} fill="#9AA2AA" />
    <rect x={-800} y={G - 150} width={3600} height={6} fill="#B8C0C8" />
    {/* LA RAYA: arañazos y piedra arrancada a la altura de la cola (pasadas anteriores) */}
    <rect x={-800} y={BANDA - 22} width={3600} height={44} fill="#2A2E34" />
    {Array.from({ length: 60 }).map((_, i) => (
      <path key={i} d={`M${-200 + i * 40},${BANDA - 14 + (i % 3) * 8} l${30 + (i % 4) * 6},${i % 2 ? 4 : -4}`} stroke="#E8EEF4" strokeWidth={2.5} opacity={0.75} />
    ))}
    {Array.from({ length: 20 }).map((_, i) => (
      <rect key={i} x={-180 + i * 120} y={BANDA - 30 + (i % 2) * 46} width={30} height={14} fill="#5A626C" />
    ))}
  </g>
);

const Estatua: React.FC<{ rel: number; tu: React.ReactNode | null }> = ({ rel, tu }) => {
  const d = rel - golpe(440);
  const vuela = d > 0;
  const x = 500;
  const tx = vuela ? d * 22 : 0;
  const ty = vuela ? -d * 12 + d * d * 0.6 : 0;
  return (
    <g>
      {tu}
      <ellipse cx={x} cy={G + 2} rx={70} ry={8} fill="#000" opacity={0.35} />
      <g transform={`translate(${tx},${Math.min(ty, 40)}) rotate(${vuela ? d * 12 : 0} ${x} ${G - 110})`}>
        <rect x={x - 75} y={G - 90} width={150} height={90} fill="#8A8E92" />
        <rect x={x - 82} y={G - 100} width={164} height={14} fill="#A0A4A8" />
        <path d={`M${x - 40},${G - 100} L${x - 30},${G - 160} Q${x},${G - 185} ${x + 34},${G - 160} L${x + 42},${G - 100} Z`} fill="#4E6A58" />
        <circle cx={x + 2} cy={G - 210} r={20} fill="#4E6A58" />
        <path d={`M${x + 18},${G - 200} l40,-40`} stroke="#4E6A58" strokeWidth={10} strokeLinecap="round" />
      </g>
    </g>
  );
};

const MuroBajo: React.FC<{ rel: number; tu: React.ReactNode | null }> = ({ rel, tu }) => {
  const x0 = 1060;
  const x1 = 1300;
  const top = G - 66;
  const roto = rel >= golpe(x0);
  return (
    <g>
      {tu}
      <ellipse cx={(x0 + x1) / 2} cy={G + 2} rx={130} ry={7} fill="#000" opacity={0.3} />
      <rect x={x0} y={roto ? top + 22 : top} width={x1 - x0} height={roto ? 44 : 66} fill="#9A8E84" />
      {/* borde superior MORDIDO por la pasada anterior (pista) */}
      {!roto ? <path d={`M${x0},${top} l20,8 l16,-6 l24,10 l20,-8 l30,12 l18,-6 l26,9 l20,-7 l30,10 l36,-4 L${x1},${top} L${x1},${top + 4} L${x0},${top + 4} Z`} fill="#6E645C" /> : null}
      {Array.from({ length: 6 }).map((_, i) => (
        <line key={i} x1={x0 + i * 40} y1={roto ? top + 22 : top} x2={x0 + i * 40} y2={G} stroke="#7A7068" strokeWidth={2} />
      ))}
      <Escombros t={rel} t0={golpe(x0)} x={(x0 + x1) / 2} y={top + 10} suelo={G + 4} n={18} semilla={7} color="#9A8E84" dispersion={150} tam={18} />
    </g>
  );
};

const Marquesina: React.FC<{ rel: number; tu: React.ReactNode | null }> = ({ rel, tu }) => {
  const x0 = 1380;
  const x1 = 1610;
  const cae = rel >= golpe(x0);
  const k = cae ? Math.min(1, (rel - golpe(x0)) / 10) : 0;
  return (
    <g>
      <ellipse cx={(x0 + x1) / 2} cy={G + 2} rx={130} ry={7} fill="#000" opacity={0.3} />
      {tu}
      {!cae ? (
        <g>
          <rect x={x0 + 10} y={G - 170} width={10} height={170} fill="#3A4E5E" />
          <rect x={x1 - 20} y={G - 170} width={10} height={170} fill="#3A4E5E" />
          {/* las patas cruzan la raya: muescas a esa altura */}
          <rect x={x0 + 8} y={BANDA - 6} width={14} height={12} fill="#1A1E24" />
          <rect x={x1 - 22} y={BANDA - 6} width={14} height={12} fill="#1A1E24" />
        </g>
      ) : null}
      <g transform={`translate(0,${k * 150}) rotate(${k * 8} ${x0} ${G - 176})`}>
        <rect x={x0 - 10} y={G - 186} width={x1 - x0 + 20} height={16} fill="#3A4E5E" />
        <rect x={x0} y={G - 172} width={x1 - x0} height={6} fill="#BFE6F2" opacity={0.5} />
        <rect x={x1 - 70} y={G - 226} width={54} height={40} rx={4} fill="#2E6FB8" />
        <text x={x1 - 43} y={G - 198} textAnchor="middle" fontFamily="Arial Black, sans-serif" fontSize={20} fill="#fff">
          BUS
        </text>
      </g>
    </g>
  );
};

export const cfgR4: CfgRonda = {
  ronda: 4,
  dificultad: "DIFÍCIL",
  opciones: [
    { n: 1, etiqueta: "Tras la estatua", lugar: "Detrás de la estatua", motivo: "Sobresale de la raya: sale volando", palabra: "estatua", pin: [380, 600, 450, 680], foco: [520, 770, 1.8], tu: [590, G], pose: "agachado", mira: -1, disuelve: golpe(440) - 1 },
    { n: 2, etiqueta: "Dentro del coche", lugar: "Dentro del coche", motivo: "Su techo queda por encima de la marca", palabra: "coche", pin: [800, 620, 800, 700], foco: [800, 800, 2.0], tu: [792, G - 6], pose: "sentado", mira: 1, disuelve: golpe(720) - 1, marca: [800, G - 30] },
    { n: 3, etiqueta: "Tras el muro bajo", lugar: "Tras el muro bajo", motivo: "La cola le arranca el borde", palabra: "muro", pin: [1180, 620, 1180, 800], foco: [1180, 800, 1.9], tu: [1180, G - 4], pose: "cubrirse", mira: -1, disuelve: golpe(1060) - 1 },
    { n: 4, etiqueta: "Bajo la marquesina", lugar: "Bajo la marquesina", motivo: "Sus patas cruzan la raya", palabra: "marquesina", pin: [1495, 560, 1495, 680], foco: [1495, 770, 1.8], tu: [1495, G], pose: "cubrirse", mira: -1, disuelve: golpe(1380) - 1 },
    { n: 5, etiqueta: "Tirarte al suelo", lugar: "Tirarte al suelo", motivo: "", palabra: "cinco", pin: [1560, 960, 1680, 912], foco: [1680, 840, 1.8], tu: [1730, G + 30], pose: "tumbado", mira: -1, celebra: 56 },
  ],
  orden: [1, 2, 3, 4, 5],
  valida: 5,
  palabraValida: "cinco",
  razon: "La raya marca la altura de la cola: debajo de ella, se salva.",
  aciertosPrevios: 3,
  lead: 36,
  vel: 0.45,
  escalaTu: 0.44,
  inicioTu: (e) => ({ x: 960, y: G + 40, mira: -1, s: e.t, accion: "mirar" }),
  camara: () => ({ cx: 1010, cy: 650, z: 1.15 }),
  sacudida: (e) => sacudidas(e.rel, [golpe(440), golpe(720), golpe(1060)], 8, 12),
  fondo: "#1C242C",
  escena: (e, tu) => {
    const { t, rel, foco } = e;
    const tuEn = (n: number) => (foco === n ? tu : null);
    const rayo = (Math.floor(t) % 210 > 196 && Math.floor(t) % 210 < 200) || (rel > -2 && rel < 2);
    const dCoche = rel - golpe(720);
    const vuelcaCoche = dCoche > 0 ? Math.min(180, dCoche * 14) : 0;
    return (
      <g>
        <Cielo pal={pal} id="r4" horizonte={G - 300} nubes={10} t={t * 3} />
        {rayo ? <path d="M1400,-20 L1360,120 L1400,130 L1340,300" stroke="#F0F8FF" strokeWidth={5} fill="none" /> : null}
        <Skyline pal={pal} suelo={G - 520} semilla={41} alto={1.1} luces={0.2} />
        <Fachada t={t} />
        {/* farolas dobladas justo a la altura de la raya (pista) */}
        {[280, 940, 1860].map((x, i) => (
          <g key={x}>
            <rect x={x - 5} y={BANDA} width={10} height={G - BANDA} fill="#2A2E36" />
            <g transform={`rotate(${i === 1 ? 14 : -12} ${x} ${BANDA})`}>
              <Farola x={x} suelo={BANDA} h={230} encendida={Math.sin(t / 3 + i * 5) > -0.8} luz="#FFE8B0" />
            </g>
          </g>
        ))}
        {/* el kaiju se aleja (izquierda), delante de la fachada */}
        <Kaiju x={KX} y={G} escala={KESC} mira={-1} id="k4" luz={pal.luz} pose={{ t, inclin: -2, colaLargo: 0.1, cabeza: Math.sin(t / 30) * 6, pieCerca: [60, 0], pieLejos: [-90, 0], brazoCerca: 10, hundido: true }} />
        {/* acera mojada */}
        <rect x={-800} y={G} width={3600} height={300} fill={pal.suelo} />
        <rect x={-800} y={G} width={3600} height={6} fill={mezclar(pal.suelo, "#000000", 0.35)} />
        {[300, 980, 1600].map((x, i) => (
          <rect key={x} x={x} y={G + 20} width={18} height={110} fill={pal.ventana} opacity={0.12 + 0.05 * Math.sin(t / 7 + i)} />
        ))}
        <Estatua rel={rel} tu={tuEn(1)} />
        {/* coche aparcado: su techo asoma por encima de la raya */}
        <g transform={`translate(${dCoche > 0 ? Math.min(300, dCoche * 16) : 0},${dCoche > 0 ? -Math.max(0, 10 * dCoche - dCoche * dCoche * 0.5) : 0}) rotate(${vuelcaCoche} 800 ${G - 40})`}>
          <Coche x={800} suelo={G} color="#C8C8C8" escala={1.15} faros t={t} alarma={dCoche > 0 ? 0 : -1} />
          <clipPath id="r4-ventana">
            <path transform={`translate(800,${G}) scale(1.15)`} d="M-20,-62 L-6,-66 L22,-66 Q30,-66 36,-58 L44,-48 L-30,-48 Z" />
          </clipPath>
          <g clipPath="url(#r4-ventana)">{tuEn(2)}</g>
        </g>
        <MuroBajo rel={rel} tu={tuEn(3)} />
        <Marquesina rel={rel} tu={tuEn(4)} />
        {tuEn(5)}
        {foco === null ? (
          <g>
            <Gentio t={t} n={5} x0={200} x1={2000} suelo={G + 60} dir={1} semilla={21} escala={0.42} vel={6} prof={30} />
            <Humano x={600} y={G} escala={0.44} mira={-1} ropa={ROPAS[1]} accion="agachado" s={t} gesto="miedo" />
          </g>
        ) : null}
        {foco === null ? tu : null}
        <ColaBarrido e={e} />
        <Polvo t={rel} t0={4} x={1000} y={G} ancho={900} n={12} semilla={3} color="#8A98A4" dur={80} />
        <Papeles t={t} n={16} y0={500} y1={980} viento={10} />
        <Lluvia t={t} n={260} ang={14} opacidad={0.55} />
        {rayo ? <rect x={-800} y={-1600} width={3600} height={2800} fill="#E8F4FF" opacity={0.3} /> : null}
        <rect x={-800} y={-1600} width={3600} height={2800} fill={pal.niebla} />
      </g>
    );
  },
  encima: (e) => <Lluvia t={e.f} n={50} ang={14} opacidad={0.4} semilla={9} />,
  gancho: "Última ronda. Vas a necesitar todo lo que viste.",
  sonidos: (info) => (
    <>
      <Efecto archivo="lluvia" en={0} vol={0.4} dur={info.fin} />
      <Efecto archivo="trueno" en={14} vol={0.5} />
      <Efecto archivo="viento" en={0} vol={0.3} dur={info.fin} />
      <Efecto archivo="rugido" en={info.opc + 4} vol={0.5} dur={120} velocidad={0.85} />
      {info.clave.map((c, k) => (
        <React.Fragment key={k}>
          <Efecto archivo="cola" en={c - 4} vol={0.85} velocidad={0.8} />
          <Efecto archivo="trueno" en={c} vol={0.35} />
        </React.Fragment>
      ))}
      <Efecto archivo="metal" en={info.enRel(0, golpe(440))} vol={0.6} />
      <Efecto archivo="metal" en={info.enRel(1, golpe(720))} vol={0.6} />
      <Efecto archivo="derrumbe" en={info.enRel(2, golpe(1060))} vol={0.5} />
      <Efecto archivo="poste" en={info.enRel(3, golpe(1380))} vol={0.6} />
      <Efecto archivo="alivio" en={info.enRel(4, 56)} vol={0.35} />
    </>
  ),
};

export const Ronda4: React.FC = () => <RondaBase cfg={cfgR4} />;
