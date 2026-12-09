/**
 * RONDA 4 — LA COLA (difícil) · respuesta 5: bajo el paso a desnivel (la improbable).
 * Tormenta con lluvia. El kaiju se aleja hacia la izquierda y su cola barre la
 * avenida A RAS DE SUELO, de un lado a otro.
 * PISTA: la cola pasa a la altura de una persona, de la estatua y del pie del
 * poste; el paso a desnivel está POR DEBAJO de la calle y tiene techo de hormigón.
 * TRAMPA: esperar a que pase (la cola vuelve y llega más lejos).
 */
import React from "react";
import { Efecto } from "./Hud";
import { K, Kaiju, curvaCerrada } from "./Kaiju";
import { Arbol, Cielo, Coche, Edificio, Escombros, Farola, Lluvia, Papeles, Polvo, Semaforo, Skyline } from "./Mundo";
import { CfgRonda, Estado, RondaBase } from "./Ronda";
import { P, PAL, interp, mezclar, sacudidas } from "./estilo";

const pal = PAL[4];
const ACERA_F = 700;
const CALZADA = 760;
const ACERA_C = 890;
const BANDA = 800; // altura (y) del barrido de la cola
const KX = -40;
const KESC = 1.25;
const RAIZ: P = [KX + 30, ACERA_C - 470 * KESC + 20];
const PASO_X0 = 1440;
const PASO_X1 = 1700;

const ease = (x: number) => x * x * (3 - 2 * x);
/** Posición de la punta de la cola según el tiempo relativo al barrido. */
export const puntaCola = (rel: number, t: number) => {
  if (rel < -60) return 520 + 520 * (0.5 - 0.5 * Math.cos(t / 34));
  if (rel < 0) {
    const base = 520 + 520 * (0.5 - 0.5 * Math.cos(t / 34));
    return base + (330 - base) * ease((rel + 60) / 60);
  }
  if (rel < 26) return 330 + (1730 - 330) * ease(rel / 26);
  if (rel < 44) return 1730 + (820 - 1730) * ease((rel - 26) / 18);
  if (rel < 70) return 820 + (2180 - 820) * ease((rel - 44) / 26);
  return 2180 + (640 - 2180) * ease(Math.min(1, (rel - 70) / 50));
};
/** rel en que la punta alcanza x por primera vez (barrido de ida o de vuelta). */
const golpe = (x: number, vuelta = false) => {
  for (let r = vuelta ? 44 : 0; r < 120; r += 0.5) if (puntaCola(r, 0) >= x) return r;
  return 999;
};

const ColaBarrido: React.FC<{ e: Estado }> = ({ e }) => {
  const tip = puntaCola(e.rel, e.t);
  const tipAntes = puntaCola(e.rel - 2, e.t - 2);
  const rapidez = Math.min(1, Math.abs(tip - tipAntes) / 120);
  const N = 18;
  const pts: P[] = [];
  const anchos: number[] = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const x = RAIZ[0] + (tip - RAIZ[0]) * u;
    const caida = ease(Math.min(1, u / 0.32));
    const y = RAIZ[1] + (BANDA - RAIZ[1]) * caida + Math.sin(e.t * 0.35 - u * 9) * 14 * u;
    pts.push([x, y]);
    anchos.push(Math.max(10, 120 * Math.pow(1 - u, 0.75)));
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
      {/* estela de movimiento */}
      {rapidez > 0.15 ? <path d={contorno} fill={K.pielOsc} opacity={0.25 * rapidez} transform={`translate(${(tipAntes - tip) * 0.5},0)`} /> : null}
      <path d={contorno} fill={K.piel} />
      <path d={contorno} fill="url(#k4-escG)" />
      <path d={contorno} fill="url(#k4-vol)" />
      {pts.slice(1, N).map((p, i) => (
        <path key={i} d={`M${up[i + 1][0]},${up[i + 1][1]} L${dn[i + 1][0]},${dn[i + 1][1]}`} stroke={K.pielOsc} strokeWidth={Math.max(2, 7 - i * 0.3)} opacity={0.6} />
      ))}
      {/* espinas dorsales */}
      {up.slice(1, N - 1).map((p, i) => {
        const h = anchos[i + 1] * 0.45;
        return <path key={i} d={`M${p[0] - h * 0.5},${p[1] + 3} L${p[0] - h * 0.2},${p[1] - h} L${p[0] + h * 0.4},${p[1] + 3} Z`} fill={K.cuernoOsc} stroke={K.pielOsc} strokeWidth={2} />;
      })}
      <path d={contorno} fill="none" stroke={pal.luz} strokeWidth={3} opacity={0.5} />
      {/* salpicaduras donde roza el suelo mojado */}
      {rapidez > 0.2
        ? Array.from({ length: 8 }).map((_, i) => (
            <ellipse key={i} cx={tip - 60 - i * 40} cy={ACERA_C - 4 - (i % 3) * 6} rx={18} ry={6} fill="#CFE6F5" opacity={0.5 * rapidez * (1 - i / 8)} />
          ))
        : null}
    </g>
  );
};

