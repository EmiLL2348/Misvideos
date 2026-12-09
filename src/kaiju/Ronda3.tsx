/**
 * RONDA 3 — EL ATAQUE (media) · respuesta 3: boca del metro.
 * Noche con neones. GIRO: el monstruo ya no persigue lo que se mueve; gira la
 * cabeza hacia la ALARMA de un coche. Su lomo se enciende de la cola a la cabeza
 * (carga de 2–3 s) y lanza una ola de calor a lo largo de la calle.
 * PISTA: la cabeza apunta a la calle; todo lo que está al nivel de la calle en
 * esa línea arde. TRAMPA: el camión cisterna (parece un escudo grande).
 * Corte del subsuelo: la escalera del metro baja bajo la calzada.
 */
import React from "react";
import { Efecto } from "./Hud";
import { Kaiju, PoseK, bocaK } from "./Kaiju";
import { Cielo, Coche, Edificio, Escombros, Farola, Fuego, Humo, Multitud, Neon, Polvo, Skyline } from "./Mundo";
import { CfgRonda, Estado, RondaBase } from "./Ronda";
import { PAL, interp, mezclar, sacudidas } from "./estilo";
import { useRonda } from "./tiempo";

const pal = PAL[3];
const SUELO = 800;
const KX = 300;
const KESC = 0.98;
const RIO = 1790;

const poseDe = (e: Estado, giroF: number): PoseK => {
  const giro = e.foco === null ? interp(e.f, [giroF - 6, giroF + 24], [0, 1]) : 1;
  const busca = Math.sin(e.t / 26) * 10 * (1 - giro);
  const carga = interp(e.rel, [-700, -160, 0], [0.12, 0.4, 1]);
  const ataque = interp(e.rel, [-4, 2, 40, 60], [0, 1, 1, 0]);
  return {
    t: e.t,
    inclin: 4 + giro * 6,
    cabeza: busca + giro * 22 - ataque * 6,
    boca: Math.max(interp(e.rel, [-60, -10], [0.1, 0.9]), ataque),
    carga: e.rel > 60 ? interp(e.rel, [60, 120], [1, 0.2]) : carga,
    ataque,
    brazoCerca: -20,
    brazoLejos: -8,
    pieCerca: [90, 0],
    pieLejos: [-80, 0],
    hundido: true,
  };
};

/** Ola de calor: cono anaranjado de la boca a la calle (no es un rayo fino). */
const OlaCalor: React.FC<{ e: Estado; boca: [number, number] }> = ({ e, boca }) => {
  const a = interp(e.rel, [-4, 4, 40, 60], [0, 1, 1, 0]);
  if (a <= 0) return null;
  const alcance = interp(e.rel, [-4, 14], [900, 1980]);
  const temblor = Math.sin(e.t * 2.1) * 10;
  return (
    <g opacity={a}>
      <defs>
        <linearGradient id="r3-ola" x1="0" y1="0" x2="1" y2="0.3">
          <stop offset="0" stopColor="#FFF4C8" />
          <stop offset="0.3" stopColor="#FFB040" />
          <stop offset="1" stopColor="#FF4A10" stopOpacity={0.7} />
        </linearGradient>
        <filter id="r3-bl" x="-20%" y="-50%" width="140%" height="200%">
          <feGaussianBlur stdDeviation={14} />
        </filter>
      </defs>
      <path d={`M${boca[0]},${boca[1] - 10} L${alcance},${SUELO - 240 + temblor} L${alcance},${SUELO + 30} L${boca[0]},${boca[1] + 26} Z`} fill="url(#r3-ola)" filter="url(#r3-bl)" opacity={0.85} />
      <path d={`M${boca[0]},${boca[1]} L${alcance},${SUELO - 120 + temblor} L${alcance},${SUELO - 30} Z`} fill="#FFF4C8" opacity={0.7} filter="url(#r3-bl)" />
      <rect x={Math.min(boca[0] + 200, alcance)} y={SUELO - 30} width={Math.max(0, alcance - boca[0] - 200)} height={50} fill="#FF7418" opacity={0.6} filter="url(#r3-bl)" />
    </g>
  );
};

