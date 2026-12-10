/**
 * RONDA 2 — LA TERMINAL (fácil-media) · respuesta 5: la cinta de equipajes.
 * Corte de una terminal con luces rojas de emergencia. El kaiju está DETRÁS del
 * edificio (la fachada trasera lo tapa); solo asoma por encima de la azotea.
 * PISTA: el humo del incendio de la planta baja. El aire entra por la boca de la
 * cinta de equipajes (las cortinas de goma se doblan hacia dentro, los papeles
 * entran) y el humo sube por la escalera como por una chimenea.
 * TRAMPA lógica: la escalera (de concreto, la que todos eligen).
 * Semilla del giro: el monstruo vuelve la cabeza hacia el RUIDO del helicóptero.
 *   1 ascensor — rápido y cerrado / la luz parpadea: se queda a oscuras
 *   2 escalera — concreto firme / es la chimenea del humo
 *   3 azotea con helicóptero — sales volando / el ruido lo atrae
 *   4 cafetería — mesas para cubrirte / el techo ya está agrietado
 *   5 cinta de equipajes — parece una ratonera / por ahí entra aire: sale afuera (✓)
 */
import React from "react";
import { Gentio, Humano, ROPAS } from "./Gente";
import { Efecto } from "./Hud";
import { Kaiju } from "./Kaiju";
import { Cielo, Escombros, Fuego, Helicoptero, Polvo, Skyline } from "./Mundo";
import { CfgRonda, Estado, RondaBase } from "./Ronda";
import { PAL, azar, interp, mezclar, sacudidas } from "./estilo";
import { useRonda } from "./tiempo";

const pal = PAL[2];
const F0 = 1000; // planta baja
const F1 = 700; // planta alta
const TECHO = 420; // azotea
const BX0 = 140;
const BX1 = 1360;
const LOSA = 24;
const KX = 1650;
const KESC = 1.15;
const HELI: [number, number] = [960, TECHO - 26];
/** Posición del helicóptero si TÚ vas en él: despega y el manotazo lo derriba. */
const heliPos = (rel: number): [number, number] => {
  const sube = interp(rel, [-50, -4], [0, 70]);
  const g = Math.max(0, rel);
  return [HELI[0] - g * 9, Math.min(TECHO - 30, HELI[1] - sube + g * g * 0.5)];
};

const Losa: React.FC<{ y: number; x0?: number; x1?: number; c?: string }> = ({ y, x0 = BX0, x1 = BX1, c = "#5A4C50" }) => (
  <g>
    <rect x={x0} y={y} width={x1 - x0} height={LOSA} fill={c} />
    <rect x={x0} y={y} width={x1 - x0} height={5} fill="#8A7478" />
  </g>
);

const Baliza: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => {
  const a = (t * 9) % 360;
  return (
    <g>
      <path d={`M${x},${y} L${x + Math.cos((a * Math.PI) / 180) * 380},${y + 150} L${x + Math.cos(((a + 40) * Math.PI) / 180) * 380},${y + 210} Z`} fill="#FF2A20" opacity={0.09} />
      <rect x={x - 10} y={y - 4} width={20} height={14} rx={4} fill="#FF3B30" />
      <circle cx={x} cy={y + 4} r={26} fill="#FF3B30" opacity={0.3 + 0.2 * Math.sin(t / 3)} />
    </g>
  );
};

