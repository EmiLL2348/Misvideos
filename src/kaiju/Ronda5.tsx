/**
 * RONDA 5 — EL PUERTO (difícil: hay que RECORDAR) · respuesta 4: quedarte en el muelle.
 * Amanecer. El kaiju vadea la bahía POR DETRÁS del muelle (más lejos de la cámara):
 * el muelle va DELANTE de su cuerpo y la capa de agua tapa lo sumergido, con espuma
 * en la línea de contacto. Va hacia la SIRENA de la colina.
 * PISTAS: (memoria) sigue el RUIDO, como con el helicóptero y la alarma;
 *         (escena) el agua SUBE, pero en el muro del muelle hay una marca vieja de
 *         marea alta: el agua nunca pasa de ahí; las rejillas del metro ya tragan agua.
 *   1 lancha — escapas rápido / el motor hace ruido
 *   2 metro — bajo tierra / el agua entra por las rejillas
 *   3 rampa a la colina — terreno alto / sube hacia la sirena (a donde él va)
 *   4 quedarte en el muelle — parece expuesto / quieto y callado, sobre la marca (✓)
 *   5 barco de carga — enorme y de acero / ya se inclina con cada ola
 */
import React from "react";
import { Gentio, Humano, ROPAS } from "./Gente";
import { Efecto } from "./Hud";
import { Kaiju, PoseK, marchaK } from "./Kaiju";
import { Cielo, Escombros, Farola, Polvo, Skyline } from "./Mundo";
import { CfgRonda, Estado, RondaBase } from "./Ronda";
import { PAL, interp, sacudidas } from "./estilo";

const pal = PAL[5];
const HORIZ = 560;
const WL_K = 690; // línea de agua a la profundidad del kaiju (detrás del muelle)
const WL_BARCO = 640;
const FONDO_K = 980;
const MUELLE_X = 980;
const BORDE_F = 770; // borde delantero del muelle
const BORDE_T = 740; // borde trasero del muelle
const MARCA = 838; // marca vieja de marea alta en el muro
const KESC = 0.74;
const LANCHA_X = 640;

/** Nivel del agua delante del muelle: sube y se detiene justo bajo la marca. */
const nivel = (rel: number) => interp(rel, [-700, 0, 60], [990, 880, MARCA + 16]);
/** x del kaiju (cadera): avanza por la bahía hacia la sirena. */
const kxDe = (rel: number) => Math.min(1750, Math.max(250, rel < 0 ? 800 + rel : 800 + rel * 4));
const rampaY = (x: number) => BORDE_F - (x - 1600) * 0.62;

const AguaDefs: React.FC = () => (
  <defs>
    <linearGradient id="r5-agua" gradientUnits="userSpaceOnUse" x1="0" y1={HORIZ} x2="0" y2="1080">
      <stop offset="0" stopColor="#E8B8A8" />
      <stop offset="0.15" stopColor="#7A8AB0" />
      <stop offset="0.6" stopColor="#3A5A84" />
      <stop offset="1" stopColor="#1E3458" />
    </linearGradient>
  </defs>
);

/** Capa de agua DELANTE de lo sumergido, desde la línea de agua hacia abajo. */
const CapaAgua: React.FC<{ y: number; x0: number; x1: number; op?: number; hasta?: number }> = ({ y, x0, x1, op = 0.86, hasta = 1200 }) => (
  <g>
    <rect x={x0} y={y} width={x1 - x0} height={hasta - y} fill="url(#r5-agua)" opacity={op} />
    <rect x={x0} y={y} width={x1 - x0} height={hasta - y} fill="#0A1E40" opacity={0.18} />
  </g>
);

/** Espuma y ondas donde un cuerpo corta la superficie. */
const Espuma: React.FC<{ x: number; y: number; ancho: number; t: number; fuerza?: number }> = ({ x, y, ancho, t, fuerza = 1 }) => (
  <g>
    {[0, 1, 2].map((i) => {
      const k = ((t / 40 + i / 3) % 1 + 1) % 1;
      return <ellipse key={i} cx={x} cy={y + 2} rx={ancho * (0.6 + k * 1.2)} ry={6 + k * 10} fill="none" stroke="#F4F8FF" strokeWidth={3} opacity={(1 - k) * 0.55 * fuerza} />;
    })}
    <ellipse cx={x} cy={y} rx={ancho * 0.62} ry={7} fill="#F4F8FF" opacity={0.85 * fuerza} />
    {Array.from({ length: 6 }).map((_, i) => (
      <circle key={i} cx={x - ancho * 0.5 + ((i * 37 + t * 2) % ancho)} cy={y - 4 - Math.abs(Math.sin(t / 5 + i)) * 10 * fuerza} r={5} fill="#FFFFFF" opacity={0.7 * fuerza} />
    ))}
  </g>
);