const Estatua: React.FC<{ rel: number; tu: React.ReactNode | null; golpeR: number }> = ({ rel, tu, golpeR }) => {
  const d = rel - golpeR;
  const vuela = d > 0;
  const x = 1270;
  const tx = vuela ? d * 22 : 0;
  const ty = vuela ? -d * 14 + d * d * 0.6 : 0;
  const giro = vuela ? d * 14 : 0;
  return (
    <g>
      {tu}
      <ellipse cx={x} cy={ACERA_C + 2} rx={70} ry={8} fill="#000" opacity={0.35} />
      <g transform={`translate(${tx},${Math.min(ty, 60)}) rotate(${giro} ${x} ${ACERA_C - 100})`}>
        <rect x={x - 55} y={ACERA_C - 80} width={110} height={80} fill="#8A8E92" />
        <rect x={x - 62} y={ACERA_C - 90} width={124} height={14} fill="#A0A4A8" />
        {/* figura de un jinete abstracto en bronce */}
        <path d={`M${x - 40},${ACERA_C - 90} L${x - 30},${ACERA_C - 150} Q${x},${ACERA_C - 175} ${x + 34},${ACERA_C - 150} L${x + 42},${ACERA_C - 90} Z`} fill="#4E6A58" />
        <circle cx={x + 2} cy={ACERA_C - 200} r={20} fill="#4E6A58" />
        <path d={`M${x + 18},${ACERA_C - 190} l40,-40`} stroke="#4E6A58" strokeWidth={10} strokeLinecap="round" />
      </g>
    </g>
  );
};

const PasoDesnivel: React.FC<{ tu: React.ReactNode | null }> = ({ tu }) => (
  <g>
    {/* hueco bajo la calle: carril inferior y techo de hormigón */}
    <rect x={PASO_X0} y={ACERA_C} width={PASO_X1 - PASO_X0} height={190} fill="#121418" />
    <rect x={PASO_X0} y={ACERA_C + 150} width={PASO_X1 - PASO_X0} height={40} fill="#2A3036" />
    <path d={`M${PASO_X0},${ACERA_C + 168} L${PASO_X1},${ACERA_C + 168}`} stroke="#E8D08A" strokeWidth={4} strokeDasharray="20 16" />
    {tu}
    <rect x={PASO_X0 - 30} y={ACERA_C} width={30} height={190} fill="#6A7076" />
    <rect x={PASO_X1} y={ACERA_C} width={30} height={190} fill="#6A7076" />
    {/* losa de hormigón: es el TECHO (a nivel de la calle) */}
    <rect x={PASO_X0 - 30} y={ACERA_C - 6} width={PASO_X1 - PASO_X0 + 60} height={44} fill="#8A9096" />
    <rect x={PASO_X0 - 30} y={ACERA_C - 6} width={PASO_X1 - PASO_X0 + 60} height={6} fill="#B8BEC4" />
    <text x={(PASO_X0 + PASO_X1) / 2} y={ACERA_C + 26} textAnchor="middle" fontFamily="Arial Black, sans-serif" fontSize={18} fill="#2A3036">
      PASO A DESNIVEL
    </text>
  </g>
);