/** Humo: bocanadas que salen del fuego y siguen la corriente (fuego → escalera → azotea). */
const RUTA: [number, number][] = [
  [1160, F0 - 70],
  [1040, F0 - 110],
  [940, F0 - 70],
  [880, F0 - 150],
  [800, F0 - 230],
  [740, F1 - 40],
  [730, F1 - 160],
  [740, TECHO - 20],
  [760, TECHO - 160],
  [800, TECHO - 320],
];
const enRuta = (u: number): [number, number] => {
  const k = Math.max(0, Math.min(RUTA.length - 1.001, u * (RUTA.length - 1)));
  const i = Math.floor(k);
  const p = k - i;
  return [RUTA[i][0] + (RUTA[i + 1][0] - RUTA[i][0]) * p, RUTA[i][1] + (RUTA[i + 1][1] - RUTA[i][1]) * p];
};
const Humo: React.FC<{ t: number; denso?: number }> = ({ t, denso = 1 }) => {
  const r = azar(12);
  return (
    <g>
      {Array.from({ length: 34 }).map((_, i) => {
        const off = r();
        const vel = 0.0035 + r() * 0.002;
        const u = (off + t * vel) % 1;
        const [x, y] = enRuta(u);
        const rad = 26 + u * 60 + r() * 14;
        const jx = Math.sin(t / 13 + i) * 10;
        return <circle key={i} cx={x + jx} cy={y} r={rad} fill={i % 3 ? "#9A9094" : "#B8AEB0"} opacity={Math.min(0.85, (0.5 - u * 0.2) * denso)} />;
      })}
    </g>
  );
};

const Cinta: React.FC<{ t: number; tu: React.ReactNode | null; abierto: boolean }> = ({ t, tu, abierto }) => {
  const y = F0 - 46;
  return (
    <g>
      {/* hueco en el muro hacia el muelle de carga, con cortinas de goma */}
      <rect x={BX0 - 6} y={y - 80} width={40} height={100} fill="#0E0A0C" />
      {/* cinta (rodillos) que sale por el hueco */}
      <rect x={60} y={y} width={440} height={22} rx={10} fill="#2A2426" />
      {Array.from({ length: 22 }).map((_, i) => (
        <rect key={i} x={70 + ((i * 20 + t * 2) % 430)} y={y + 2} width={8} height={18} fill="#4A4246" />
      ))}
      <rect x={200} y={y + 22} width={14} height={24} fill="#3A3034" />
      <rect x={440} y={y + 22} width={14} height={24} fill="#3A3034" />
      {/* maletas sobre la cinta */}
      {[[300, "#2E6FB8"], [400, "#C8342A"]].map(([x, c], i) => (
        <g key={i}>
          <rect x={(x as number) - 26} y={y - 40} width={52} height={40} rx={6} fill={c as string} />
          <rect x={(x as number) - 8} y={y - 48} width={16} height={8} rx={3} fill="#1A1618" />
        </g>
      ))}
      <rect x={400} y={y - 170} width={130} height={46} rx={6} fill="#1A1416" />
      <text x={465} y={y - 140} textAnchor="middle" fontFamily="Arial Black, sans-serif" fontSize={20} fill="#FFD25A">
        EQUIPAJES
      </text>
      {tu}
      {/* cortinas de goma: tapan el hueco; antes de elegir apenas tiemblan (el aire solo se intuye) */}
      {abierto
        ? Array.from({ length: 5 }).map((_, i) => {
            const vaiven = 14 + Math.sin(t / 7 + i) * 6;
            return <path key={i} d={`M${BX0 + 6 + i * 6},${y - 80} q${vaiven * 0.5},40 ${vaiven},86`} stroke="#1E1A1C" strokeWidth={7} fill="none" opacity={0.9} />;
          })
        : Array.from({ length: 7 }).map((_, i) => {
            const vaiven = 2.5 + Math.sin(t / 5 + i * 1.7) * 2;
            return <path key={i} d={`M${BX0 - 14 + i * 7},${y - 82} q${vaiven * 0.4},44 ${vaiven},88`} stroke={i % 2 ? "#221C1E" : "#2C2528"} strokeWidth={9} fill="none" />;
          })}
    </g>
  );
};

