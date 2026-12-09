/**
 * RONDA 1 — EL PIE (fácil) · respuesta 4: portal del banco.
 * Atardecer naranja. La cámara baja desde el cuerpo del kaiju hasta la avenida.
 * PISTA justa: la sombra del pie crece y cubre autobús, alcantarilla y pasarela;
 * el portal del banco queda fuera. Correr hacia atrás te lleva a los coches
 * aparcados que la onda del impacto lanza por el aire.
 */
import React from "react";
import { Efecto } from "./Hud";
import { Kaiju } from "./Kaiju";
import { Arbol, Cielo, Coche, Edificio, Escombros, Farola, Grieta, Multitud, Pajaros, Papeles, Polvo, Semaforo, Skyline } from "./Mundo";
import { CfgRonda, Estado, RondaBase } from "./Ronda";
import { PAL, interp, mezclar, sacudidas } from "./estilo";

const pal = PAL[1];
const ACERA_F = 640; // acera del fondo
const CALZADA_F = 690;
const CALZADA_C = 905; // borde de la acera cercana
const PIE_X = 700; // bola del pie
const PIE_Y = 830;
const ESC = 2.2;

/** Altura del pie sobre el suelo (unidades del modelo) según el tiempo relativo al impacto. */
const alzada = (rel: number) => (rel >= 0 ? 0 : Math.min(430, 26 + Math.pow(-rel, 0.92) * 1.6));

const Pasarela: React.FC<{ rel: number; tu: React.ReactNode | null }> = ({ rel, tu }) => {
  // pasarela peatonal elevada sobre el borde lejano de la avenida (x 1040…1400)
  const k = rel < 3 ? 0 : Math.min(1, ((rel - 3) / 18) ** 2);
  const y = CALZADA_F + 14;
  const H = 210;
  const x0 = 1040;
  const x1 = 1400;
  return (
    <g>
      {[x0 + 30, x1 - 40].map((px, i) => (
        <g key={px} transform={`rotate(${k * (i === 0 ? -16 : 6)} ${px + 11} ${y})`}>
          <ellipse cx={px + 11} cy={y} rx={24} ry={5} fill="#000" opacity={0.3} />
          <rect x={px} y={y - H} width={22} height={H} fill="#7C6E68" />
        </g>
      ))}
      {/* escalera de subida (derecha) */}
      <path d={`M${x1 - 20},${y - H + 20} L${x1 + 120},${y} L${x1 + 146},${y} L${x1 + 6},${y - H + 20} Z`} fill="#8C7E76" />
      {Array.from({ length: 9 }).map((_, i) => (
        <line key={i} x1={x1 - 6 + i * 16} y1={y - H + 24 + i * 21} x2={x1 + 18 + i * 16} y2={y - H + 24 + i * 21} stroke="#6E625E" strokeWidth={3} />
      ))}
      <g transform={`translate(0,${k * (H - 26)}) rotate(${k * -9} ${x1 - 30} ${y - H})`}>
        <rect x={x0} y={y - H} width={x1 - x0} height={22} fill="#A89890" stroke="#6E625E" strokeWidth={3} />
        <rect x={x0} y={y - H - 34} width={x1 - x0} height={5} fill="#E8DCD0" />
        {Array.from({ length: 19 }).map((_, i) => (
          <line key={i} x1={x0 + 6 + i * 19.5} y1={y - H} x2={x0 + 6 + i * 19.5} y2={y - H - 34} stroke="#E8DCD0" strokeWidth={2.5} />
        ))}
        {tu}
      </g>
      <Escombros t={rel} t0={5} x={x0 + 160} y={y - H + 20} suelo={y + 30} n={16} semilla={31} color="#A89890" dispersion={150} tam={18} />
    </g>
  );
};

