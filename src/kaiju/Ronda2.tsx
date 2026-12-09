/**
 * RONDA 2 — LA TERMINAL (fácil) · respuesta 3: escalera interior.
 * Interior en corte con luces rojas de emergencia. Afuera, el kaiju.
 * PISTAS justas: las luces del ascensor parpadean, el cristal del puente se
 * agrieta y —semilla del giro— el monstruo vuelve la cabeza hacia el RUIDO del
 * helicóptero de la azotea.
 */
import React from "react";
import { Efecto } from "./Hud";
import { Kaiju } from "./Kaiju";
import { Cielo, Escombros, Helicoptero, Multitud, Polvo, Skyline } from "./Mundo";
import { CfgRonda, Estado, RondaBase } from "./Ronda";
import { PAL, interp, mezclar, sacudidas } from "./estilo";
import { useRonda } from "./tiempo";

const pal = PAL[2];
const F0 = 990;
const F1 = 720;
const F2 = 450;
const TECHO = 180;
const BX0 = 80;
const BX1 = 1160;
const LOSA = 26;

const Losa: React.FC<{ y: number; x0?: number; x1?: number }> = ({ y, x0 = BX0, x1 = BX1 }) => (
  <g>
    <rect x={x0} y={y} width={x1 - x0} height={LOSA} fill="#5A4C50" />
    <rect x={x0} y={y} width={x1 - x0} height={5} fill="#8A7478" />
  </g>
);

const Baliza: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => {
  const a = (t * 9) % 360;
  return (
    <g>
      <path d={`M${x},${y} L${x + Math.cos((a * Math.PI) / 180) * 420},${y + 160} L${x + Math.cos(((a + 40) * Math.PI) / 180) * 420},${y + 220} Z`} fill="#FF2A20" opacity={0.1} />
      <rect x={x - 10} y={y - 4} width={20} height={14} rx={4} fill="#FF3B30" />
      <circle cx={x} cy={y + 4} r={30} fill="#FF3B30" opacity={0.3 + 0.2 * Math.sin(t / 3)} />
    </g>
  );
};

const Escalera: React.FC = () => {
  // tramos de concreto en zigzag entre plantas (x 320…650)
  const tramo = (ya: number, yb: number, izq: boolean) => {
    const xa = izq ? 340 : 630;
    const xb = izq ? 630 : 340;
    const ymid = (ya + yb) / 2;
    return (
      <g>
        <path d={`M${xa},${ya} L${(xa + xb) / 2},${ymid} L${(xa + xb) / 2},${ymid + 22} L${xa},${ya + 22} Z`} fill="#8E8488" />
        {Array.from({ length: 9 }).map((_, i) => {
          const u = i / 9;
          const x = xa + ((xb - xa) / 2) * u;
          const y = ya + (ymid - ya) * u;
          return <path key={i} d={`M${x},${y} l${((xb - xa) / 2) / 9},0 l0,${(ymid - ya) / 9}`} stroke="#6E6468" strokeWidth={2} fill="none" />;
        })}
        <path d={`M${(xa + xb) / 2},${ymid} L${xb},${yb} L${xb},${yb + 22} L${(xa + xb) / 2},${ymid + 22} Z`} fill="#A0969A" />
        <path d={`M${xa},${ya - 40} L${xb},${yb - 40}`} stroke="#C8C0C2" strokeWidth={4} />
        <rect x={(xa + xb) / 2 - 60} y={ymid - 2} width={120} height={24} fill="#7E7478" />
      </g>
    );
  };
  return (
    <g>
      <rect x={320} y={TECHO + LOSA} width={330} height={F0 - TECHO - LOSA} fill="#3A2E32" />
      {tramo(F2, F1, true)}
      {tramo(F1, F0, false)}
      <text x={485} y={F0 - 160} textAnchor="middle" fontFamily="Arial Black, sans-serif" fontSize={22} fill="#9FF5C4" opacity={0.8}>
        ESCALERA
      </text>
      {/* salida a la calle (planta baja) */}
      <rect x={350} y={F0 - 150} width={86} height={150} fill="#141016" />
      <rect x={340} y={F0 - 190} width={106} height={30} rx={4} fill="#1FA060" />
      <text x={393} y={F0 - 168} textAnchor="middle" fontFamily="Arial Black, sans-serif" fontSize={20} fill="#fff">
        SALIDA
      </text>
    </g>
  );
};

