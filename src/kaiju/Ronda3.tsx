/**
 * RONDA 3 — EL ATAQUE (media) · respuesta 3: bajo el puente.
 * Noche con neones. El kaiju está a la IZQUIERDA, en la plaza (ningún edificio
 * se cruza con él). Su lomo se enciende de la cola a la cabeza: va a atacar.
 * Al principio MIRA HACIA EL PUENTE (todos huyen de ahí). PISTA: cuando la voz
 * dice "escucha", salta la ALARMA de un coche junto al callejón y la cabeza gira
 * despacio hacia ese ruido (como con el helicóptero). El ataque cae donde suena
 * y la ola de calor corre a ras de calle; bajo el tablero del puente no llega.
 * TRAMPA lógica: el callejón (lejos de su mirada… pero ahí suena la alarma).
 *   1 tras el camión — escudo grande / es un cisterna inflamable
 *   2 callejón — estrecho y oscuro / ahí suena la alarma
 *   3 bajo el puente — está donde mira / el tablero tapa la calle (✓)
 *   4 contenedor — paredes de metal / el metal se calienta
 *   5 boca del metro — bajo tierra / la fachada de encima ya está agrietada
 */
import React from "react";
import { Gentio, Humano, ROPAS } from "./Gente";
import { Efecto } from "./Hud";
import { Kaiju, PoseK, bocaK } from "./Kaiju";
import { Cielo, Coche, Edificio, Escombros, Farola, Fuego, Humo, Neon, Polvo, Skyline } from "./Mundo";
import { CfgRonda, Estado, RondaBase } from "./Ronda";
import { PAL, interp, mezclar, sacudidas } from "./estilo";
import { useRonda } from "./tiempo";

const pal = PAL[3];
const SUELO = 800; // nivel de la calle (y del tablero del puente)
const KX = 250;
const KESC = 0.8;
const CANAL0 = 640;
const CANAL1 = 1060;
const REPISA = 930; // pasarela bajo el puente
const ALARMA: [number, number] = [1620, SUELO + 50];

const poseDe = (e: Estado, giroF: number): PoseK => {
  const giro = e.foco === null ? interp(e.f, [giroF + 10, giroF + 110], [0, 1]) : 1;
  const busca = Math.sin(e.t / 26) * 4 * (1 - giro);
  const carga = interp(e.rel, [-700, -160, 0], [0.15, 0.45, 1]);
  const ataque = interp(e.rel, [-4, 2, 40, 60], [0, 1, 1, 0]);
  return {
    t: e.t,
    inclin: 6 + giro * 2,
    cabeza: 58 - giro * 46 + busca - ataque * 4,
    giro: giro * 0.2,
    boca: Math.max(interp(e.rel, [-60, -10], [0.1, 0.9]), ataque),
    carga: e.rel > 60 ? interp(e.rel, [60, 120], [1, 0.2]) : carga,
    ataque,
    brazoCerca: -20,
    brazoLejos: -8,
    pieCerca: [110, 0],
    pieLejos: [-90, 0],
    hundido: true,
  };
};

/** Haz de calor de la boca al punto de la alarma y ola que corre a ras de calle. */
const Ataque: React.FC<{ e: Estado; boca: [number, number] }> = ({ e, boca }) => {
  const a = interp(e.rel, [-4, 2, 36, 56], [0, 1, 1, 0]);
  const ola = interp(e.rel, [0, 22], [0, 1]);
  const R = 120 + ola * 1000;
  const x0 = Math.max(CANAL0 - 10, ALARMA[0] - R);
  const x1 = Math.min(2000, ALARMA[0] + R);
  const fuerza = interp(e.rel, [0, 6, 50, 80], [0, 1, 1, 0]);
  if (a <= 0 && fuerza <= 0) return null;
  const temblor = Math.sin(e.t * 2.1) * 8;
  return (
    <g>
      <defs>
        <linearGradient id="r3-haz" x1={boca[0]} y1={boca[1]} x2={ALARMA[0]} y2={ALARMA[1]} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFF4C8" />
          <stop offset="0.5" stopColor="#FFB040" />
          <stop offset="1" stopColor="#FF5A10" />
        </linearGradient>
        <filter id="r3-bl" x="-20%" y="-50%" width="140%" height="200%">
          <feGaussianBlur stdDeviation={12} />
        </filter>
      </defs>
      {a > 0 ? (
        <g opacity={a}>
          <path d={`M${boca[0]},${boca[1] - 12} L${ALARMA[0] + 40},${ALARMA[1] - 120 + temblor} L${ALARMA[0] + 40},${ALARMA[1] + 10} L${boca[0]},${boca[1] + 22} Z`} fill="url(#r3-haz)" filter="url(#r3-bl)" opacity={0.85} />
          <path d={`M${boca[0]},${boca[1]} L${ALARMA[0]},${ALARMA[1] - 50} L${ALARMA[0]},${ALARMA[1] - 10} Z`} fill="#FFF4C8" opacity={0.8} filter="url(#r3-bl)" />
        </g>
      ) : null}
      {/* ola de calor: corre por la calle Y por encima del tablero del puente */}
      <g opacity={fuerza}>
        <rect x={x0} y={SUELO - 150} width={Math.max(0, x1 - x0)} height={160} fill="#FF7418" opacity={0.55} filter="url(#r3-bl)" />
        <rect x={x0} y={SUELO - 60} width={Math.max(0, x1 - x0)} height={66} fill="#FFD27A" opacity={0.6} filter="url(#r3-bl)" />
      </g>
    </g>
  );
};