const Carguero: React.FC<{ rel: number; t: number; tu: React.ReactNode | null; vuelca: boolean }> = ({ rel, t, tu, vuelca }) => {
  // ya se inclina cada vez más con las olas (pista); con la ola grande, vuelca
  const escora = interp(rel, [-700, 0], [2, 9]);
  const balanceo = Math.sin(t / 18) * escora;
  const caida = vuelca && rel > 0 ? Math.min(80, Math.pow(Math.max(0, rel - 2), 1.25) * 2.6) : 0;
  const x = 380;
  const hunde = caida > 40 ? (caida - 40) * 1.6 : 0;
  return (
    <g>
      <g transform={`translate(0,${2 * WL_BARCO}) scale(1,-1)`} opacity={0.18}>
        <rect x={x - 260} y={WL_BARCO - 50} width={520} height={50} fill="#3A2A2A" />
      </g>
      <g transform={`translate(0,${hunde}) rotate(${balanceo - caida} ${x + 200} ${WL_BARCO + 30})`}>
        <path d={`M${x - 270},${WL_BARCO - 60} L${x + 270},${WL_BARCO - 60} L${x + 230},${WL_BARCO + 40} L${x - 250},${WL_BARCO + 40} Z`} fill="#7A2A26" />
        <rect x={x - 270} y={WL_BARCO - 64} width={540} height={10} fill="#E8E4DC" />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={x - 230 + i * 100} y={WL_BARCO - 124} width={90} height={60} fill={["#2E6FB8", "#E2B11E", "#2FB37A", "#C8342A"][i]} />
        ))}
        <rect x={x + 170} y={WL_BARCO - 190} width={80} height={130} fill="#E8E4DC" />
        <rect x={x + 182} y={WL_BARCO - 176} width={56} height={18} fill="#24323E" />
        {tu}
      </g>
    </g>
  );
};

/** Posición de la lancha (sobre el agua que sube; si arranca, avanza; el golpe la lanza). */
const lanchaPos = (rel: number, motor: boolean, t: number) => {
  const wl = nivel(rel);
  const vuela = motor && rel > 2 ? rel - 2 : 0;
  const x = LANCHA_X + (motor ? Math.max(0, rel + 40) * 1.6 : 0) - vuela * 6;
  const y = wl + Math.sin(t / 8) * 3 - Math.max(0, vuela * 12 - vuela * vuela * 0.3);
  return { x, y, vuela, wl };
};

const Lancha: React.FC<{ e: Estado; tu: React.ReactNode | null; motor: boolean }> = ({ e, tu, motor }) => {
  const { x, y, vuela, wl } = lanchaPos(e.rel, motor, e.t);
  return (
    <g>
      {vuela <= 0 ? (
        <g>
          <path d={`M${x - 70},${wl + 4} L${x + 80},${wl + 4} L${x + 60},${wl + 26} L${x - 60},${wl + 26} Z`} fill="#E8E4DC" opacity={0.15} />
          {motor ? <path d={`M${x - 70},${wl} Q${x - 220},${wl - 6} ${x - 380},${wl + 14} L${x - 380},${wl + 22} Q${x - 220},${wl + 8} ${x - 70},${wl + 8} Z`} fill="#F4F8FF" opacity={0.7} /> : null}
        </g>
      ) : null}
      <g transform={`translate(${x},${y}) rotate(${-vuela * 12})`}>
        <path d="M-80,-24 L84,-24 Q100,-20 96,-6 L70,14 L-72,14 Z" fill="#E8E4DC" />
        <rect x={-80} y={-28} width={176} height={6} fill="#C8342A" />
        <path d="M-10,-24 L10,-52 L40,-52 L46,-24 Z" fill="#24323E" opacity={0.85} />
        <rect x={-92} y={-30} width={16} height={40} fill="#3A3C44" />
      </g>
      {tu}
      {vuela <= 0 ? <CapaAgua y={wl + 2} x0={x - 110} x1={x + 110} op={0.9} hasta={wl + 40} /> : null}
      {vuela <= 0 ? <Espuma x={x} y={wl + 2} ancho={120} t={e.t} fuerza={motor ? 1 : 0.4} /> : null}
      {motor && vuela <= 0
        ? [0, 1, 2].map((i) => {
            const k = ((e.t / 12 + i / 3) % 1 + 1) % 1;
            return <path key={i} d={`M${x - 100 - k * 60},${wl - 40 - k * 30} q-16,20 0,40`} stroke="#FFF" strokeWidth={4} fill="none" opacity={(1 - k) * 0.8} />;
          })
        : null}
    </g>
  );
};