const Ascensor: React.FC<{ e: Estado; tu: React.ReactNode | null; parpadeo: boolean }> = ({ e, tu, parpadeo }) => {
  const caida = e.rel < 0 ? 0 : Math.min(110, e.rel * 9);
  const y = F1 - 220 + caida;
  const luz = e.rel >= 0 ? false : parpadeo;
  return (
    <g>
      <rect x={110} y={TECHO + LOSA} width={190} height={F0 - TECHO - LOSA} fill="#221A1E" />
      {[150, 260].map((x) => (
        <line key={x} x1={x} y1={TECHO + LOSA} x2={x} y2={F0} stroke="#4A3E42" strokeWidth={4} />
      ))}
      <line x1={205} y1={TECHO + LOSA} x2={205} y2={y} stroke="#8A8084" strokeWidth={3} />
      <g>
        <rect x={130} y={y} width={150} height={220} fill={luz ? "#5A4A44" : "#1A1416"} stroke="#8A8084" strokeWidth={4} />
        <rect x={140} y={y + 10} width={130} height={10} fill={luz ? "#FFE8B0" : "#2A2224"} />
        {luz ? <path d={`M140,${y + 20} L270,${y + 20} L280,${y + 220} L130,${y + 220} Z`} fill="#FFE8B0" opacity={0.18} /> : null}
        {tu}
      </g>
      {/* indicador de piso y luz que PARPADEA (pista) */}
      <rect x={180} y={F1 - 262} width={50} height={22} rx={4} fill="#120E10" />
      <text x={205} y={F1 - 245} textAnchor="middle" fontFamily="Arial Black, sans-serif" fontSize={16} fill={luz ? "#FFB52E" : "#3A2E22"}>
        P1
      </text>
      <text x={205} y={F1 - 280} textAnchor="middle" fontFamily="Arial Black, sans-serif" fontSize={20} fill="#C8B8BC" opacity={0.7}>
        ASCENSOR
      </text>
    </g>
  );
};

const Puente: React.FC<{ e: Estado; tu: React.ReactNode | null; grieta: number }> = ({ e, tu, grieta }) => {
  const roto = e.rel >= 2;
  const x0 = BX1;
  const x1 = 1720;
  return (
    <g>
      {/* piso del puente */}
      <rect x={x0} y={F1} width={x1 - x0} height={20} fill="#6A5A5E" />
      {tu}
      {/* paneles de cristal con grietas que crecen (pista) */}
      {!roto ? (
        <g>
          <rect x={x0} y={F1 - 170} width={x1 - x0} height={170} fill="#9FD8F0" opacity={0.16} />
          <rect x={x0} y={F1 - 176} width={x1 - x0} height={8} fill="#6A5A5E" />
          {Array.from({ length: 8 }).map((_, i) => (
            <line key={i} x1={x0 + i * 70} y1={F1 - 170} x2={x0 + i * 70} y2={F1} stroke="#6A5A5E" strokeWidth={4} />
          ))}
          {[1290, 1450, 1580].map((cx, i) => {
            const g = Math.max(0, Math.min(1, grieta * 1.4 - i * 0.2));
            if (g <= 0) return null;
            return (
              <g key={cx} stroke="#FFFFFF" strokeWidth={2.4} fill="none" opacity={0.9}>
                {Array.from({ length: 7 }).map((_, k) => {
                  const a = (k / 7) * Math.PI * 2 + i;
                  const L = 70 * g;
                  return <path key={k} d={`M${cx},${F1 - 90} l${Math.cos(a) * L * 0.5},${Math.sin(a) * L * 0.5} l${Math.cos(a + 0.4) * L * 0.5},${Math.sin(a + 0.4) * L * 0.5}`} />;
                })}
              </g>
            );
          })}
        </g>
      ) : null}
      <Escombros t={e.rel} t0={2} x={1440} y={F1 - 120} suelo={F0 + 40} n={40} semilla={23} vidrio dispersion={260} tam={14} />
      {/* torre vecina */}
      <rect x={x1} y={TECHO - 60} width={260} height={F0 - TECHO + 60} fill={pal.edificio} />
      {Array.from({ length: 16 }).map((_, i) => (
        <rect key={i} x={x1 + 24 + (i % 4) * 58} y={TECHO - 20 + Math.floor(i / 4) * 190} width={36} height={60} fill={pal.ventana} opacity={0.35} />
      ))}
    </g>
  );
};