const Cisterna: React.FC<{ rel: number; tu: React.ReactNode | null }> = ({ rel, tu }) => {
  const x = 1090;
  const y = SUELO + 66;
  const exp = rel >= 8;
  return (
    <g>
      <ellipse cx={x + 140} cy={y + 2} rx={170} ry={9} fill="#000" opacity={0.45} />
      {tu}
      {!exp ? (
        <g>
          <rect x={x + 210} y={y - 150} width={74} height={110} rx={8} fill="#C8342A" />
          <rect x={x + 228} y={y - 140} width={46} height={40} fill="#1C2A36" />
          <rect x={x} y={y - 140} width={214} height={100} rx={50} fill="#D8D4CC" />
          <rect x={x} y={y - 104} width={214} height={18} fill="#E8B02A" />
          <path d={`M${x + 90},${y - 132} l14,-12 l14,12 Z`} fill="#E8B02A" />
          <text x={x + 107} y={y - 90} textAnchor="middle" fontFamily="Arial Black, sans-serif" fontSize={15} fill="#2A2A2A">
            INFLAMABLE
          </text>
          {[x + 40, x + 160, x + 250].map((wx) => (
            <circle key={wx} cx={wx} cy={y - 20} r={20} fill="#121216" />
          ))}
        </g>
      ) : (
        <g>
          <path d={`M${x + 10},${y} l30,-70 l60,20 l40,-50 l90,30 l40,70 Z`} fill="#2A2224" />
          <Fuego x={x + 150} y={y} t={rel} escala={1.6} semilla={3} />
        </g>
      )}
      {rel >= 8 && rel < 40 ? <circle cx={x + 150} cy={y - 90} r={interp(rel, [8, 28], [40, 320])} fill="#FFD25A" opacity={interp(rel, [8, 40], [0.9, 0])} /> : null}
      <Escombros t={rel} t0={8} x={x + 150} y={y - 90} suelo={y + 6} n={22} semilla={77} color="#3A3036" dispersion={200} tam={22} />
    </g>
  );
};

