/**
 * RONDA 5 — EL PUERTO (difícil, con giro) · respuesta 4: apagar todo y quedarse quieto.
 * Amanecer. El kaiju VADEA el puerto hacia la sirena de la colina.
 * AGUA corregida: la superficie es una capa DELANTE de la parte sumergida
 * (oscurecida y azulada), con espuma y ondas donde el cuerpo corta el agua;
 * los barcos flotan SOBRE la línea de agua, con estela y reflejo.
 * PISTA: igual que con el helicóptero, sigue el RUIDO (sirena, motor).
 */
import React from "react";
import { Efecto } from "./Hud";
import { Kaiju, PoseK, marchaK } from "./Kaiju";
import { Cielo, Escombros, Farola, Multitud, Polvo, Skyline } from "./Mundo";
import { CfgRonda, Estado, RondaBase } from "./Ronda";
import { PAL, interp, mezclar, sacudidas } from "./estilo";

const pal = PAL[5];
const HORIZ = 560;
const WL_K = 720; // línea de agua a la profundidad del kaiju
const WL_BARCO = 640; // carguero (más lejos)
const WL_LANCHA = 850; // lancha (más cerca)
const FONDO_K = 1010; // lecho marino bajo el kaiju (fuera de cuadro)
const MUELLE_X = 980;
const MUELLE_Y = 770;
const KESC = 0.74;

const rampaY = (x: number) => MUELLE_Y - (x - 1420) * 0.74;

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
const CapaAgua: React.FC<{ y: number; x0: number; x1: number; op?: number }> = ({ y, x0, x1, op = 0.86 }) => (
  <g>
    <rect x={x0} y={y} width={x1 - x0} height={1200 - y} fill="url(#r5-agua)" opacity={op} />
    <rect x={x0} y={y} width={x1 - x0} height={1200 - y} fill="#0A1E40" opacity={0.18} />
  </g>
);

/** Espuma y ondas donde un cuerpo corta la superficie (se mueven con él). */
const Espuma: React.FC<{ x: number; y: number; ancho: number; t: number; fuerza?: number }> = ({ x, y, ancho, t, fuerza = 1 }) => (
  <g>
    {[0, 1, 2].map((i) => {
      const k = ((t / 40 + i / 3) % 1 + 1) % 1;
      return <ellipse key={i} cx={x} cy={y + 2} rx={ancho * (0.6 + k * 1.2)} ry={8 + k * 14} fill="none" stroke="#F4F8FF" strokeWidth={3} opacity={(1 - k) * 0.55 * fuerza} />;
    })}
    <ellipse cx={x} cy={y} rx={ancho * 0.62} ry={9} fill="#F4F8FF" opacity={0.85 * fuerza} />
    {Array.from({ length: 6 }).map((_, i) => (
      <circle key={i} cx={x - ancho * 0.5 + ((i * 37 + t * 2) % ancho)} cy={y - 4 - Math.abs(Math.sin(t / 5 + i)) * 10 * fuerza} r={5} fill="#FFFFFF" opacity={0.7 * fuerza} />
    ))}
  </g>
);