const Banco: React.FC<{ e: Estado; tu: React.ReactNode | null }> = ({ e, tu }) => {
  const x = 1500;
  const w = 380;
  const h = 470;
  return (
    <g>
      <path d={`M${x + w},${ACERA_F} l30,-12 l0,${-h + 12} l-30,0`} fill={pal.edificioOsc} />
      <rect x={x} y={ACERA_F - h} width={w} height={h} fill="#B79C8A" />
      <rect x={x - 10} y={ACERA_F - h - 16} width={w + 20} height={26} fill="#CDB4A0" />
      <path d={`M${x + 10},${ACERA_F - h + 10} L${x + w / 2},${ACERA_F - h - 60} L${x + w - 10},${ACERA_F - h + 10} Z`} fill="#CDB4A0" />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={x + 30 + i * 76} y={ACERA_F - h + 40} width={26} height={h - 60} fill="#D8C2AE" />
      ))}
      {Array.from({ length: 4 }).map((_, i) => (
        <rect key={i} x={x + 66 + i * 76} y={ACERA_F - h + 70} width={30} height={120} fill={pal.ventana} opacity={0.6} />
      ))}
      <rect x={x + 120} y={ACERA_F - 250} width={140} height={34} fill="#1E1A22" />
      <text x={x + 190} y={ACERA_F - 224} textAnchor="middle" fontFamily="Arial Black, sans-serif" fontSize={26} fill="#F2D6A0">
        BANCO
      </text>
      {/* portal profundo de piedra (fuera de la sombra) */}
      <rect x={x + 130} y={ACERA_F - 190} width={120} height={190} fill="#4A3C38" />
      <rect x={x + 142} y={ACERA_F - 176} width={96} height={176} fill="#231C1C" />
      <path d={`M${x + 130},${ACERA_F - 190} Q${x + 190},${ACERA_F - 240} ${x + 250},${ACERA_F - 190}`} fill="#CDB4A0" />
      {tu}
      {/* jamba delantera: el protagonista queda DENTRO del portal */}
      <rect x={x + 124} y={ACERA_F - 192} width={16} height={192} fill="#D8C2AE" />
      <rect x={x + 240} y={ACERA_F - 192} width={16} height={192} fill="#C2AA96" />
      <rect x={x - 10} y={ACERA_F - 8} width={w + 20} height={10} fill="#CDB4A0" />
      <Polvo t={e.rel} t0={6} x={x + 40} y={ACERA_F + 20} ancho={260} n={10} semilla={41} color="#C9A890" dur={90} />
    </g>
  );
};

const Autobus: React.FC<{ rel: number }> = ({ rel }) => {
  const k = rel < 0 ? 0 : Math.min(1, rel / 4);
  const x = 470;
  const y = 812;
  return (
    <g>
      <ellipse cx={x + 160} cy={y + 2} rx={170} ry={10} fill="#000" opacity={0.35} />
      <g transform={`translate(0,${y}) scale(1,${1 - 0.62 * k}) translate(0,${-y})`}>
        <path d={`M${x},${y - 18} L${x},${y - 120} Q${x},${y - 132} ${x + 14},${y - 132} L${x + 310},${y - 132} Q${x + 326},${y - 130} ${x + 328},${y - 110} L${x + 330},${y - 18} Z`} fill="#E6A33A" />
        <rect x={x} y={y - 60} width={330} height={10} fill="#C2341E" />
        {Array.from({ length: 7 }).map((_, i) => (
          <rect key={i} x={x + 18 + i * 42} y={y - 118} width={34} height={44} rx={3} fill="#24323E" />
        ))}
        <rect x={x + 300} y={y - 118} width={24} height={62} fill="#24323E" />
        {[x + 60, x + 260].map((wx) => (
          <g key={wx}>
            <circle cx={wx} cy={y - 16} r={18} fill="#121216" />
            <circle cx={wx} cy={y - 16} r={8} fill="#8A8A92" />
          </g>
        ))}
      </g>
      <Escombros t={rel} t0={1} x={x + 200} y={y - 60} suelo={y + 6} n={16} semilla={12} vidrio dispersion={160} tam={12} />
    </g>
  );
};