export const Ronda3: React.FC = () => {
  const r = useRonda(3);
  const giroF = r.cue("opciones", "cinco"); // la alarma salta sin que nadie la mencione
  const cfg: CfgRonda = {
    ronda: 3,
    dificultad: "MEDIA",
    opciones: [
      { n: 1, etiqueta: "Tras el camión", lugar: "Tras el camión", motivo: "Era inflamable: explota", palabra: "camión", pin: [1200, 560, 1200, 700], foco: [1220, 760, 1.8], tu: [1150, SUELO + 66], pose: "cubrirse", mira: 1, disuelve: 6 },
      { n: 2, etiqueta: "El callejón", lugar: "El callejón", motivo: "Justo donde sonaba la alarma", palabra: "callejón", pin: [1620, 480, 1620, 600], foco: [1620, 700, 1.9], tu: [1610, SUELO - 4], pose: "agachado", disuelve: 2 },
      { n: 3, etiqueta: "Bajo el puente", lugar: "Bajo el puente", motivo: "", palabra: "tres", pin: [720, 1000, 790, REPISA - 30], foco: [850, 820, 1.7], tu: [850, REPISA], pose: "cubrirse", celebra: 60 },
      { n: 4, etiqueta: "El contenedor", lugar: "El contenedor", motivo: "El metal se calienta: un horno", palabra: "contenedor", pin: [1860, 560, 1800, 690], foco: [1760, 760, 1.9], tu: [1700, SUELO + 66], pose: "cubrirse", mira: 1, disuelve: 10 },
      { n: 5, etiqueta: "Boca del metro", lugar: "La boca del metro", motivo: "La fachada de encima se derrumba", palabra: "metro", pin: [1430, 560, 1430, 690], foco: [1430, 820, 1.6], tu: [1440, SUELO + 150], pose: "cubrirse", disuelve: 10 },
      { n: 6, etiqueta: "Sobre el puente", lugar: "Sobre el puente", motivo: "La ola de calor pasa por encima", palabra: "encima", pin: [600, 620, 770, SUELO - 70], foco: [820, 700, 1.8], tu: [800, SUELO], pose: "cubrirse", mira: -1, disuelve: 14 },
    ],
    orden: [1, 2, 4, 5, 6, 3],
    valida: 3,
    palabraValida: "tres",
    razon: "Siguió la alarma: bajo el tablero del puente no llega el calor.",
    aciertosPrevios: 2,
    lead: 40,
    vel: 0.5,
    escalaTu: 0.44,
    inicioTu: (e) => ({ x: 980, y: SUELO, mira: -1, s: e.t, accion: "mirar" }),
    camara: () => ({ cx: 960, cy: 560, z: 1.0 }),
    sacudida: (e) => sacudidas(e.rel, [0, 8], 18, 26),
    fondo: "#05060F",
    escena: (e, tu) => {
      const { t, rel, foco } = e;
      const pose = poseDe(e, giroF);
      const b = bocaK(pose);
      const boca: [number, number] = [KX + b[0] * KESC, SUELO + b[1] * KESC];
      const quema = rel >= 6;
      const tuEn = (n: number) => (foco === n ? tu : null);
      const calor = interp(rel, [6, 30], [0, 1]);
      const suena = foco !== null || e.f >= giroF;
      const fachada = interp(rel, [10, 26], [0, 1]);
      return (
        <g>
          <Cielo pal={pal} id="r3" horizonte={SUELO} luna={[1560, 230]} estrellas t={t} />
          <Skyline pal={pal} suelo={SUELO - 40} semilla={31} alto={1.2} luces={0.3} />
          {/* edificios (solo a la derecha del canal) */}
          <Edificio pal={pal} x={1100} suelo={SUELO - 40} w={250} h={470} semilla={9} luces={0.5} lado={0} />
          {/* edificio con la fachada AGRIETADA sobre el metro */}
          <g>
            <Edificio pal={pal} x={1350} suelo={SUELO - 40} w={210} h={420} semilla={10} luces={0.55} color="#1C1A30" lado={0} />
            <g stroke="#0A0A12" strokeWidth={4} fill="none" opacity={0.9}>
              <path d={`M1380,${SUELO - 200} l30,-30 l-10,-40 l40,-30 l-6,-40`} />
              <path d={`M1500,${SUELO - 130} l-30,-40 l20,-50 l-24,-30`} />
            </g>
            {fachada > 0 ? <Escombros t={rel} t0={10} x={1450} y={SUELO - 220} suelo={SUELO + 120} n={26} semilla={12} color="#2A2840" dispersion={110} tam={30} /> : null}
          </g>
          {/* callejón */}
          <rect x={1560} y={SUELO - 460} width={120} height={420} fill="#07070C" />
          <rect x={1560} y={SUELO - 60} width={120} height={20} fill="#14141C" />
          {quema ? <rect x={1560} y={SUELO - 300} width={120} height={260} fill="#FF7418" opacity={0.6} /> : null}
          {tuEn(2)}
          {quema ? <Fuego x={1620} y={SUELO - 40} t={t} escala={1.1} semilla={12} /> : null}
          <Edificio pal={pal} x={1680} suelo={SUELO - 40} w={300} h={520} semilla={11} luces={0.4} color="#221E36" lado={0} />
          <Neon x={1220} y={SUELO - 400} texto="HOTEL" color="#FF4FA0" t={t} tam={38} />
          <Neon x={1455} y={SUELO - 330} texto="RAMEN" color="#5FE0FF" t={t} parpadea tam={32} />
          <Neon x={1820} y={SUELO - 420} texto="KARAOKE" color="#B070FF" t={t + 11} tam={30} />
          <Neon x={1340} y={SUELO - 250} texto="24H" color="#FFD25A" t={t + 30} tam={28} vertical />
          {/* acera y calle */}
          <rect x={CANAL1} y={SUELO - 40} width={1000} height={44} fill={pal.acera} />
          <rect x={CANAL1} y={SUELO} width={1000} height={80} fill={pal.suelo} />
          {[1120, 1540, 1900].map((x) => (
            <Farola key={x} x={x} suelo={SUELO - 36} h={230} encendida={!quema && Math.sin(t / 4 + x) > -0.9} luz="#CFE6FF" />
          ))}
          {/* el kaiju, en la plaza de la izquierda */}
          <rect x={-800} y={SUELO} width={CANAL0 + 800} height={300} fill={mezclar(pal.suelo, "#000000", 0.2)} />
          <Kaiju x={KX} y={SUELO} escala={KESC} id="k3" luz={pal.luz} pose={pose} sombra="rgba(0,0,0,0.6)" />
          {/* canal y puente (el tablero es la calle) */}
          <rect x={CANAL0} y={SUELO + 40} width={CANAL1 - CANAL0} height={300} fill="#0E2238" />
          {Array.from({ length: 6 }).map((_, i) => (
            <rect key={i} x={CANAL0 + 20 + ((i * 83 + t * 0.6) % 360)} y={REPISA + 40 + (i % 3) * 30} width={50} height={3} fill="#5FE0FF" opacity={0.25} />
          ))}
          <rect x={CANAL0 + 30} y={REPISA} width={CANAL1 - CANAL0 - 60} height={14} fill="#4A4E5A" />
          {tuEn(3)}
          <rect x={CANAL0 - 20} y={SUELO + 40} width={30} height={300} fill="#3A3C4C" />
          <rect x={CANAL1 - 10} y={SUELO + 40} width={30} height={300} fill="#3A3C4C" />
          <rect x={CANAL0 - 20} y={SUELO} width={CANAL1 - CANAL0 + 40} height={42} fill="#5A5E6E" />
          <rect x={CANAL0 - 20} y={SUELO} width={CANAL1 - CANAL0 + 40} height={6} fill="#8A8EA0" />
          <path d={`M${CANAL0 - 20},${SUELO - 40} L${CANAL1 + 20},${SUELO - 40}`} stroke="#8A8EA0" strokeWidth={5} />
          {Array.from({ length: 12 }).map((_, i) => (
            <line key={i} x1={CANAL0 + i * 36} y1={SUELO - 40} x2={CANAL0 + i * 36} y2={SUELO} stroke="#8A8EA0" strokeWidth={3} />
          ))}
          {tuEn(6)}
          {/* boca del metro: escalera bajo la acera */}
          <rect x={1360} y={SUELO + 4} width={150} height={276} fill="#1A1614" />
          <path d={`M1370,${SUELO} L1500,${SUELO + 170} L1500,${SUELO + 190} L1370,${SUELO + 20} Z`} fill="#4A4E5A" />
          {Array.from({ length: 8 }).map((_, i) => (
            <line key={i} x1={1370 + i * 16} y1={SUELO + 4 + i * 21} x2={1386 + i * 16} y2={SUELO + 4 + i * 21} stroke="#7A7E8A" strokeWidth={3} />
          ))}
          {tuEn(5)}
          {fachada > 0 ? <path d={`M1360,${SUELO + 6} l20,${-60 * fachada} l40,${-30 * fachada} l40,${-50 * fachada} l30,${40 * fachada} l20,${70 * fachada} Z`} fill="#2A2840" /> : null}
          <rect x={1360} y={SUELO - 92} width={10} height={92} fill="#2A2E3A" />
          <rect x={1500} y={SUELO - 92} width={10} height={92} fill="#2A2E3A" />
          <rect x={1350} y={SUELO - 108} width={170} height={24} rx={4} fill="#1E5AC8" />
          <text x={1435} y={SUELO - 90} textAnchor="middle" fontFamily="Arial Black, sans-serif" fontSize={17} fill="#fff">
            Ⓜ METRO
          </text>
          {/* coche con la ALARMA (lo que el monstruo sigue) */}
          <Coche x={ALARMA[0]} suelo={ALARMA[1]} color="#E8E4DC" alarma={suena ? 0 : -1} t={t} mira={-1} />
          {suena && Math.floor(t / 6) % 2 === 0 && rel < 6 ? <circle cx={ALARMA[0]} cy={ALARMA[1] - 40} r={110} fill="#FF4030" opacity={0.14} /> : null}
          {suena && rel < 6
            ? [0, 1, 2].map((i) => {
                const k = ((t / 20 + i / 3) % 1 + 1) % 1;
                return <circle key={i} cx={ALARMA[0]} cy={ALARMA[1] - 50} r={40 + k * 120} fill="none" stroke="#FFD27A" strokeWidth={3} opacity={(1 - k) * 0.5} />;
              })
            : null}
          <Cisterna rel={rel} tu={tuEn(1)} />
          {/* contenedor de metal (se calienta al rojo) */}
          <g>
            <ellipse cx={1800} cy={SUELO + 68} rx={110} ry={7} fill="#000" opacity={0.4} />
            {tuEn(4)}
            <rect x={1710} y={SUELO - 80} width={190} height={146} fill={mezclar("#3A6A8A", "#FF4010", calor * 0.85)} />
            {Array.from({ length: 8 }).map((_, i) => (
              <line key={i} x1={1722 + i * 22} y1={SUELO - 74} x2={1722 + i * 22} y2={SUELO + 60} stroke="#000" opacity={0.25} strokeWidth={4} />
            ))}
            {calor > 0.2 ? <rect x={1710} y={SUELO - 100} width={190} height={20} fill="#FFB040" opacity={calor * 0.4} /> : null}
          </g>
          {/* gente: la mayoría huye hacia el callejón (la trampa) */}
          {foco === null ? (
            <g>
              <Gentio t={t} n={6} x0={1060} x1={1560} suelo={SUELO + 40} dir={1} semilla={13} escala={0.42} vel={5} prof={20} />
              <Humano x={880} y={SUELO} escala={0.44} mira={-1} ropa={ROPAS[4]} accion="señalar" s={t} gesto="miedo" />
            </g>
          ) : null}
          {foco === null ? tu : null}
          {/* ataque */}
          <Ataque e={e} boca={boca} />
          {quema ? <Fuego x={1250} y={SUELO + 4} t={t} escala={0.7} semilla={21} /> : null}
          {quema ? <Fuego x={880} y={SUELO + 2} t={t + 9} escala={0.6} semilla={22} /> : null}
          {quema ? <Humo x={1300} y={SUELO - 60} t={rel} t0={8} n={8} semilla={4} color="#3A3036" /> : null}
          <Polvo t={rel} t0={2} x={1500} y={SUELO + 20} ancho={700} n={14} semilla={5} color="#5A4040" dur={110} />
          {/* resplandor del lomo sobre la escena */}
          <rect x={-800} y={-1600} width={3600} height={2800} fill="#FF7418" opacity={0.06 * pose.carga! + 0.22 * (pose.ataque ?? 0)} />
        </g>
      );
    },
    sonidos: (info) => (
      <>
        <Efecto archivo="noche" en={0} vol={0.25} dur={info.fin} />
        <Efecto archivo="alarma-coche" en={giroF} vol={0.34} dur={info.cuenta + 150 - giroF} />
        <Efecto archivo="rugido" en={giroF + 40} vol={0.5} dur={120} velocidad={0.92} />
        <Efecto archivo="carga" en={info.cuenta - 30} vol={0.4} dur={180} />
        {info.clave.map((c, k) => (
          <React.Fragment key={k}>
            <Efecto archivo="alarma-coche" en={info.ventanas[k].desde} vol={0.22} dur={c - info.ventanas[k].desde} />
            <Efecto archivo="carga" en={info.ventanas[k].desde} vol={0.35} dur={c - info.ventanas[k].desde} />
            <Efecto archivo="ola-calor" en={c - 2} vol={0.85} />
          </React.Fragment>
        ))}
        <Efecto archivo="explosion" en={info.enRel(0, 8)} vol={0.8} />
        <Efecto archivo="fuego" en={info.enRel(1, 4)} vol={0.5} />
        <Efecto archivo="vapor" en={info.enRel(2, 10)} vol={0.4} />
        <Efecto archivo="derrumbe" en={info.enRel(3, 10)} vol={0.6} />
        <Efecto archivo="fuego" en={info.enRel(4, 14)} vol={0.45} />
        <Efecto archivo="alivio" en={info.enRel(5, 60)} vol={0.35} />
      </>
    ),
  };
  return <RondaBase cfg={cfg} />;
};