const Ascensor: React.FC<{ e: Estado; tu: React.ReactNode | null; parpadeo: boolean }> = ({ e, tu, parpadeo }) => {
  const caida = e.rel < 0 ? 0 : Math.min(90, e.rel * 8);
  const y = F1 - 220 + caida;
  const luz = e.rel >= 0 ? false : parpadeo;
  return (
    <g>
      <rect x={520} y={TECHO + LOSA} width={160} height={F0 - TECHO - LOSA} fill="#221A1E" />
      {[540, 660].map((x) => (
        <line key={x} x1={x} y1={TECHO + LOSA} x2={x} y2={F0} stroke="#4A3E42" strokeWidth={4} />
      ))}
      <line x1={600} y1={TECHO + LOSA} x2={600} y2={y} stroke="#8A8084" strokeWidth={3} />
      <rect x={530} y={y} width={140} height={210} fill={luz ? "#5A4A44" : "#141012"} stroke="#8A8084" strokeWidth={4} />
      <rect x={540} y={y + 10} width={120} height={10} fill={luz ? "#FFE8B0" : "#2A2224"} />
      {luz ? <path d={`M540,${y + 20} L660,${y + 20} L670,${y + 210} L530,${y + 210} Z`} fill="#FFE8B0" opacity={0.16} /> : null}
      {tu}
      <rect x={575} y={F0 - 250} width={50} height={22} rx={4} fill="#120E10" />
      <text x={600} y={F0 - 233} textAnchor="middle" fontFamily="Arial Black, sans-serif" fontSize={16} fill={luz ? "#FFB52E" : "#3A2E22"}>
        P1
      </text>
      <text x={600} y={F0 - 268} textAnchor="middle" fontFamily="Arial Black, sans-serif" fontSize={18} fill="#C8B8BC" opacity={0.7}>
        ASCENSOR
      </text>
    </g>
  );
};

const Escalera: React.FC<{ tu: React.ReactNode | null }> = ({ tu }) => {
  // tramo de concreto de la planta baja (x 960) a la alta (x 700) y hueco hasta la azotea
  const xa = 960;
  const xb = 700;
  return (
    <g>
      <rect x={xb - 10} y={TECHO + LOSA} width={xa - xb + 20} height={F0 - TECHO - LOSA} fill="#3A2E32" />
      <path d={`M${xa},${F0} L${xb},${F1 + LOSA} L${xb},${F1 + LOSA + 26} L${xa - 10},${F0} Z`} fill="#8E8488" />
      {Array.from({ length: 12 }).map((_, i) => {
        const x = xa - ((xa - xb) / 12) * i;
        const y = F0 - ((F0 - F1 - LOSA) / 12) * i;
        return <path key={i} d={`M${x},${y} l${-(xa - xb) / 12},0 l0,${-(F0 - F1 - LOSA) / 12}`} stroke="#6E6468" strokeWidth={2.5} fill="none" />;
      })}
      <path d={`M${xa},${F0 - 44} L${xb},${F1 + LOSA - 44}`} stroke="#C8C0C2" strokeWidth={4} />
      {/* segundo tramo, de la planta alta a la puerta de la azotea */}
      <path d={`M${xb + 10},${F1} L${xb + 200},${TECHO + LOSA} L${xb + 220},${TECHO + LOSA} L${xb + 30},${F1} Z`} fill="#7E7478" />
      {tu}
      <text x={830} y={F0 - 250} textAnchor="middle" fontFamily="Arial Black, sans-serif" fontSize={20} fill="#9FF5C4" opacity={0.75}>
        ESCALERA
      </text>
    </g>
  );
};