const Sirena: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={1832} y={290} width={14} height={110} fill="#3A3C44" />
    <path d="M1818,280 L1860,280 L1872,298 L1806,298 Z" fill="#C8342A" />
    <circle cx={1839} cy={272} r={16} fill={Math.floor(t / 8) % 2 === 0 ? "#FF3B30" : "#8A2A22"} />
    {[0, 1, 2].map((i) => {
      const k = ((t / 30 + i / 3) % 1 + 1) % 1;
      return <path key={i} d={`M${1839 - 60 - k * 260},${272 - 80 - k * 120} A${80 + k * 300},${80 + k * 300} 0 0 0 ${1839 - 60 - k * 260},${272 + 80 + k * 120}`} fill="none" stroke="#FFD27A" strokeWidth={5} opacity={(1 - k) * 0.6} />;
    })}
  </g>
);

export const cfgR5: CfgRonda = {
  ronda: 5,
  dificultad: "DIFÍCIL",
  opciones: [
    {
      n: 1,
      etiqueta: "La lancha",
      lugar: "La lancha",
      motivo: "El ruido del motor lo atrae",
      palabra: "lancha",
      pin: [470, 770, 600, 850],
      foco: [700, 820, 1.7],
      tu: [LANCHA_X, 880],
      disuelve: 1,
      mov: (rel) => {
        const p = lanchaPos(rel, true, 0);
        return { x: p.x + 10, y: p.y - 22, accion: "sentado", s: rel, mira: 1 };
      },
    },
    { n: 2, etiqueta: "El metro", lugar: "El metro", motivo: "El agua entra por las rejillas", palabra: "metro", pin: [1325, 600, 1325, 720], foco: [1320, 860, 1.7], tu: [1330, BORDE_F + 190], pose: "mirar", disuelve: 30 },
    { n: 3, etiqueta: "Rampa a la colina", lugar: "Rampa a la colina", motivo: "Va hacia la sirena: a donde él va", palabra: "rampa", pin: [1700, 400, 1720, 520], foco: [1700, 560, 1.6], tu: [1740, rampaY(1740)], pose: "mirar", mira: -1, disuelve: 22 },
    { n: 4, etiqueta: "Quedarte en el muelle", lugar: "Quedarte en el muelle", motivo: "", palabra: "cuatro", pin: [1060, 930, 1130, 790], foco: [1120, 700, 1.5], tu: [1150, BORDE_F], pose: "agachado", mira: -1, celebra: 80 },
    { n: 5, etiqueta: "Barco de carga", lugar: "El barco de carga", motivo: "Ya se inclinaba: la ola lo vuelca", palabra: "barco", pin: [380, 380, 380, 470], foco: [440, 560, 1.7], tu: [300, WL_BARCO - 64], pose: "agachado", disuelve: 14 },
  ],
  orden: [1, 2, 3, 5, 4],
  valida: 4,
  palabraValida: "cuatro",
  razon: "Sigue el ruido. Y el agua nunca pasa de la marca del muro.",
  aciertosPrevios: 4,
  lead: 40,
  vel: 0.45,
  escalaTu: 0.42,
  inicioTu: (e) => ({ x: 1260 - Math.min(1, e.t / 60) * 100, y: BORDE_F, mira: -1, s: Math.min(e.t, 60) * 100 / 60 / 0.42, accion: e.t < 60 ? "caminar" : "mirar" }),
  camara: () => ({ cx: 960, cy: 560, z: 1.0 }),
  sacudida: (e) => (e.foco === 3 ? sacudidas(e.rel, [0, 14], 18, 18) : sacudidas(e.rel, [0], 8, 16)),
  fondo: "#3E4A78",
  escena: (e, tu) => {
    const { t, rel, foco } = e;
    const tuEn = (n: number) => (foco === n ? tu : null);
    const wl = nivel(rel);
    // el kaiju vadea hacia la derecha (hacia la sirena); en la rampa se lanza sobre ella
    const lanza = foco === 3 ? interp(rel, [-30, 10], [0, 520]) : 0;
    const kx = Math.min(1750, kxDe(rel) + lanza);
    const m = marchaK((kx - 250) / KESC, 360, 70);
    const motor = foco === 1 && rel > -40;
    const golpeCola = foco === 1 ? interp(rel, [-20, -4, 0, 16], [0, 0.6, 1, 0.2]) : 0;
    const zarpa = foco === 3 ? interp(rel, [0, 12, 26], [0, 1, 0.4]) : 0;
    const pose: PoseK = {
      t,
      cadera: [0, -470 + m.bob],
      pieCerca: m.pieCerca,
      pieLejos: m.pieLejos,
      inclin: 2 + zarpa * 10,
      cabeza: -4 + Math.sin(t / 28) * 5 + zarpa * 16 - golpeCola * 10,
      boca: foco === 3 ? interp(rel, [0, 10], [0.2, 1]) : interp(rel, [-20, 0, 20], [0, 0.7, 0.2]),
      brazoCerca: m.brazo - zarpa * 80,
      brazoLejos: -m.brazo,
      colaAlza: golpeCola * 0.8,
      colaAmp: 26 + golpeCola * 40,
      hundido: false,
    };
    const ola = rel > 0 ? interp(rel, [0, 30, 90], [0, 1, 0]) : 0;
        const luzMuelle = foco !== 4; // en la opción 4 todo apagado y en silencio
    const chorro = wl < 930;
    return (
      <g>
        <AguaDefs />
        <Cielo pal={pal} id="r5" horizonte={HORIZ} sol={[260, 500, 46]} nubes={5} t={t} />
        <Skyline pal={pal} suelo={HORIZ} semilla={51} alto={0.7} color="#6A6488" luces={0.1} x0={1100} />
        {/* colina (fondo) con la sirena de evacuación */}
        <path d={`M1380,${BORDE_T} Q1560,420 1990,250 L1990,${BORDE_T} Z`} fill="#4E5A56" />
        <path d={`M1460,${BORDE_T} Q1640,470 1990,320 L1990,${BORDE_T} Z`} fill="#5E6A62" />
        <Sirena t={t} />
        {/* bahía */}
        <rect x={-800} y={HORIZ} width={3600} height={BORDE_T - HORIZ + 40} fill="url(#r5-agua)" />
        <rect x={-800} y={HORIZ} width={MUELLE_X + 800} height={1200 - HORIZ} fill="url(#r5-agua)" />
        <path d={`M150,${HORIZ + 4} L370,${HORIZ + 4} L460,1080 L60,1080 Z`} fill="#FFE2B0" opacity={0.12} />
        {Array.from({ length: 14 }).map((_, i) => (
          <rect key={i} x={((i * 157 + t * 0.8) % 1100) - 120} y={HORIZ + 20 + i * 34} width={60 + (i % 3) * 30} height={3} fill="#F4E8E0" opacity={0.25} />
        ))}
        <Carguero rel={rel} t={t} tu={tuEn(5)} vuelca={foco === 5} />
        <CapaAgua y={WL_BARCO + 2} x0={60} x1={720} op={0.9} hasta={WL_BARCO + 60} />
        <Espuma x={390} y={WL_BARCO + 2} ancho={300} t={t} fuerza={0.5 + ola} />
        {/* el kaiju, DETRÁS del muelle: lo sumergido va bajo la capa de agua */}
        <Kaiju x={kx} y={FONDO_K} escala={KESC} id="k5" luz={pal.luz} pose={pose} sinSombra />
        <CapaAgua y={WL_K} x0={kx - 900} x1={kx + 500} hasta={1200} />
        <Espuma x={kx + 10} y={WL_K} ancho={150} t={t} fuerza={1} />
        <Espuma x={kx - 260} y={WL_K} ancho={90} t={t + 13} fuerza={0.7} />
        {golpeCola > 0.5 ? <Polvo t={rel} t0={-2} x={LANCHA_X - 60} y={wl - 10} ancho={300} n={16} semilla={8} color="#F4F8FF" dur={70} /> : null}
        {ola > 0 ? <path d={`M${kx - 900},${WL_K} Q${kx - 400},${WL_K - 80 * ola} ${kx},${WL_K} L${kx},${WL_K + 30} L${kx - 900},${WL_K + 30} Z`} fill="#E8F0FF" opacity={0.6 * ola} /> : null}
        {/* rampa a la colina (sobre la ladera) */}
        <path d={`M1600,${BORDE_F} L1960,${rampaY(1960)} L1960,${rampaY(1960) + 24} L1600,${BORDE_F + 24} Z`} fill="#A49C98" />
        {Array.from({ length: 8 }).map((_, i) => (
          <line key={i} x1={1610 + i * 46} y1={rampaY(1610 + i * 46) - 26} x2={1610 + i * 46} y2={rampaY(1610 + i * 46)} stroke="#E8E2DC" strokeWidth={3} />
        ))}
        <path d={`M1600,${BORDE_F - 26} L1960,${rampaY(1960) - 26}`} stroke="#E8E2DC" strokeWidth={4} />
        {tuEn(3)}
        {foco === 3 ? <Escombros t={rel} t0={12} x={1740} y={rampaY(1740) - 20} suelo={BORDE_F} n={14} semilla={3} color="#A49C98" dispersion={120} tam={18} /> : null}
        {/* muelle de hormigón: DELANTE del kaiju */}
        <path d={`M${MUELLE_X},${BORDE_F} L${MUELLE_X + 30},${BORDE_T} L1990,${BORDE_T} L1990,${BORDE_F} Z`} fill="#A09A9C" />
        <rect x={MUELLE_X} y={BORDE_F} width={1010} height={330} fill="#8A8488" />
        <rect x={MUELLE_X} y={BORDE_F} width={1010} height={8} fill="#B8B0B4" />
        {/* MARCA vieja de marea alta (algas): el agua nunca pasa de ahí */}
        <rect x={MUELLE_X} y={MARCA + 14} width={1010} height={160} fill="#4E5A50" opacity={0.45} />
        <rect x={MUELLE_X} y={MARCA} width={1010} height={16} fill="#1E3A26" />
        {Array.from({ length: 34 }).map((_, i) => (
          <path key={i} d={`M${MUELLE_X + 10 + i * 30},${MARCA + 16} q4,${8 + (i % 3) * 5} -2,${14 + (i % 4) * 4}`} stroke="#2E5A36" strokeWidth={4} fill="none" />
        ))}
        <rect x={1236} y={BORDE_F - 76} width={170} height={24} rx={4} fill="#1E5AC8" />
        <text x={1321} y={BORDE_F - 58} textAnchor="middle" fontFamily="Arial Black, sans-serif" fontSize={18} fill="#fff">
          Ⓜ METRO
        </text>
        <rect x={1240} y={BORDE_F - 52} width={8} height={52} fill="#2A2E3A" />
        <rect x={1398} y={BORDE_F - 52} width={8} height={52} fill="#2A2E3A" />
        {/* contenedores (referencia de escala), delante del kaiju */}
        {[
          [1430, 0, "#2E6FB8"],
          [1430, 1, "#E2B11E"],
        ].map(([x, n, c], i) => (
          <rect key={i} x={x as number} y={BORDE_F - 70 - (n as number) * 70} width={150} height={66} fill={c as string} stroke="#00000033" strokeWidth={3} />
        ))}
        {/* bolardo y farola del muelle (se APAGA en la opción 4) */}
        {[1090, 1190].map((x) => (
          <g key={x}>
            <ellipse cx={x + 9} cy={BORDE_F + 2} rx={16} ry={4} fill="#000" opacity={0.35} />
            <rect x={x} y={BORDE_F - 26} width={18} height={26} rx={5} fill="#3A3C44" />
          </g>
        ))}
        <Farola x={1040} suelo={BORDE_F} h={230} encendida={luzMuelle} luz="#FFE2A0" />
        {tuEn(4)}
        {foco === null ? (
          <g>
            <Gentio t={t} n={4} x0={1440} x1={1980} suelo={BORDE_F} dir={1} semilla={7} escala={0.4} vel={4} prof={2} />
            <Humano x={1560} y={BORDE_F} escala={0.42} mira={-1} ropa={ROPAS[6]} accion="señalar" s={t} gesto="miedo" />
          </g>
        ) : null}
        {foco === null ? tu : null}
        {/* agua delante del muro del muelle y de la bahía cercana: SUBE */}
        {/* franja mojada: hasta donde ha subido ya */}
        <rect x={MUELLE_X} y={wl - 18} width={1010} height={18} fill="#5A6470" opacity={0.6} />
        <CapaAgua y={wl} x0={-800} x1={2000} op={0.92} hasta={1200} />
        <rect x={-800} y={wl - 2} width={2800} height={4} fill="#F4F8FF" opacity={0.5} />
        <Espuma x={MUELLE_X + 300} y={wl} ancho={260} t={t} fuerza={0.4} />
        {/* metro del puerto: corte del interior del muelle; el agua entra por las rejillas */}
        <rect x={1240} y={BORDE_F + 8} width={170} height={232} fill="#22252E" />
        <path d={`M1250,${BORDE_F + 8} L1360,${BORDE_F + 180} L1360,${BORDE_F + 196} L1250,${BORDE_F + 26} Z`} fill="#4A4E5A" />
        <rect x={1240} y={BORDE_F + 190} width={170} height={20} fill="#4A4E5A" />
        {tuEn(2)}
        {chorro ? <rect x={1240} y={wl + 8} width={170} height={Math.max(0, BORDE_F + 240 - wl - 8)} fill="#3A6A9A" opacity={0.85} /> : null}
        {chorro ? <rect x={1240} y={wl + 6} width={170} height={4} fill="#DDEEFF" opacity={0.7} /> : null}
        <rect x={1236} y={BORDE_F + 8} width={6} height={232} fill="#6A6468" />
        <rect x={1408} y={BORDE_F + 8} width={6} height={232} fill="#6A6468" />
        {[1258, 1350].map((x) => (
          <g key={x}>
            <rect x={x} y={896} width={44} height={34} fill="#1A1C22" />
            {[0, 1, 2, 3].map((k) => (
              <line key={k} x1={x + 4 + k * 11} y1={896} x2={x + 4 + k * 11} y2={930} stroke="#6A6E7A" strokeWidth={3} />
            ))}
            {chorro ? <path d={`M${x + 22},${Math.max(wl, 896)} q14,16 10,${Math.max(10, 60 - (930 - wl) * 0.3)}`} stroke="#DDEEFF" strokeWidth={6} fill="none" opacity={0.85} /> : null}
          </g>
        ))}
        {/* lancha (opción 1): flota sobre la línea de agua */}
        <Lancha e={e} tu={tuEn(1)} motor={motor} />
        <rect x={-800} y={-1600} width={3600} height={2800} fill={pal.niebla} />
        {foco === 4 && rel > 30 ? <rect x={-800} y={-1600} width={3600} height={2800} fill="#000" opacity={0.08} /> : null}
      </g>
    );
  },
  sonidos: (info) => (
    <>
      <Efecto archivo="sirena" en={0} vol={0.3} dur={info.fin} />
      <Efecto archivo="olas" en={0} vol={0.35} dur={info.fin} />
      <Efecto archivo="agua" en={0} vol={0.25} dur={info.cuenta} />
      <Efecto archivo="gaviotas" en={20} vol={0.2} dur={240} />
      <Efecto archivo="rugido" en={info.cue("opciones", "sirena") - 6} vol={0.55} dur={120} velocidad={0.9} />
      {info.clave.map((c, k) => (
        <Efecto key={k} archivo="chapoteo" en={c - 10} vol={0.6} />
      ))}
      <Efecto archivo="motor-lancha" en={info.enRel(0, -40)} vol={0.5} dur={info.clave[0] - info.enRel(0, -40)} />
      <Efecto archivo="golpe-agua" en={info.clave[0] + 1} vol={0.7} />
      <Efecto archivo="agua" en={info.clave[1]} vol={0.5} dur={90} />
      <Efecto archivo="pisada" en={info.enRel(2, 10)} vol={0.85} />
      <Efecto archivo="metal" en={info.enRel(3, 10)} vol={0.5} />
      <Efecto archivo="oleaje" en={info.clave[3] + 6} vol={0.6} />
      <Efecto archivo="alivio" en={info.enRel(4, 80)} vol={0.35} />
    </>
  ),
};

export const Ronda5: React.FC = () => <RondaBase cfg={cfgR5} />;