const Cisterna: React.FC<{ rel: number }> = ({ rel }) => {
  const x = 960;
  const exp = rel >= 10;
  return (
    <g>
      <ellipse cx={x + 140} cy={SUELO + 4} rx={170} ry={10} fill="#000" opacity={0.4} />
      {!exp ? (
        <g>
          <rect x={x} y={SUELO - 150} width={70} height={110} rx={8} fill="#C8342A" />
          <rect x={x + 10} y={SUELO - 140} width={46} height={40} fill="#1C2A36" />
          <rect x={x + 76} y={SUELO - 140} width={220} height={100} rx={50} fill="#D8D4CC" />
          <rect x={x + 76} y={SUELO - 104} width={220} height={18} fill="#E8B02A" />
          <text x={x + 186} y={SUELO - 90} textAnchor="middle" fontFamily="Arial Black, sans-serif" fontSize={16} fill="#2A2A2A">
            INFLAMABLE
          </text>
          {[x + 40, x + 150, x + 260].map((wx) => (
            <circle key={wx} cx={wx} cy={SUELO - 20} r={20} fill="#121216" />
          ))}
        </g>
      ) : (
        <g>
          <path d={`M${x + 10},${SUELO} l30,-70 l60,20 l40,-50 l90,30 l40,70 Z`} fill="#2A2224" />
          <Fuego x={x + 150} y={SUELO} t={rel} escala={1.6} semilla={3} />
        </g>
      )}
      {rel >= 10 && rel < 40 ? <circle cx={x + 160} cy={SUELO - 90} r={interp(rel, [10, 30], [40, 320])} fill="#FFD25A" opacity={interp(rel, [10, 40], [0.9, 0])} /> : null}
      <Escombros t={rel} t0={10} x={x + 160} y={SUELO - 90} suelo={SUELO + 6} n={22} semilla={77} color="#3A3036" dispersion={200} tam={22} />
    </g>
  );
};