const Alcantarilla: React.FC = () => (
  <g>
    <ellipse cx={1010} cy={872} rx={46} ry={13} fill="#0C0A0E" />
    <ellipse cx={1078} cy={878} rx={40} ry={11} fill="#3A3640" stroke="#58525C" strokeWidth={3} />
    {[1050, 1120].map((x) => (
      <g key={x}>
        <path d={`M${x - 10},${862} l10,-34 l10,34 Z`} fill="#FF7A1A" />
        <rect x={x - 6} y={842} width={12} height={5} fill="#fff" />
      </g>
    ))}
  </g>
);

const escena = (e: Estado, tu: React.ReactNode) => {
  const { t, rel, foco } = e;
  const lift = alzada(rel);
  const sombraK = interp(lift, [0, 430], [1, 0.45]);
  const sombraO = interp(lift, [0, 430], [0.75, 0.22]);
  const impacto = rel >= 0;
  const vibra = impacto ? Math.max(0, 1 - rel / 30) : 0.15;
  const r1 = Math.max(0, rel);
  // coches aparcados a la izquierda: salen volando con la onda (rel 2…30) y caen
  const vuelo = (i: number) => {
    const d = Math.max(0, rel - 2 - i * 2);
    const y = Math.max(0, 16 * d - 0.9 * d * d);
    return { y, x: -d * (3.5 + i), g: -Math.min(d * 9, 160 + i * 40) * (y > 0 ? 1 : 0.9) };
  };
  const tuEn = (n: number) => (foco === n ? tu : null);
  return (
    <g>
      <Cielo pal={pal} id="r1" horizonte={ACERA_F} sol={[1650, 430, 54]} nubes={6} t={t} />
      <Skyline pal={pal} suelo={ACERA_F - 20} semilla={11} alto={1.3} />
      {/* edificios del fondo */}
      <Edificio pal={pal} x={-140} suelo={ACERA_F} w={300} h={430} semilla={2} toldo="#C2341E" letrero="CAFÉ" vibra={vibra} t={t} rotas={impacto ? 0.25 : 0} />
      <Edificio pal={pal} x={200} suelo={ACERA_F} w={260} h={520} semilla={3} color="#46384E" vibra={vibra} t={t} rotas={impacto ? 0.2 : 0} />
      <Edificio pal={pal} x={500} suelo={ACERA_F} w={340} h={380} semilla={4} toldo="#2E7A6A" letrero="FARMACIA" vibra={vibra} t={t} rotas={impacto ? 0.3 : 0} />
      <Edificio pal={pal} x={880} suelo={ACERA_F} w={260} h={560} semilla={5} color="#3E3046" vibra={vibra} t={t} rotas={impacto ? 0.35 : 0} />
      <Edificio pal={pal} x={1170} suelo={ACERA_F} w={300} h={420} semilla={6} toldo="#D8A030" vibra={vibra} t={t} />
      <Banco e={e} tu={tuEn(4)} />
      <Edificio pal={pal} x={1860} suelo={ACERA_F} w={260} h={500} semilla={7} vibra={vibra} t={t} />
      {/* vidrios que caen de las ventanas con el impacto */}
      {[300, 640, 980].map((x, i) => (
        <Escombros key={x} t={rel} t0={3 + i * 2} x={x} y={ACERA_F - 300} suelo={ACERA_F + 8} n={12} semilla={60 + i} vidrio dispersion={120} tam={10} />
      ))}
      {/* acera del fondo, farolas, árboles, semáforo */}
      <rect x={-800} y={ACERA_F} width={3600} height={CALZADA_F - ACERA_F} fill={pal.acera} />
      <rect x={-800} y={CALZADA_F - 8} width={3600} height={8} fill={mezclar(pal.acera, "#000000", 0.3)} />
      {[80, 420, 1470].map((x) => (
        <Farola key={x} x={x} suelo={ACERA_F + 30} h={250} encendida inclina={impacto ? Math.min(6, r1 * 0.6) * (x > 700 ? 1 : -1) : 0} luz={pal.ventana} />
      ))}
      <Arbol x={160} suelo={ACERA_F + 36} t={t} viento={0.6} color="#4A5A30" />
      <Arbol x={1900} suelo={ACERA_F + 36} t={t} viento={0.6} color="#4A5A30" />
      <Semaforo x={860} suelo={ACERA_F + 34} estado={Math.floor(t / 40) % 2 === 0 ? 0 : 1} />
      {/* calzada */}
      <rect x={-800} y={CALZADA_F} width={3600} height={CALZADA_C - CALZADA_F} fill={pal.suelo} />
      {Array.from({ length: 30 }).map((_, i) => (
        <rect key={i} x={-700 + i * 120} y={796} width={64} height={7} fill="#E8DCC0" opacity={0.75} />
      ))}
      {/* sombra del pie: LA PISTA (crece y se oscurece al bajar) */}
      <ellipse cx={PIE_X + 120} cy={PIE_Y - 6} rx={440 * sombraK} ry={110 * sombraK} fill="#14060C" opacity={sombraO} />
      <Grieta x={PIE_X + 130} y={PIE_Y + 4} p={impacto ? Math.min(1, r1 / 6) : 0} escala={1.9} semilla={5} />
      <Pasarela rel={rel} tu={tuEn(3)} />
      <Autobus rel={rel} />
      {tuEn(1)}
      {/* el kaiju: cuerpo en lo alto (se ve al bajar la cámara) y el pie que cae */}
      <Kaiju
        x={PIE_X + 40 * ESC}
        y={PIE_Y}
        escala={ESC}
        id="k1"
        luz={pal.luz}
        sinSombra
        pose={{ t, pieCerca: [-40, -lift], pieLejos: [-640, 0], colaAlza: 1, inclin: -4, cabeza: 14 + Math.sin(t / 30) * 8, boca: interp(t, [8, 22, 60, 80], [0, 1, 1, 0.1]), hundido: impacto }}
      />
      {/* tráfico que huye por el carril lejano (antes del impacto) */}
      {!impacto ? (
        <>
          <Coche x={1500 - ((t * 9) % 2600)} suelo={760} color="#2E6FB8" faros />
          <Coche x={2300 - ((t * 7 + 900) % 2600)} suelo={760} color="#F2C230" taxi faros />
        </>
      ) : null}
      <Alcantarilla />
      {tuEn(2)}
      {/* coches aparcados en la acera cercana (izquierda) */}
      {[
        [380, "#9A2A2A", false],
        [140, "#F2C230", true],
        [-100, "#4A6A8A", false],
      ].map(([x, c, taxi], i) => {
        const v = vuelo(i);
        return <Coche key={i} x={(x as number) + v.x} suelo={CALZADA_C - 4} color={c as string} taxi={taxi as boolean} mira={-1} salto={v.y} giro={v.g} alarma={impacto ? 6 : -1} t={rel} />;
      })}
      {tuEn(5)}
      {/* polvo del impacto */}
      <Polvo t={rel} t0={0} x={PIE_X + 140} y={PIE_Y} ancho={900} n={26} semilla={3} color="#C9A890" dur={150} />
      <Escombros t={rel} t0={0} x={PIE_X + 140} y={PIE_Y - 30} suelo={PIE_Y + 40} n={22} semilla={8} color="#5A5058" dispersion={260} tam={20} />
      {/* acera cercana */}
      <rect x={-800} y={CALZADA_C} width={3600} height={300} fill={mezclar(pal.acera, "#FFFFFF", 0.05)} />
      <rect x={-800} y={CALZADA_C} width={3600} height={10} fill={mezclar(pal.acera, "#000000", 0.25)} />
      {Array.from({ length: 30 }).map((_, i) => (
        <line key={i} x1={-700 + i * 110} y1={CALZADA_C + 10} x2={-760 + i * 110} y2={1080} stroke="#000" opacity={0.08} strokeWidth={3} />
      ))}
      {/* multitud que huye (antes de elegir) */}
      {foco === null ? <Multitud t={t} n={12} x0={-300} x1={2200} suelo={CALZADA_C + 40} dir={-1} semilla={9} escala={0.55} vel={7} prof={60} /> : null}
      {foco === null ? tu : null}
      <Pajaros t={rel} t0={-30} x={1300} y={240} n={14} dir={1} />
      <Pajaros t={t} t0={4} x={400} y={300} n={8} dir={-1} semilla={9} />
      <Papeles t={t} n={10} y0={600} y1={1000} viento={impacto ? 9 : 3} />
      {/* luz cálida de atardecer */}
      <rect x={-800} y={-1600} width={3600} height={2800} fill={pal.niebla} />
    </g>
  );
};