export const Ronda2: React.FC = () => {
  const r = useRonda(2);
  const giroCabeza = r.cue("opciones", "helicóptero"); // el monstruo vuelve la cabeza hacia el ruido
  const cfg: CfgRonda = {
    ronda: 2,
    dificultad: "FÁCIL",
    opciones: [
      { n: 1, etiqueta: "Ascensor", lugar: "El ascensor", motivo: "Se queda sin luz entre pisos", palabra: "ascensor", pin: [205, 380, 205, 470], foco: [210, 650, 1.9], tu: [205, F1 - 4] },
      { n: 2, etiqueta: "Puente de cristal", lugar: "El puente de cristal", motivo: "El cristal estalla", palabra: "puente", pin: [1440, 470, 1440, 560], foco: [1420, 640, 1.8], tu: [1400, F1 + 2] },
      { n: 3, etiqueta: "Escalera interior", lugar: "Escalera interior", motivo: "Concreto firme hasta la salida", palabra: "tres", pin: [560, 380, 520, 500], foco: [480, 700, 1.6], tu: [600, F1 - 2] },
      { n: 4, etiqueta: "Bajo una mesa", lugar: "Debajo de una mesa", motivo: "No aguanta el techo que cae", palabra: "mesa", pin: [900, 560, 870, 650], foco: [880, 640, 2.0], tu: [875, F1 - 2], agachado: 1, disuelve: 5 },
      { n: 5, etiqueta: "Azotea con helicóptero", lugar: "La azotea", motivo: "El ruido lo atrae: manotazo", palabra: "helicóptero", pin: [1080, 110, 930, 130], foco: [880, 200, 1.7], tu: [700, TECHO - 2] },
    ],
    orden: [1, 2, 4, 5, 3],
    valida: 3,
    palabraValida: "tres",
    razon: "La escalera de concreto sigue firme hasta la salida.",
    aciertosPrevios: 1,
    lead: 36,
    vel: 0.45,
    escalaTu: 0.36,
    inicioTu: (e) => ({ x: 980 - Math.min(1, e.t / 70) * 60, y: F1 - 2, mira: -1, s: e.t * 2.4, correr: false, vista: e.t < 70 ? "perfil" : "frente" }),
    camara: (e) => ({ cx: 960 + Math.sin(e.t / 90) * 16, cy: 500, z: 0.9 + Math.min(0.03, e.t / 8000) }),
    sacudida: (e) => sacudidas(e.rel, [0], 22, 24),
    fondo: "#120A0C",
    escena: (e, tu) => {
      const { t, rel, foco } = e;
      const tuEn = (n: number) => (foco === n ? tu : null);
      // la cabeza gira hacia el helicóptero cuando la voz lo nombra (y en cada repetición)
      const mira = foco === null ? interp(e.f, [giroCabeza - 10, giroCabeza + 20], [0, 1]) : 1;
      const zarpazo = rel >= -10 ? interp(rel, [-10, 0, 14], [0, 1, 0.4]) : 0;
      const parpadeo = Math.sin(t * 1.7) + Math.sin(t * 0.73) > 0.2;
      const grieta = foco === null ? interp(e.f, [r.cue("opciones", "puente") - 20, r.rev], [0.15, 1]) : 1;
      const heliVuela = rel > 2 ? rel - 2 : 0;
      const techoCae = rel >= 6;
      return (
        <g>
          {/* exterior: cielo rojo, ciudad, el kaiju */}
          <Cielo pal={pal} id="r2" horizonte={F0} nubes={4} t={t} />
          <Skyline pal={pal} suelo={F0 - 40} semilla={21} alto={1.6} color="#3A1E24" luces={0.15} />
          <Kaiju
            x={1520}
            y={F0 + 40}
            escala={1.18}
            mira={-1}
            id="k2"
            luz={pal.luz}
            pose={{
              t,
              inclin: -8 - mira * 10,
              cabeza: -6 - mira * 26,
              giro: mira * 0.3,
              boca: interp(rel, [-30, -14, -2], [0, 0.9, 0.3]),
              brazoCerca: -zarpazo * 95 - mira * 10,
              brazoLejos: -10,
              pieCerca: [40, 0],
              pieLejos: [-110, 0],
              hundido: true,
            }}
          />
          {/* fachada trasera de vidrio (todo el interior queda en rojo) */}
          <rect x={BX0} y={TECHO} width={BX1 - BX0} height={F0 - TECHO} fill="#3A1418" opacity={0.62} />
          {Array.from({ length: 12 }).map((_, i) => (
            <rect key={i} x={BX0 + i * 92} y={TECHO} width={8} height={F0 - TECHO} fill="#2A1A1E" />
          ))}
          {/* helicóptero en la azotea (ruido: el monstruo lo busca) */}
          <rect x={620} y={TECHO - 12} width={420} height={12} fill="#4A4044" />
          <circle cx={830} cy={TECHO - 6} r={0} />
          <Helicoptero
            x={830 - heliVuela * 14}
            y={TECHO - 20 - heliVuela * 4 + heliVuela * heliVuela * 0.25}
            t={t * 3}
            escala={1.3}
            mira={-1}
            inclina={-heliVuela * 9}
          />
          {heliVuela > 0 ? <Polvo t={rel} t0={2} x={830} y={TECHO - 30} ancho={200} n={8} semilla={5} color="#3A3036" dur={90} /> : null}
          {tuEn(5)}
          {/* estructura del edificio en corte */}
          <Ascensor e={e} tu={tuEn(1)} parpadeo={parpadeo} />
          <Escalera />
          <Losa y={TECHO} />
          <Losa y={F2} x0={110} x1={320} />
          <Losa y={F2} x0={650} />
          <Losa y={F1} x0={300} x1={330} />
          <Losa y={F1} x0={650} />
          <Losa y={F0} />
          {/* pared/columnas del corte */}
          {[BX0, 300, 650, BX1 - 16].map((x) => (
            <rect key={x} x={x} y={TECHO} width={18} height={F0 - TECHO} fill="#4A3C40" />
          ))}
          {/* planta 2: bancas de espera */}
          {[760, 940].map((x) => (
            <g key={x}>
              <rect x={x} y={F2 - 40} width={140} height={14} fill="#2E4A6A" />
              <rect x={x + 10} y={F2 - 26} width={8} height={26} fill="#2A2224" />
              <rect x={x + 122} y={F2 - 26} width={8} height={26} fill="#2A2224" />
            </g>
          ))}
          {/* tablero de salidas que parpadea */}
          <rect x={720} y={F2 + 60} width={280} height={70} fill="#120E10" stroke="#5A4C50" strokeWidth={4} />
          <text x={860} y={F2 + 92} textAnchor="middle" fontFamily="Arial Black, sans-serif" fontSize={24} fill="#FFB52E" opacity={parpadeo ? 1 : 0.3}>
            SALIDAS · CANCELADO
          </text>
          <text x={860} y={F2 + 118} textAnchor="middle" fontFamily="Arial Black, sans-serif" fontSize={16} fill="#FF6A50">
            EVACUAR POR ESCALERA
          </text>
          {/* planta 1: mesas (opción 4) y techo que cae */}
          {[820, 1000].map((x, i) => (
            <g key={x}>
              <ellipse cx={x + 50} cy={F1 + 2} rx={66} ry={6} fill="#000" opacity={0.35} />
              <rect x={x} y={F1 - 64} width={110} height={10} fill="#8A6A4A" />
              <rect x={x + 8} y={F1 - 54} width={8} height={54} fill="#5A4430" />
              <rect x={x + 94} y={F1 - 54} width={8} height={54} fill="#5A4430" />
              {techoCae && i === 0 ? <rect x={x - 20} y={F1 - 40} width={150} height={40} fill="#5A4C50" transform={`rotate(-6 ${x + 50} ${F1})`} /> : null}
            </g>
          ))}
          {tuEn(4)}
          {techoCae ? null : <rect x={790} y={F2 + LOSA} width={180} height={18} fill="#6A5A5E" />}
          <Escombros t={rel} t0={6} x={880} y={F2 + 40} suelo={F1 - 4} n={18} semilla={44} color="#6A5A5E" dispersion={110} tam={26} />
          <Polvo t={rel} t0={8} x={880} y={F1 - 20} ancho={300} n={10} semilla={9} color="#7A6266" dur={80} />
          {tuEn(3)}
          {foco === null ? tu : null}
          <Puente e={e} tu={tuEn(2)} grieta={grieta} />
          {/* gente que baja hacia la salida */}
          <Multitud t={t} n={5} x0={660} x1={1150} suelo={F1 - 2} dir={-1} semilla={4} escala={0.62} vel={4} prof={4} />
          <Multitud t={t} n={6} x0={460} x1={1150} suelo={F0 - 2} dir={-1} semilla={8} escala={0.62} vel={5} prof={4} />
          {/* balizas rojas de emergencia */}
          {[200, 860, 1060].map((x, i) => (
            <Baliza key={x} x={x} y={i === 0 ? TECHO + 40 : F2 + LOSA + 6} t={t + i * 20} />
          ))}
          <Baliza x={860} y={F1 + LOSA + 6} t={t + 50} />
          <rect x={-200} y={-200} width={2400} height={1500} fill={mezclar("#FF2A20", "#000000", 0.5)} opacity={0.12} />
        </g>
      );
    },
    sonidos: (info) => (
      <>
        <Efecto archivo="alarma-interior" en={0} vol={0.22} dur={info.fin} />
        <Efecto archivo="temblor" en={10} vol={0.5} />
        <Efecto archivo="helicoptero" en={0} vol={0.3} dur={info.rev} />
        <Efecto archivo="rugido" en={giroCabeza - 6} vol={0.55} dur={120} velocidad={1.1} />
        <Efecto archivo="vidrio-tension" en={info.cue("opciones", "puente")} vol={0.35} />
        {info.clave.map((c, k) => (
          <React.Fragment key={k}>
            <Efecto archivo="impacto" en={c} vol={0.85} velocidad={0.85} />
            <Efecto archivo="temblor" en={c + 2} vol={0.4} />
          </React.Fragment>
        ))}
        <Efecto archivo="apagon" en={info.clave[0] + 1} vol={0.5} />
        <Efecto archivo="cristal" en={info.clave[1] + 2} vol={0.6} />
        <Efecto archivo="derrumbe" en={info.clave[2] + 5} vol={0.6} />
        <Efecto archivo="helicoptero" en={info.ventanas[3].desde} vol={0.3} dur={info.clave[3] - info.ventanas[3].desde + 6} />
        <Efecto archivo="metal" en={info.clave[3] + 1} vol={0.55} />
        <Efecto archivo="pasos" en={info.clave[4] + 20} vol={0.4} />
      </>
    ),
  };
  return <RondaBase cfg={cfg} />;
};