export const Ronda3: React.FC = () => {
  const r = useRonda(3);
  const giroF = r.cue("opciones", "alarma");
  const cfg: CfgRonda = {
    ronda: 3,
    dificultad: "MEDIA",
    opciones: [
      { n: 1, etiqueta: "Tras el camión cisterna", lugar: "Tras el camión cisterna", motivo: "Era la trampa: explota", palabra: "cisterna", pin: [1100, 470, 1100, 620], foco: [1150, 700, 1.9], tu: [1290, SUELO - 2], disuelve: 8 },
      { n: 2, etiqueta: "Salida lateral", lugar: "La salida lateral", motivo: "Se llena de fuego", palabra: "lateral", pin: [1540, 480, 1540, 640], foco: [1520, 680, 2.0], tu: [1540, SUELO - 66], disuelve: 6 },
      { n: 3, etiqueta: "Boca del metro", lugar: "Boca del metro", motivo: "Bajo tierra, el calor pasa por encima", palabra: "tres", pin: [1395, 560, 1395, 700], foco: [1390, 830, 1.7], tu: [1395, SUELO + 250] },
      { n: 4, etiqueta: "Contenedor de metal", lugar: "El contenedor", motivo: "Se calienta como un horno", palabra: "contenedor", pin: [1690, 440, 1690, 610], foco: [1660, 680, 2.0], tu: [1660, SUELO - 4], disuelve: 14 },
      { n: 5, etiqueta: "Saltar al río", lugar: "Saltar al río", motivo: "En plena línea del ataque: hierve", palabra: "río", pin: [1860, 600, 1860, 820], foco: [1800, 780, 1.9], tu: [1850, 900], disuelve: 8 },
    ],
    orden: [1, 2, 4, 5, 3],
    valida: 3,
    palabraValida: "tres",
    razon: "Bajo tierra, la ola de calor pasa por encima.",
    aciertosPrevios: 2,
    lead: 34,
    vel: 0.5,
    escalaTu: 0.34,
    inicioTu: (e) => ({ x: 1320, y: SUELO + 40, mira: -1, s: 0, correr: false, vista: "frente" }),
    camara: (e) => ({ cx: 1000 + Math.min(1, e.t / 400) * 30, cy: 560, z: 1.0 }),
    sacudida: (e) => sacudidas(e.rel, [0, 10], 18, 26),
    fondo: "#05060F",
    escena: (e, tu) => {
      const { t, rel, foco } = e;
      const pose = poseDe(e, giroF);
      const b = bocaK(pose);
      const boca: [number, number] = [KX + b[0] * KESC, SUELO + b[1] * KESC];
      const quema = rel >= 6;
      const tuEn = (n: number) => (foco === n ? tu : null);
      const calor = interp(rel, [6, 30], [0, 1]);
      return (
        <g>
          <Cielo pal={pal} id="r3" horizonte={SUELO} luna={[1500, 150]} estrellas t={t} />
          <Skyline pal={pal} suelo={SUELO - 60} semilla={31} alto={1.5} luces={0.3} />
          {/* edificios con neones (lado derecho de la calle) */}
          <Edificio pal={pal} x={760} suelo={SUELO} w={300} h={520} semilla={9} luces={0.5} />
          <Edificio pal={pal} x={1080} suelo={SUELO} w={260} h={600} semilla={10} luces={0.55} />
          <Edificio pal={pal} x={1360} suelo={SUELO} w={330} h={470} semilla={11} luces={0.4} color="#1C1A30" />
          <Neon x={900} y={SUELO - 420} texto="HOTEL" color="#FF4FA0" t={t} tam={40} />
          <Neon x={1210} y={SUELO - 470} texto="RAMEN" color="#5FE0FF" t={t} parpadea tam={36} />
          <Neon x={1310} y={SUELO - 360} texto="24H" color="#FFD25A" t={t + 30} tam={34} vertical />
          <Neon x={1520} y={SUELO - 380} texto="KARAOKE" color="#B070FF" t={t + 11} tam={30} />
          {/* salida lateral (puerta de servicio a la calle, opción 2) */}
          <rect x={1500} y={SUELO - 130} width={84} height={130} fill={quema ? "#FF7418" : "#101018"} />
          <rect x={1494} y={SUELO - 160} width={96} height={26} fill="#1FA060" />
          <text x={1542} y={SUELO - 141} textAnchor="middle" fontFamily="Arial Black, sans-serif" fontSize={16} fill="#fff">
            SALIDA
          </text>
          {tuEn(2)}
          {quema ? <Fuego x={1542} y={SUELO} t={t} escala={0.9} semilla={12} /> : null}
          {/* acera, farolas, contenedor */}
          <rect x={-800} y={SUELO - 6} width={3600} height={30} fill={pal.acera} />
          {[820, 1180, 1460].map((x) => (
            <Farola key={x} x={x} suelo={SUELO} h={240} encendida={!quema} luz="#CFE6FF" />
          ))}
          {/* contenedor metálico (opción 4) */}
          <g>
            <ellipse cx={1680} cy={SUELO + 2} rx={110} ry={7} fill="#000" opacity={0.4} />
            <rect x={1580} y={SUELO - 140} width={200} height={140} fill={mezclar("#3A6A8A", "#FF4010", calor * 0.85)} />
            {Array.from({ length: 9 }).map((_, i) => (
              <line key={i} x1={1592 + i * 22} y1={SUELO - 134} x2={1592 + i * 22} y2={SUELO - 6} stroke="#000" opacity={0.25} strokeWidth={4} />
            ))}
            {tuEn(4)}
            <rect x={1580} y={SUELO - 140} width={70} height={140} fill={mezclar("#2E5878", "#FF4010", calor * 0.85)} />
            {calor > 0.2 ? <rect x={1580} y={SUELO - 160} width={200} height={20} fill="#FFB040" opacity={calor * 0.4} /> : null}
          </g>
          {/* río al final de la calle (opción 5) */}
          <rect x={RIO} y={SUELO + 20} width={600} height={300} fill={mezclar("#123050", "#C0E0F0", interp(rel, [10, 40], [0, 0.5]))} />
          <rect x={RIO - 16} y={SUELO - 10} width={20} height={90} fill="#3A3C4C" />
          {tuEn(5)}
          {rel > 10
            ? Array.from({ length: 10 }).map((_, i) => (
                <circle key={i} cx={RIO + 30 + ((i * 53) % 200)} cy={SUELO + 40 + ((i * 37 + rel * 3) % 80)} r={6 + (i % 3) * 3} fill="#E8F4FF" opacity={0.6} />
              ))
            : null}
          {rel > 14 ? <Humo x={RIO + 100} y={SUELO + 20} t={rel} t0={14} n={8} semilla={4} color="#C8D4E0" /> : null}
          {/* el kaiju (izquierda) */}
          <Kaiju x={KX} y={SUELO} escala={KESC} id="k3" luz={pal.luz} pose={pose} sombra="rgba(0,0,0,0.6)" />
          {/* calzada */}
          <rect x={-800} y={SUELO + 20} width={RIO + 800 - 16} height={40} fill={pal.suelo} />
          {/* coche con la alarma (lo que el monstruo sigue) */}
          <Coche x={1440} suelo={SUELO + 50} color="#E8E4DC" alarma={0} t={t} mira={-1} />
          {Math.floor(t / 6) % 2 === 0 && rel < 6 ? <circle cx={1440} cy={SUELO - 10} r={90} fill="#FF4030" opacity={0.12} /> : null}
          <Cisterna rel={rel} />
          {tuEn(1)}
          {/* corte del subsuelo: escalera del metro y andén (opción 3, la válida) */}
          <rect x={-800} y={SUELO + 60} width={RIO + 780} height={400} fill="#1A1614" />
          <rect x={-800} y={SUELO + 60} width={RIO + 780} height={6} fill="#3A322E" />
          <g>
            <rect x={1300} y={SUELO + 60} width={300} height={240} fill="#22252E" />
            <path d={`M1300,${SUELO + 20} L1470,${SUELO + 230} L1470,${SUELO + 250} L1300,${SUELO + 60} Z`} fill="#4A4E5A" />
            {Array.from({ length: 10 }).map((_, i) => (
              <line key={i} x1={1300 + i * 17} y1={SUELO + 22 + i * 21} x2={1317 + i * 17} y2={SUELO + 22 + i * 21} stroke="#7A7E8A" strokeWidth={3} />
            ))}
            <rect x={1300} y={SUELO + 250} width={300} height={50} fill="#4A4E5A" />
            <rect x={1300} y={SUELO + 300} width={300} height={10} fill="#E8B02A" />
            {tuEn(3)}
          </g>
          {/* entrada del metro en la acera */}
          <rect x={1290} y={SUELO - 70} width={10} height={90} fill="#2A2E3A" />
          <rect x={1460} y={SUELO - 70} width={10} height={90} fill="#2A2E3A" />
          <rect x={1280} y={SUELO - 86} width={200} height={24} rx={4} fill="#1E5AC8" />
          <text x={1380} y={SUELO - 68} textAnchor="middle" fontFamily="Arial Black, sans-serif" fontSize={18} fill="#fff">
            Ⓜ METRO
          </text>
          {foco === null ? tu : null}
          <Multitud t={t} n={7} x0={700} x1={1800} suelo={SUELO + 36} dir={1} semilla={13} escala={0.55} vel={6} prof={14} />
          {/* ataque */}
          <OlaCalor e={e} boca={boca} />
          {quema ? <Fuego x={1250} y={SUELO + 20} t={t} escala={0.7} semilla={21} /> : null}
          {quema ? <Fuego x={1700} y={SUELO + 20} t={t + 9} escala={0.6} semilla={22} /> : null}
          <Polvo t={rel} t0={2} x={1300} y={SUELO + 20} ancho={700} n={14} semilla={5} color="#5A4040" dur={110} />
          {/* resplandor del lomo sobre la escena */}
          <rect x={-800} y={-1600} width={3600} height={2800} fill="#FF7418" opacity={0.08 * pose.carga! + 0.25 * (pose.ataque ?? 0)} />
        </g>
      );
    },
    sonidos: (info) => (
      <>
        <Efecto archivo="noche" en={0} vol={0.25} dur={info.fin} />
        <Efecto archivo="alarma-coche" en={10} vol={0.28} dur={info.cuenta - 10} />
        <Efecto archivo="rugido" en={giroF - 4} vol={0.6} dur={120} velocidad={0.92} />
        <Efecto archivo="carga" en={info.cuenta - 30} vol={0.4} dur={180} />
        {info.clave.map((c, k) => (
          <React.Fragment key={k}>
            <Efecto archivo="carga" en={info.ventanas[k].desde} vol={0.35} dur={c - info.ventanas[k].desde} />
            <Efecto archivo="ola-calor" en={c - 2} vol={0.85} />
          </React.Fragment>
        ))}
        <Efecto archivo="explosion" en={info.clave[0] + 18} vol={0.8} />
        <Efecto archivo="fuego" en={info.clave[1] + 10} vol={0.5} />
        <Efecto archivo="vapor" en={info.clave[3] + 18} vol={0.5} />
        <Efecto archivo="alivio" en={info.clave[4] + 50} vol={0.35} />
      </>
    ),
  };
  return <RondaBase cfg={cfg} />;
};