export const cfgR4: CfgRonda = {
  ronda: 4,
  dificultad: "DIFÍCIL",
  opciones: [
    { n: 1, etiqueta: "Cruzar ahora", lugar: "Cruzar ahora", motivo: "Quedas en pleno barrido", palabra: "cruzar", pin: [900, 600, 900, 760], foco: [880, 760, 1.9], tu: [900, 840], disuelve: golpe(900) - 1 },
    { n: 2, etiqueta: "Esperar a que pase", lugar: "Esperar a que pase", motivo: "La cola vuelve… y llega más lejos", palabra: "esperar", pin: [1830, 640, 1830, 800], foco: [1720, 780, 1.7], tu: [1830, ACERA_C], disuelve: golpe(1830, true) - 1 },
    { n: 3, etiqueta: "Subir al poste", lugar: "Subir al poste", motivo: "El poste cae de un golpe", palabra: "poste", pin: [1020, 470, 1070, 600], foco: [1080, 700, 1.7], tu: [1080, ACERA_C - 160], disuelve: golpe(1080) + 2 },
    { n: 4, etiqueta: "Tras la estatua", lugar: "Detrás de la estatua", motivo: "La estatua sale volando", palabra: "estatua", pin: [1270, 560, 1270, 680], foco: [1290, 760, 1.9], tu: [1330, ACERA_C], disuelve: golpe(1270) + 1 },
    { n: 5, etiqueta: "Bajo el paso a desnivel", lugar: "Bajo el paso a desnivel", motivo: "Techo de hormigón: la cola pasa por encima", palabra: "cinco", pin: [1570, 1000, 1570, 1040], foco: [1570, 900, 1.6], tu: [1570, ACERA_C + 150], agachado: 1 },
  ],
  orden: [1, 2, 3, 4, 5],
  valida: 5,
  palabraValida: "cinco",
  razon: "El paso a desnivel tiene techo de hormigón: la cola pasa por encima.",
  aciertosPrevios: 3,
  lead: 30,
  vel: 0.42,
  escalaTu: 0.36,
  inicioTu: () => ({ x: 1790, y: ACERA_C, mira: -1, s: 0, correr: false, vista: "frente" }),
  camara: (e) => ({ cx: 1000, cy: 600, z: 1.0 }),
  sacudida: (e) => {
    const b = sacudidas(e.rel, [golpe(1080), golpe(1270)], 10, 14);
    return { x: b.x, y: b.y };
  },
  fondo: "#1C242C",
  escena: (e, tu) => {
    const { t, rel, foco } = e;
    const tuEn = (n: number) => (foco === n ? tu : null);
    const rayo = (Math.floor(t) % 210 > 196 && Math.floor(t) % 210 < 200) || (rel > -2 && rel < 2);
    const posteCae = rel > golpe(1080);
    const dp = Math.max(0, rel - golpe(1080));
    return (
      <g>
        <Cielo pal={pal} id="r4" horizonte={ACERA_F} nubes={10} t={t * 3} />
        {rayo ? <path d="M1400,-20 L1360,120 L1400,130 L1340,300" stroke="#F0F8FF" strokeWidth={5} fill="none" /> : null}
        <Skyline pal={pal} suelo={ACERA_F - 20} semilla={41} alto={1.4} luces={0.2} />
        <Edificio pal={pal} x={300} suelo={ACERA_F} w={280} h={420} semilla={14} toldo="#3A6A8A" />
        <Edificio pal={pal} x={620} suelo={ACERA_F} w={320} h={520} semilla={15} />
        <Edificio pal={pal} x={980} suelo={ACERA_F} w={260} h={380} semilla={16} toldo="#8A3A3A" letrero="HOTEL" />
        <Edificio pal={pal} x={1280} suelo={ACERA_F} w={360} h={560} semilla={17} />
        <Edificio pal={pal} x={1680} suelo={ACERA_F} w={300} h={440} semilla={18} toldo="#3A8A5A" />
        <rect x={-800} y={ACERA_F} width={3600} height={CALZADA - ACERA_F} fill={pal.acera} />
        {[200, 760, 1380].map((x) => (
          <Arbol key={x} x={x} suelo={ACERA_F + 30} t={t} viento={1.6} color="#2E4A3A" />
        ))}
        {/* el kaiju se aleja (izquierda); la cola sale de su cadera */}
        <Kaiju x={KX} y={ACERA_C} escala={KESC} mira={-1} id="k4" luz={pal.luz} pose={{ t, inclin: -2, colaLargo: 0.12, cabeza: Math.sin(t / 30) * 6, pieCerca: [60, 0], pieLejos: [-90, 0], brazoCerca: 10, hundido: true }} />
        {/* calzada mojada con reflejos */}
        <rect x={-800} y={CALZADA} width={3600} height={ACERA_C - CALZADA} fill={pal.suelo} />
        {Array.from({ length: 24 }).map((_, i) => (
          <rect key={i} x={-700 + i * 130} y={824} width={70} height={6} fill="#E8E0C8" opacity={0.6} />
        ))}
        {/* paso de cebra (opción 1) */}
        {Array.from({ length: 6 }).map((_, i) => (
          <path key={i} d={`M${840 + i * 22},${CALZADA + 4} l14,0 l26,${ACERA_C - CALZADA - 8} l-14,0 Z`} fill="#E8E8E0" opacity={0.8} />
        ))}
        <Coche x={520} suelo={CALZADA + 60} color="#C8C8C8" faros t={t} alarma={rel > 0 ? 0 : -1} />
        <Semaforo x={800} suelo={ACERA_C + 2} estado={2} />
        {tuEn(1)}
        {/* reflejos de luces en el asfalto mojado */}
        {[400, 980, 1600].map((x, i) => (
          <rect key={x} x={x} y={CALZADA + 10} width={16} height={110} fill={pal.ventana} opacity={0.12 + 0.05 * Math.sin(t / 7 + i)} />
        ))}
        {/* acera cercana */}
        <rect x={-800} y={ACERA_C} width={PASO_X0 - 30 + 800} height={300} fill={mezclar(pal.acera, "#FFFFFF", 0.05)} />
        <rect x={PASO_X1 + 30} y={ACERA_C} width={1200} height={300} fill={mezclar(pal.acera, "#FFFFFF", 0.05)} />
        <rect x={-800} y={ACERA_C} width={3600} height={6} fill={mezclar(pal.acera, "#000000", 0.3)} />
        {/* poste (opción 3): cae al recibir el golpe */}
        <g transform={`rotate(${posteCae ? Math.min(84, dp * dp * 0.6) : 0} 1080 ${ACERA_C})`}>
          <Farola x={1080} suelo={ACERA_C} h={300} encendida={!posteCae} luz="#FFE8B0" />
          {tuEn(3)}
        </g>
        {posteCae && dp > 10 ? <Escombros t={dp} t0={10} x={1300} y={ACERA_C - 20} suelo={ACERA_C + 4} n={10} semilla={4} color="#55575E" dispersion={60} tam={10} /> : null}
        <Estatua rel={rel} tu={tuEn(4)} golpeR={golpe(1270)} />
        <PasoDesnivel tu={tuEn(5)} />
        {tuEn(2)}
        {foco === null ? tu : null}
        {/* la cola (delante de todo lo que está en la calle) */}
        <ColaBarrido e={e} />
        <Polvo t={rel} t0={4} x={1000} y={ACERA_C} ancho={900} n={12} semilla={3} color="#8A98A4" dur={80} />
        <Papeles t={t} n={16} y0={500} y1={980} viento={10} />
        <Lluvia t={t} n={260} ang={14} opacidad={0.55} />
        {rayo ? <rect x={-800} y={-1600} width={3600} height={2800} fill="#E8F4FF" opacity={0.35} /> : null}
        <rect x={-800} y={-1600} width={3600} height={2800} fill={pal.niebla} />
      </g>
    );
  },
  encima: (e) => <Lluvia t={e.f} n={50} ang={14} opacidad={0.4} semilla={9} />,
  sonidos: (info) => (
    <>
      <Efecto archivo="lluvia" en={0} vol={0.4} dur={info.fin} />
      <Efecto archivo="trueno" en={14} vol={0.5} />
      <Efecto archivo="viento" en={0} vol={0.3} dur={info.fin} />
      <Efecto archivo="rugido" en={info.opc + 4} vol={0.5} dur={120} velocidad={0.85} />
      {info.clave.map((c, k) => (
        <React.Fragment key={k}>
          <Efecto archivo="cola" en={c - 4} vol={0.85} velocidad={0.8} />
          <Efecto archivo="cola" en={Math.round(c + 44 / 0.42) - 4} vol={0.7} velocidad={0.8} />
          <Efecto archivo="trueno" en={c} vol={0.35} />
        </React.Fragment>
      ))}
      <Efecto archivo="poste" en={Math.round(info.clave[2] + golpe(1080) / 0.42)} vol={0.7} />
      <Efecto archivo="metal" en={Math.round(info.clave[3] + golpe(1270) / 0.42)} vol={0.6} />
      <Efecto archivo="alivio" en={Math.round(info.clave[4] + 30 / 0.42)} vol={0.35} />
    </>
  ),
};

export const Ronda4: React.FC = () => <RondaBase cfg={cfgR4} />;