const Cafeteria: React.FC<{ e: Estado; tu: React.ReactNode | null; grieta: number }> = ({ e, tu, grieta }) => {
  const cae = e.rel >= 4;
  const k = interp(e.rel, [4, 14], [0, 1]);
  return (
    <g>
      {/* barra y letrero */}
      <rect x={1180} y={F1 - 70} width={160} height={70} fill="#6A4A3A" />
      <rect x={1176} y={F1 - 76} width={168} height={10} fill="#8A6A4A" />
      <rect x={1200} y={TECHO + LOSA + 30} width={130} height={36} rx={6} fill="#1A1416" />
      <text x={1265} y={TECHO + LOSA + 55} textAnchor="middle" fontFamily="Arial Black, sans-serif" fontSize={18} fill="#FF9A6A">
        CAFÉ
      </text>
      {/* lámparas colgantes que se balancean */}
      {[1040, 1160].map((x, i) => {
        const a = Math.sin(e.t / 11 + i) * 9;
        return (
          <g key={x} transform={`rotate(${a} ${x} ${TECHO + LOSA})`}>
            <line x1={x} y1={TECHO + LOSA} x2={x} y2={TECHO + LOSA + 70} stroke="#2A2224" strokeWidth={3} />
            <path d={`M${x - 20},${TECHO + LOSA + 86} L${x - 10},${TECHO + LOSA + 70} L${x + 10},${TECHO + LOSA + 70} L${x + 20},${TECHO + LOSA + 86} Z`} fill="#E8B04A" />
          </g>
        );
      })}
      {/* mesas: TÚ queda DEBAJO (entre las patas, tapado por el tablero) */}
      {[1000, 1110].map((x) => (
        <g key={x}>
          <ellipse cx={x + 46} cy={F1 + 2} rx={64} ry={6} fill="#000" opacity={0.35} />
          <rect x={x + 10} y={F1 - 66} width={8} height={66} fill="#4A3826" />
          <rect x={x + 76} y={F1 - 66} width={8} height={66} fill="#4A3826" />
        </g>
      ))}
      {tu}
      {[1000, 1110].map((x) => (
        <g key={x}>
          <rect x={x - 4} y={F1 - 74} width={100} height={12} fill="#8A6A4A" />
          <rect x={x} y={F1 - 62} width={8} height={62} fill="#5A4430" />
          <rect x={x + 86} y={F1 - 62} width={8} height={62} fill="#5A4430" />
        </g>
      ))}
      {/* grieta del techo que crece (pista) */}
      <g stroke="#1A1214" strokeWidth={3.5} fill="none">
        <path d={`M1020,${TECHO + LOSA} l${30 * grieta},${10 * grieta} l${40 * grieta},${-6 * grieta} l${50 * grieta},${12 * grieta} l${40 * grieta},${-4 * grieta}`} />
        <path d={`M1080,${TECHO + LOSA} l${8 * grieta},${16 * grieta} l${-6 * grieta},${12 * grieta}`} />
      </g>
      {/* polvillo que cae de la grieta */}
      {!cae
        ? Array.from({ length: 5 }).map((_, i) => {
            const y = TECHO + LOSA + ((e.t * 3 + i * 47) % 200);
            return <circle key={i} cx={1050 + i * 22} cy={y} r={2.5} fill="#A89A9C" opacity={0.6 * grieta} />;
          })
        : null}
      {cae ? (
        <g>
          <path d={`M980,${TECHO + LOSA + k * (F1 - TECHO - 90)} l380,${-10 + k * 30} l0,${40} l-380,${10} Z`} fill="#5A4C50" />
          <Escombros t={e.rel} t0={4} x={1150} y={TECHO + 60} suelo={F1 - 4} n={24} semilla={44} color="#6A5A5E" dispersion={170} tam={26} />
          <Polvo t={e.rel} t0={8} x={1150} y={F1 - 20} ancho={360} n={10} semilla={9} color="#7A6266" dur={80} />
        </g>
      ) : null}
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
      { n: 1, etiqueta: "El ascensor", lugar: "El ascensor", motivo: "Se queda a oscuras entre pisos", palabra: "ascensor", pin: [600, 560, 600, 620], foco: [600, 640, 1.9], tu: [600, F1 - 12], pose: "mirar", disuelve: 6 },
      { n: 2, etiqueta: "La escalera", lugar: "La escalera", motivo: "El humo sube justo por ahí", palabra: "escalera", pin: [880, 760, 840, 860], foco: [820, 760, 1.6], tu: [840, F0 - 112], pose: "cubrirse", disuelve: -10 },
      { n: 3, etiqueta: "La azotea", lugar: "La azotea", motivo: "Su ruido lo atrajo: manotazo", palabra: "helicóptero", pin: [880, 300, 960, 360], foco: [1040, 380, 1.6], tu: HELI, disuelve: 0, mov: (rel) => {
        const [x, y] = heliPos(rel);
        return { x: x + 10, y: y + 2, accion: "sentado", s: rel, mira: -1 };
      } },
      { n: 4, etiqueta: "La cafetería", lugar: "La cafetería", motivo: "El techo ya estaba agrietado", palabra: "cafetería", pin: [1250, 560, 1180, 640], foco: [1120, 600, 1.8], tu: [1046, F1 - 2], pose: "cubrirse", disuelve: 5 },
      {
        n: 5,
        etiqueta: "Cinta de equipajes",
        lugar: "Cinta de equipajes",
        motivo: "",
        palabra: "cinco",
        pin: [290, 780, 290, 900],
        foco: [250, 860, 1.8],
        tu: [80, F0],
        celebra: 46,
        mira: -1,
        mov: (rel) => {
          const x = interp(rel, [-60, 36], [360, 70]);
          return rel < 36 ? { x, y: F0 - 46, accion: "agachado", s: rel, mira: -1 } : { x: 70, y: F0, accion: "quieto", s: rel, mira: 1 };
        },
      },
    ],
    orden: [1, 2, 4, 3, 5],
    valida: 5,
    palabraValida: "cinco",
    razon: "El aire entraba por la cinta: lleva afuera.",
    aciertosPrevios: 1,
    lead: 50,
    vel: 0.5,
    escalaTu: 0.44,
    inicioTu: (e) => ({ x: 690, y: F0, mira: 1, s: e.t, accion: "mirar" }),
    camara: (e) => ({ cx: 960, cy: 560, z: 1 }),
    sacudida: (e) => sacudidas(e.rel, [0], 22, 24),
    fondo: "#120A0C",
    escena: (e, tu) => {
      const { t, rel, foco } = e;
      const tuEn = (n: number) => (foco === n ? tu : null);
      // la cabeza gira hacia el helicóptero cuando su rotor arranca (cuando la voz lo nombra)
      const mira = foco === null ? interp(e.f, [giroCabeza - 6, giroCabeza + 24], [0, 1]) : 1;
      const zarpazo = interp(rel, [-14, 0, 16], [0, 1, 0.35]);
      const parpadeo = Math.sin(t * 1.7) + Math.sin(t * 0.73) > 0.2;
      const grieta = foco === null ? interp(e.f, [r.cue("opciones", "cafetería") - 30, r.rev], [0.3, 1]) : 1;
      // helicóptero: despega solo si TÚ estás en él (opción 3); el manotazo lo derriba
      const enHeli = foco === 3;
      const sube = enHeli ? interp(rel, [-50, -4], [0, 70]) : 0;
      const golpe = enHeli && rel >= 0 ? rel : 0;
      const [hx, hy] = enHeli ? heliPos(rel) : HELI;
      const humoDenso = foco === 2 ? interp(rel, [-30, 0], [1, 1.9]) : 1;
      const ropaGente = [ROPAS[0], ROPAS[2], ROPAS[6]];
      return (
        <g>
          <Cielo pal={pal} id="r2" horizonte={F0} nubes={4} t={t} />
          <Skyline pal={pal} suelo={F0 - 40} semilla={21} alto={1.6} color="#3A1E24" luces={0.15} />
          {/* el kaiju, DETRÁS de la terminal (la fachada trasera lo tapa) */}
          <Kaiju
            x={KX}
            y={F0 + 60}
            escala={KESC}
            mira={-1}
            id="k2"
            luz={pal.luz}
            pose={{
              t,
              inclin: 2 + mira * 5 + zarpazo * 6,
              cabeza: -26 + mira * 16 + Math.sin(t / 24) * 4,
              giro: mira * 0.3,
              boca: Math.max(interp(e.f, [giroCabeza, giroCabeza + 12, giroCabeza + 50], [0, 0.9, 0.2]), interp(rel, [-30, -10, 4], [0, 0.9, 0.3])),
              brazoCerca: -zarpazo * 70 - 6,
              brazoLejos: -12,
              pieCerca: [40, 0],
              pieLejos: [-120, 0],
              hundido: true,
            }}
          />
          {/* humo saliendo por la puerta de la azotea */}
          <Humo t={t} denso={humoDenso} />
          {/* fachada trasera opaca (rojo de emergencia) */}
          <rect x={BX0} y={TECHO} width={BX1 - BX0} height={F0 - TECHO} fill="#3A1418" />
          {Array.from({ length: 13 }).map((_, i) => (
            <rect key={i} x={BX0 + i * 94} y={TECHO} width={8} height={F0 - TECHO} fill="#2A1A1E" />
          ))}
          {/* azotea con helipuerto */}
          <ellipse cx={HELI[0]} cy={TECHO - 2} rx={120} ry={8} fill="#E8E2D6" opacity={0.25} />
          <rect x={720} y={TECHO - 70} width={90} height={70} fill="#4A3E42" />
          <rect x={738} y={TECHO - 56} width={54} height={56} fill="#1A1214" />
          <ellipse cx={hx} cy={TECHO - 2} rx={80 * (1 - Math.min(0.7, sube / 100))} ry={6} fill="#000" opacity={0.35} />
          <g>
            <Helicoptero x={hx} y={hy} t={enHeli ? t * 3 : foco === null && e.f > giroCabeza ? t * 3 : 0} escala={1.25} mira={-1} inclina={-golpe * 8} />
            {enHeli ? <g opacity={rel < 0 ? 1 : 0}>{tu}</g> : null}
          </g>
          {golpe > 0 ? <Escombros t={rel} t0={0} x={hx} y={hy} suelo={TECHO - 4} n={18} semilla={5} color="#8A8084" dispersion={180} tam={14} /> : null}
          {golpe > 0 ? <Polvo t={rel} t0={2} x={hx} y={TECHO - 20} ancho={260} n={10} semilla={5} color="#3A3036" dur={90} /> : null}
          {/* estructura */}
          <Cinta t={t} tu={tuEn(5)} abierto={foco !== null} />
          <Ascensor e={e} tu={tuEn(1)} parpadeo={parpadeo} />
          <Escalera tu={tuEn(2)} />
          {/* el humo de la escalera (delante del tramo): espeso donde sube */}
          <Humo t={t + 300} denso={humoDenso * 0.8} />
          <Losa y={TECHO} />
          <Losa y={F1} x0={BX0} x1={520} />
          <Losa y={F1} x0={680} x1={700} />
          <Losa y={F1} x0={960} />
          <Losa y={F0} x0={BX0} x1={BX1} />
          {[BX0 - 18, 500, BX1 - 16].map((x) => (
            <rect key={x} x={x} y={TECHO} width={18} height={F0 - TECHO} fill="#4A3C40" />
          ))}
          {/* el hueco del muro izquierdo (boca de la cinta) */}
          <rect x={BX0 - 18} y={F0 - 126} width={18} height={100} fill="#0E0A0C" />
          <Cafeteria e={e} tu={tuEn(4)} grieta={grieta} />
          {/* incendio en la planta baja (origen del humo); las llamas se inclinan hacia la escalera */}
          <g>
            <rect x={1100} y={F0 - 90} width={120} height={90} fill="#3A2A24" />
            <g transform={`skewX(${-14 + Math.sin(t / 5) * 3})`} style={{ transformOrigin: `1160px ${F0}px` }}>
              <Fuego x={1160} y={F0} t={t} escala={1.1} semilla={6} />
            </g>
          </g>
          {/* gente: la mayoría corre a la escalera (la trampa) */}
          {foco === null ? (
            <g>
              <Gentio t={t} n={4} x0={700} x1={1100} suelo={F0 - 2} dir={-1} semilla={4} escala={0.44} vel={4} prof={2} />
              <Humano x={900} y={F1 - 2} escala={0.44} mira={1} ropa={ropaGente[0]} accion="cubrirse" s={t} gesto="miedo" />
              <Humano x={1290} y={F1 - 2} escala={0.44} mira={-1} ropa={ropaGente[1]} accion="señalar" s={t + 9} gesto="sorpresa" />
            </g>
          ) : null}
          {/* fuera: muelle de carga donde sale la cinta (solo se descubre en la revelación) */}
          <rect x={-200} y={F0} width={340} height={10} fill="#4A3C40" />
          {foco !== null ? (
            <g>
              <rect x={10} y={F0 - 60} width={90} height={50} rx={6} fill="#5A5A64" />
              {[24, 86].map((x) => (
                <circle key={x} cx={x} cy={F0 - 8} r={9} fill="#1A1618" />
              ))}
            </g>
          ) : (
            <g>
              {/* antes de elegir: solo una corriente tenue que cruza la sala desde las cortinas */}
              {Array.from({ length: 5 }).map((_, i) => {
                const k = ((t / 70 + i / 5) % 1 + 1) % 1;
                const x = BX0 + 20 + k * 380;
                const y = F0 - 120 + i * 14 + Math.sin(k * 5 + i) * 6;
                return <path key={i} d={`M${x},${y} q20,-5 44,0`} stroke="#F0E6E0" strokeWidth={2} fill="none" opacity={Math.sin(k * Math.PI) * 0.22} />;
              })}
              {Array.from({ length: 2 }).map((_, i) => {
                const k = ((t / 90 + i / 2) % 1 + 1) % 1;
                const x = BX0 + 30 + k * 300;
                const y = F0 - 70 - Math.sin(k * 6 + i) * 14 - k * 20;
                return <rect key={i} x={x} y={y} width={9} height={7} fill="#E8E0D0" opacity={Math.sin(k * Math.PI) * 0.6} transform={`rotate(${k * 200 + i * 60} ${x + 4} ${y + 3})`} />;
              })}
            </g>
          )}
          {/* revelación: los papeles que el aire mete por la boca de la cinta */}
          {foco !== null && Array.from({ length: 6 }).map((_, i) => {
            const k = ((t / 50 + i / 6) % 1 + 1) % 1;
            const x = 40 + k * 420;
            const y = F0 - 90 - Math.sin(k * 6 + i) * 20 - k * 30;
            return <rect key={i} x={x} y={y} width={12} height={9} fill="#E8E0D0" opacity={(1 - k) * 0.9} transform={`rotate(${k * 300 + i * 40} ${x + 6} ${y + 4})`} />;
          })}
          {foco === null ? tu : null}
          {[300, 900, 1260].map((x, i) => (
            <Baliza key={x} x={x} y={i === 0 ? TECHO + LOSA + 8 : F1 + LOSA + 8} t={t + i * 20} />
          ))}
          <rect x={-200} y={-200} width={2400} height={1500} fill={mezclar("#FF2A20", "#000000", 0.5)} opacity={0.1} />
        </g>
      );
    },
    sonidos: (info) => (
      <>
        <Efecto archivo="alarma-interior" en={0} vol={0.2} dur={info.fin} />
        <Efecto archivo="fuego" en={0} vol={0.3} dur={info.cuenta} />
        <Efecto archivo="temblor" en={10} vol={0.5} />
        <Efecto archivo="helicoptero" en={giroCabeza - 4} vol={0.32} dur={info.cuenta - giroCabeza} />
        <Efecto archivo="rugido" en={giroCabeza + 6} vol={0.55} dur={120} velocidad={1.1} />
        {info.clave.map((c, k) => (
          <React.Fragment key={k}>
            <Efecto archivo="impacto" en={c} vol={0.85} velocidad={0.85} />
            <Efecto archivo="temblor" en={c + 2} vol={0.4} />
          </React.Fragment>
        ))}
        <Efecto archivo="apagon" en={info.clave[0] + 1} vol={0.5} />
        <Efecto archivo="fuego" en={info.ventanas[1].desde} vol={0.4} dur={info.ventanas[1].hasta - info.ventanas[1].desde} />
        <Efecto archivo="derrumbe" en={info.enRel(2, 5)} vol={0.6} />
        <Efecto archivo="helicoptero" en={info.ventanas[3].desde} vol={0.34} dur={info.clave[3] - info.ventanas[3].desde + 6} />
        <Efecto archivo="metal" en={info.clave[3] + 1} vol={0.55} />
        <Efecto archivo="alivio" en={info.enRel(4, 46)} vol={0.35} />
      </>
    ),
  };
  return <RondaBase cfg={cfg} />;
};