export const cfgR1: CfgRonda = {
  ronda: 1,
  dificultad: "FÁCIL",
  opciones: [
    { n: 1, etiqueta: "Autobús", lugar: "El autobús", motivo: "Queda justo bajo el pie", palabra: "autobús", pin: [640, 560, 640, 690], foco: [650, 730, 1.9], tu: [610, 812] },
    { n: 2, etiqueta: "Alcantarilla", lugar: "La alcantarilla", motivo: "Está dentro de la sombra", palabra: "alcantarilla", pin: [1010, 960, 1010, 878], foco: [960, 800, 2.1], tu: [1010, 874] },
    { n: 3, etiqueta: "Pasarela", lugar: "La pasarela", motivo: "Se derrumba con el golpe", palabra: "pasarela", pin: [1220, 330, 1220, 470], foco: [1200, 560, 1.8], tu: [1180, 494] },
    { n: 4, etiqueta: "Portal del banco", lugar: "Portal del banco", motivo: "Fuera de la sombra", palabra: "cuatro", pin: [1690, 330, 1690, 450], foco: [1680, 560, 2.0], tu: [1690, 636] },
    { n: 5, etiqueta: "Correr atrás", lugar: "Correr hacia atrás", motivo: "Los coches salen volando", palabra: "correr", pin: [260, 990, 300, 920], foco: [330, 820, 1.8], tu: [300, 960] },
  ],
  orden: [1, 2, 3, 5, 4],
  valida: 4,
  palabraValida: "cuatro",
  razon: "El portal quedó fuera de la sombra y sus muros de piedra aguantan.",
  aciertosPrevios: 0,
  lead: 40,
  vel: 0.45,
  escalaTu: 0.3,
  inicioTu: (e) => ({ x: 1480 - Math.max(0, 1 - e.t / 60) * 300, y: 990, mira: -1, s: e.t * 3, correr: e.t < 60, vista: e.t < 60 ? "perfil" : "frente" }),
  camara: (e) => {
    // de arriba (el cuerpo del kaiju) a la avenida
    const p = interp(e.t, [0, 26, 80], [0, 0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (x) => x * x * (3 - 2 * x) });
    return { cx: 960, cy: -640 + p * 1180, z: 1 };
  },
  sacudida: (e) => sacudidas(e.rel, [0], 26, 22),
  escena,
  gancho: "La siguiente… fíjate en lo que suena.",
  sonidos: (info) => (
    <>
      <Efecto archivo="rugido" en={6} vol={0.75} dur={130} />
      <Efecto archivo="ciudad" en={0} vol={0.35} dur={info.cuenta} />
      <Efecto archivo="gritos" en={30} vol={0.28} dur={info.cuenta - 30} />
      <Efecto archivo="viento" en={0} vol={0.25} dur={info.fin} />
      {info.clave.map((c, k) => (
        <React.Fragment key={k}>
          <Efecto archivo="pisada" en={c} vol={0.95} velocidad={0.85} />
          <Efecto archivo="vidrio" en={c + 4} vol={0.45} />
          <Efecto archivo="alarma-coche" en={c + 14} vol={0.25} dur={Math.min(120, (info.ventanas[k]?.hasta ?? c + 120) - c - 14)} />
        </React.Fragment>
      ))}
      <Efecto archivo="metal" en={info.clave[0] + 2} vol={0.5} />
      <Efecto archivo="derrumbe" en={info.clave[2] + 6} vol={0.6} />
    </>
  ),
};

export const Ronda1: React.FC = () => <RondaBase cfg={cfgR1} />;