const Carguero: React.FC<{ rel: number; t: number; tu: React.ReactNode | null }> = ({ rel, t, tu }) => {
  const vuelca = rel > 0 ? Math.min(78, Math.pow(Math.max(0, rel - 4), 1.25) * 2.6) : 0;
  const balanceo = Math.sin(t / 22) * 1.5;
  const x = 380;
  const hunde = vuelca > 40 ? (vuelca - 40) * 1.6 : 0;
  return (
    <g>
      {/* reflejo en el agua */}
      <g transform={`translate(0,${2 * WL_BARCO}) scale(1,-1)`} opacity={0.18}>
        <rect x={x - 260} y={WL_BARCO - 50} width={520} height={50} fill="#3A2A2A" />
      </g>
      <g transform={`translate(0,${hunde}) rotate(${balanceo - vuelca} ${x + 200} ${WL_BARCO + 30})`}>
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

const Lancha: React.FC<{ e: Estado; tu: React.ReactNode | null; motor: boolean; vuela: number }> = ({ e, tu, motor, vuela }) => {
  const bob = Math.sin(e.t / 8) * 3;
  const x = 860 + (motor ? Math.max(0, e.rel + 30) * 1.2 : 0) - vuela * 6;
  const y = WL_LANCHA + bob - Math.max(0, vuela * 12 - vuela * vuela * 0.3);
  const giro = -vuela * 12;
  return (
    <g>
      {vuela <= 0 ? (
        <g>
          {/* reflejo */}
          <path d={`M${x - 70},${WL_LANCHA + 4} L${x + 80},${WL_LANCHA + 4} L${x + 60},${WL_LANCHA + 26} L${x - 60},${WL_LANCHA + 26} Z`} fill="#E8E4DC" opacity={0.15} />
          {/* estela del motor */}
          {motor ? <path d={`M${x - 70},${WL_LANCHA} Q${x - 220},${WL_LANCHA - 6} ${x - 380},${WL_LANCHA + 14} L${x - 380},${WL_LANCHA + 22} Q${x - 220},${WL_LANCHA + 8} ${x - 70},${WL_LANCHA + 8} Z`} fill="#F4F8FF" opacity={0.7} /> : null}
        </g>
      ) : null}
      <g transform={`translate(${x},${y}) rotate(${giro})`}>
        <path d="M-80,-24 L84,-24 Q100,-20 96,-6 L70,14 L-72,14 Z" fill="#E8E4DC" />
        <rect x={-80} y={-28} width={176} height={6} fill="#C8342A" />
        <path d="M-10,-24 L10,-52 L40,-52 L46,-24 Z" fill="#24323E" opacity={0.85} />
        <rect x={-92} y={-30} width={16} height={40} fill="#3A3C44" />
        <g transform="translate(0,-24)">{tu}</g>
      </g>
      {/* agua delante del casco: el barco flota SOBRE la línea */}
      {vuela <= 0 ? <CapaAgua y={WL_LANCHA + 2} x0={x - 110} x1={x + 110} op={0.9} /> : null}
      {vuela <= 0 ? <Espuma x={x} y={WL_LANCHA + 2} ancho={120} t={e.t} fuerza={motor ? 1 : 0.4} /> : null}
      {motor && vuela <= 0
        ? [0, 1, 2].map((i) => {
            const k = ((e.t / 12 + i / 3) % 1 + 1) % 1;
            return <path key={i} d={`M${x - 100 - k * 60},${WL_LANCHA - 40 - k * 30} q-16,20 0,40`} stroke="#FFF" strokeWidth={4} fill="none" opacity={(1 - k) * 0.8} />;
          })
        : null}
    </g>
  );
};

const Sirena: React.FC<{ t: number; activa: boolean }> = ({ t, activa }) => (
  <g>
    <rect x={1832} y={300} width={14} height={110} fill="#3A3C44" />
    <path d="M1818,290 L1860,290 L1872,308 L1806,308 Z" fill="#C8342A" />
    <circle cx={1839} cy={282} r={16} fill={Math.floor(t / 8) % 2 === 0 ? "#FF3B30" : "#8A2A22"} />
    {activa
      ? [0, 1, 2].map((i) => {
          const k = ((t / 30 + i / 3) % 1 + 1) % 1;
          return <path key={i} d={`M${1839 - 60 - k * 260},${282 - 80 - k * 120} A${80 + k * 300},${80 + k * 300} 0 0 0 ${1839 - 60 - k * 260},${282 + 80 + k * 120}`} fill="none" stroke="#FFD27A" strokeWidth={5} opacity={(1 - k) * 0.6} />;
        })
      : null}
  </g>
);

export const cfgR5: CfgRonda = {
  ronda: 5,
  dificultad: "DIFÍCIL",
  opciones: [
    { n: 1, etiqueta: "Lancha con motor", lugar: "La lancha con motor", motivo: "El ruido del motor lo atrae", palabra: "lancha", pin: [860, 640, 860, 790], foco: [860, 760, 1.8], tu: [0, -2], marca: [860, WL_LANCHA - 26], disuelve: 2 },
    { n: 2, etiqueta: "El metro", lugar: "El metro", motivo: "Ya se está inundando", palabra: "metro", pin: [1300, 600, 1300, 740], foco: [1300, 880, 1.7], tu: [1290, 1020], disuelve: 14 },
    { n: 3, etiqueta: "Rampa a la colina", lugar: "Rampa a la colina", motivo: "Sube hacia la sirena: a donde él va", palabra: "rampa", pin: [1580, 440, 1580, 580], foco: [1500, 600, 1.6], tu: [1580, rampaY(1580)], disuelve: 22 },
    { n: 4, etiqueta: "Apagar todo y quieto", lugar: "Apagar todo y quieto", motivo: "", palabra: "cuatro", pin: [1170, 560, 1170, 690], foco: [1020, 640, 1.35], tu: [1170, MUELLE_Y] },
    { n: 5, etiqueta: "Barco de carga", lugar: "El barco de carga", motivo: "Se vuelca con la ola", palabra: "barco", pin: [380, 360, 380, 470], foco: [440, 560, 1.7], tu: [300, WL_BARCO - 64], disuelve: 16 },
  ],
  orden: [1, 2, 3, 5, 4],
  valida: 4,
  palabraValida: "cuatro",
  razon: "Sigue el ruido. Quieto y en silencio, pasa de largo.",
  aciertosPrevios: 4,
  lead: 34,
  vel: 0.45,
  escalaTu: 0.32,
  inicioTu: (e) => ({ x: 1250 - Math.min(1, e.t / 60) * 80, y: MUELLE_Y, mira: -1, s: e.t * 2.6, correr: false, vista: e.t < 60 ? "perfil" : "frente" }),
  camara: () => ({ cx: 960, cy: 560, z: 1.0 }),
  sacudida: (e) => (e.foco === 3 ? sacudidas(e.rel, [0, 14], 18, 18) : sacudidas(e.rel, [0], 8, 16)),
  fondo: "#3E4A78",
  escena: (e, tu) => {
    const { t, rel, foco } = e;
    const tuEn = (n: number) => (foco === n ? tu : null);
    // el kaiju vadea hacia la derecha (hacia la sirena); en la rampa se lanza al muelle
    const avance = foco === null ? interp(t, [0, 600], [0, 260]) : 260 + Math.max(-40, rel) * 1.6;
    const lanza = foco === 3 ? interp(rel, [0, 26], [0, 560]) : 0;
    const kx = 230 + avance + lanza;
    const m = marchaK((avance + lanza) / KESC, 360, 80);
    const motor = foco === 1 && rel > -30;
    const aLancha = foco === 1 ? interp(rel, [-30, -6], [0, 1]) : 0;
    const zarpa = foco === 1 ? interp(rel, [-8, 0, 12], [0, 1, 0.3]) : foco === 3 ? interp(rel, [10, 22, 34], [0, 1, 0.4]) : 0;
    const pose: PoseK = {
      t,
      pieCerca: m.pieCerca,
      pieLejos: m.pieLejos,
      cadera: [0, -470 + m.bob],
      inclin: 2 + aLancha * 8,
      cabeza: -4 + aLancha * 26 + Math.sin(t / 28) * 4,
      boca: foco === 3 ? interp(rel, [0, 10], [0.2, 1]) : interp(rel, [-20, 0, 20], [0, 0.7, 0.2]),
      brazoCerca: m.brazo - zarpa * 70,
      brazoLejos: -m.brazo,
      hundido: false,
    };
    const lanchaVuela = foco === 1 && rel > 2 ? rel - 2 : 0;
    const ola = rel > 0 ? interp(rel, [0, 30, 90], [0, 1, 0]) : 0;
    const inunda = foco === 2 ? interp(rel, [0, 40], [0, 1]) : 0;
    const luzMuelle = foco !== 4; // en la opción 4 todo apagado
    return (
      <g>
        <AguaDefs />
        <Cielo pal={pal} id="r5" horizonte={HORIZ} sol={[260, 500, 46]} nubes={5} t={t} />
        <Skyline pal={pal} suelo={HORIZ} semilla={51} alto={0.7} color="#6A6488" luces={0.1} x0={1100} />
        {/* colina con la sirena de evacuación */}
        <path d={`M1300,${MUELLE_Y} Q1500,420 1980,260 L1980,${MUELLE_Y} Z`} fill="#4E5A56" />
        <path d={`M1360,${MUELLE_Y} Q1560,470 1980,330 L1980,${MUELLE_Y} Z`} fill="#5E6A62" />
        <Sirena t={t} activa />
        {/* mar */}
        <rect x={-800} y={HORIZ} width={MUELLE_X + 820} height={1200 - HORIZ} fill="url(#r5-agua)" />
        <path d={`M150,${HORIZ + 4} L370,${HORIZ + 4} L460,1080 L60,1080 Z`} fill="#FFE2B0" opacity={0.12} />
        {Array.from({ length: 14 }).map((_, i) => (
          <rect key={i} x={((i * 157 + t * 0.8) % 1100) - 120} y={HORIZ + 20 + i * 34} width={60 + (i % 3) * 30} height={3} fill="#F4E8E0" opacity={0.25} />
        ))}
        <Carguero rel={foco === 5 || foco === null ? rel : rel > 0 ? Math.min(rel, 4) : rel} t={t} tu={tuEn(5)} />
        <CapaAgua y={WL_BARCO + 2} x0={60} x1={720} op={0.9} />
        <Espuma x={390} y={WL_BARCO + 2} ancho={300} t={t} fuerza={0.5 + ola} />
        {/* el kaiju: piernas y cola bajo el agua (capa de agua delante) */}
        <Kaiju x={kx} y={FONDO_K} escala={KESC} id="k5" luz={pal.luz} pose={pose} sinSombra />
        <CapaAgua y={WL_K} x0={kx - 1000} x1={Math.min(MUELLE_X, kx + 700)} />
        <Espuma x={kx + 10} y={WL_K} ancho={150} t={t} fuerza={1} />
        <Espuma x={kx - 250} y={WL_K} ancho={90} t={t + 13} fuerza={0.7} />
        {/* ola que genera al pasar */}
        {ola > 0 ? <path d={`M${kx - 900},${WL_K} Q${kx - 400},${WL_K - 90 * ola} ${kx},${WL_K} L${kx},${WL_K + 30} L${kx - 900},${WL_K + 30} Z`} fill="#E8F0FF" opacity={0.6 * ola} /> : null}
        {/* muelle de hormigón */}
        <rect x={MUELLE_X} y={MUELLE_Y} width={1000} height={330} fill="#8A8488" />
        <rect x={MUELLE_X} y={MUELLE_Y} width={1000} height={10} fill="#B8B0B4" />
        <rect x={MUELLE_X} y={MUELLE_Y + 10} width={14} height={320} fill="#6A6468" />
        {[1040, 1110].map((x) => (
          <rect key={x} x={x} y={MUELLE_Y - 18} width={18} height={18} rx={4} fill="#3A3C44" />
        ))}
        {/* contenedores apilados (referencia de escala) */}
        {[
          [1700, 0, "#2E6FB8"],
          [1700, 1, "#E2B11E"],
          [1860, 0, "#C8342A"],
        ].map(([x, n, c], i) => (
          <rect key={i} x={x as number} y={MUELLE_Y - 70 - (n as number) * 70} width={150} height={66} fill={c as string} stroke="#00000033" strokeWidth={3} />
        ))}
        {/* rampa a la colina (opción 3) */}
        <path d={`M1420,${MUELLE_Y} L1900,${rampaY(1900)} L1900,${rampaY(1900) + 24} L1420,${MUELLE_Y + 24} Z`} fill="#A49C98" />
        {Array.from({ length: 10 }).map((_, i) => (
          <line key={i} x1={1430 + i * 48} y1={rampaY(1430 + i * 48) - 26} x2={1430 + i * 48} y2={rampaY(1430 + i * 48)} stroke="#E8E2DC" strokeWidth={3} />
        ))}
        <path d={`M1420,${MUELLE_Y - 26} L1900,${rampaY(1900) - 26}`} stroke="#E8E2DC" strokeWidth={4} />
        {tuEn(3)}
        {foco === 3 ? <Escombros t={rel} t0={20} x={1560} y={rampaY(1560) - 20} suelo={MUELLE_Y} n={14} semilla={3} color="#A49C98" dispersion={120} tam={18} /> : null}
        {/* metro del puerto (opción 2): corte bajo el muelle */}
        <rect x={1240} y={MUELLE_Y} width={160} height={290} fill="#22252E" />
        <path d={`M1240,${MUELLE_Y} L1390,${MUELLE_Y + 220} L1390,${MUELLE_Y + 240} L1240,${MUELLE_Y + 20} Z`} fill="#4A4E5A" />
        <rect x={1240} y={MUELLE_Y + 240} width={160} height={60} fill="#4A4E5A" />
        {tuEn(2)}
        {inunda > 0 ? <rect x={1240} y={MUELLE_Y + 300 - inunda * 260} width={160} height={inunda * 260} fill="#3A6A9A" opacity={0.85} /> : null}
        {inunda > 0 ? <path d={`M1240,${MUELLE_Y - 4} q-40,-30 -80,0`} stroke="#E8F4FF" strokeWidth={8} fill="none" opacity={inunda} /> : null}
        <rect x={1236} y={MUELLE_Y - 76} width={170} height={24} rx={4} fill="#1E5AC8" />
        <text x={1321} y={MUELLE_Y - 58} textAnchor="middle" fontFamily="Arial Black, sans-serif" fontSize={18} fill="#fff">
          Ⓜ METRO
        </text>
        <rect x={1240} y={MUELLE_Y - 52} width={8} height={52} fill="#2A2E3A" />
        <rect x={1398} y={MUELLE_Y - 52} width={8} height={52} fill="#2A2E3A" />
        {/* farola del muelle: se APAGA en la opción 4 */}
        <Farola x={1110} suelo={MUELLE_Y} h={230} encendida={luzMuelle} luz="#FFE2A0" />
        {tuEn(4)}
        {foco === null ? tu : null}
        <Multitud t={t} n={6} x0={1420} x1={1900} suelo={MUELLE_Y} dir={1} semilla={7} escala={0.5} vel={4} prof={2} />
        {/* lancha (opción 1): flota sobre su línea de agua */}
        <Lancha e={e} tu={tuEn(1)} motor={motor} vuela={lanchaVuela} />
        {lanchaVuela > 0 ? <Polvo t={rel} t0={2} x={880} y={WL_LANCHA} ancho={300} n={12} semilla={8} color="#F4F8FF" dur={60} /> : null}
        {/* agua cercana delante de todo lo sumergido a la izquierda del muelle */}
        <rect x={-800} y={WL_LANCHA + 30} width={MUELLE_X + 800} height={300} fill="url(#r5-agua)" opacity={0.5} />
        <rect x={-800} y={-1600} width={3600} height={2800} fill={pal.niebla} />
        {foco === 4 && rel > 30 ? <rect x={-800} y={-1600} width={3600} height={2800} fill="#000" opacity={0.08} /> : null}
      </g>
    );
  },
  sonidos: (info) => (
    <>
      <Efecto archivo="sirena" en={0} vol={0.3} dur={info.fin} />
      <Efecto archivo="olas" en={0} vol={0.35} dur={info.fin} />
      <Efecto archivo="gaviotas" en={20} vol={0.2} dur={240} />
      <Efecto archivo="rugido" en={info.cue("opciones", "sirena") - 6} vol={0.55} dur={120} velocidad={0.9} />
      {info.clave.map((c, k) => (
        <Efecto key={k} archivo="chapoteo" en={c - 10} vol={0.6} />
      ))}
      <Efecto archivo="motor-lancha" en={Math.round(info.ventanas[0].desde + 4)} vol={0.5} dur={info.clave[0] - info.ventanas[0].desde} />
      <Efecto archivo="golpe-agua" en={info.clave[0] + 4} vol={0.7} />
      <Efecto archivo="agua" en={info.clave[1]} vol={0.5} dur={90} />
      <Efecto archivo="pisada" en={Math.round(info.clave[2] + 22 / 0.45)} vol={0.85} />
      <Efecto archivo="metal" en={info.clave[3] + 20} vol={0.5} />
      <Efecto archivo="oleaje" en={info.clave[3] + 6} vol={0.6} />
    </>
  ),
};

export const Ronda5: React.FC = () => <RondaBase cfg={cfgR5} />;
