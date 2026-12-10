/**
 * RONDA 1 — LA PISADA (fácil, una pista) · respuesta 2: la mediana.
 * Atardecer. La cámara baja desde el cuerpo del kaiju hasta la avenida.
 * PISTA: la sombra del pie que va a caer NO está quieta: cuando se nombran las
 * opciones está sobre la mediana, pero se desliza hacia el portal de piedra
 * (el pie avanza en la zancada). Donde termina, cae el pie.
 * TRAMPA lógica: el portal de piedra (parece lo más sólido).
 * Cada opción: ventaja visible + riesgo escondido
 *   1 parada del bus — techo / es de cristal (ya agrietado) y la onda lo revienta
 *   2 mediana — al aire libre / la sombra está encima… por ahora (✓)
 *   3 portal de piedra — muros gruesos / es donde termina la sombra
 *   4 dentro del coche — techo de metal / queda bajo los dedos del pie
 *   5 correr hacia delante — te alejas de la sombra / corres hacia donde va a pisar
 */
import React from "react";
import { Gentio, Humano, ROPAS } from "./Gente";
import { Efecto } from "./Hud";
import { Kaiju } from "./Kaiju";
import { Arbol, Cielo, Coche, Edificio, Escombros, Farola, Grieta, Pajaros, Papeles, Polvo, Semaforo, Skyline } from "./Mundo";
import { CfgRonda, Estado, RondaBase } from "./Ronda";
import { PAL, interp, mezclar, sacudidas } from "./estilo";

const pal = PAL[1];
const ACERA_F = 650; // fachada / acera del fondo
const CALZADA_F = 690;
const CALZADA_C = 905;
const SUELO_K = 760; // profundidad a la que pisa el kaiju (centro de la calzada)
const MEDIANA = 805;
const ESC = 2.2;
const KX = 600;
const PISA_X = 1330; // donde cae la bola del pie
const APOYO_X = -10; // pie de apoyo (clavado a la izquierda)

/** x de la bola del pie en el aire (avanza en la zancada) y su altura. */
const pieX = (rel: number) => (rel >= 0 ? PISA_X : PISA_X - 830 * Math.pow(Math.min(1, -rel / 520), 0.85));
const alzada = (rel: number) => (rel >= 0 ? 0 : Math.min(430, 20 + Math.pow(-rel, 0.9) * 1.7));

const Parada: React.FC<{ rel: number; tu: React.ReactNode | null }> = ({ rel, tu }) => {
  const x = 300;
  const w = 230;
  const y = ACERA_F + 18;
  const rota = rel >= 3;
  return (
    <g>
      <ellipse cx={x + w / 2} cy={y + 2} rx={w * 0.6} ry={7} fill="#000" opacity={0.3} />
      {/* banco y anuncio */}
      <rect x={x + 30} y={y - 46} width={120} height={10} fill="#5A4A44" />
      <rect x={x + 36} y={y - 36} width={8} height={36} fill="#3A302C" />
      <rect x={x + 136} y={y - 36} width={8} height={36} fill="#3A302C" />
      {tu}
      {/* cristales (ya agrietados por las pisadas anteriores) */}
      {!rota ? (
        <g>
          <rect x={x + 6} y={y - 160} width={w - 12} height={150} fill="#BFE6F2" opacity={0.28} />
          {[0, 1, 2].map((i) => (
            <rect key={i} x={x + 8 + i * 72} y={y - 158} width={70} height={146} fill="none" stroke="#E8F6FA" strokeWidth={2} opacity={0.6} />
          ))}
          <g stroke="#FFFFFF" strokeWidth={1.8} fill="none" opacity={0.85}>
            <path d={`M${x + 60},${y - 110} l-18,-22 M${x + 60},${y - 110} l22,-14 M${x + 60},${y - 110} l6,30 l-10,24 M${x + 60},${y - 110} l-24,12`} />
            <path d={`M${x + 170},${y - 70} l14,-26 M${x + 170},${y - 70} l-20,-8 M${x + 170},${y - 70} l8,24`} />
          </g>
        </g>
      ) : null}
      <rect x={x} y={y - 172} width={w} height={14} fill="#3A4E5E" />
      <rect x={x} y={y - 172} width={8} height={172} fill="#3A4E5E" />
      <rect x={x + w - 8} y={y - 172} width={8} height={172} fill="#3A4E5E" />
      <rect x={x + w - 60} y={y - 210} width={46} height={40} rx={4} fill="#2E6FB8" />
      <text x={x + w - 37} y={y - 182} textAnchor="middle" fontFamily="Arial Black, sans-serif" fontSize={22} fill="#fff">
        BUS
      </text>
      <Escombros t={rel} t0={3} x={x + w / 2} y={y - 90} suelo={y + 6} n={34} semilla={14} vidrio dispersion={170} tam={14} />
    </g>
  );
};

/** Edificio antiguo con el portal de piedra (fachada que se derrumba si cae el pie delante). */
const Portal: React.FC<{ rel: number; tu: React.ReactNode | null; vibra: number; t: number }> = ({ rel, tu, vibra, t }) => {
  const x = 1180;
  const w = 300;
  const h = 470;
  const dx = vibra * Math.sin(t * 2.3) * 3;
  const cae = rel >= 3;
  const pila = interp(rel, [6, 22], [0, 1]);
  return (
    <g transform={`translate(${dx},0)`}>
      <path d={`M${x + w},${ACERA_F} l30,-12 l0,${-h + 12} l-30,0`} fill={pal.edificioOsc} />
      <rect x={x} y={ACERA_F - h} width={w} height={h} fill="#9E8474" />
      <rect x={x - 10} y={ACERA_F - h - 16} width={w + 20} height={26} fill="#B89C88" />
      {Array.from({ length: 6 }).map((_, i) => (
        <rect key={i} x={x + 22 + (i % 3) * 96} y={ACERA_F - h + 40 + Math.floor(i / 3) * 110} width={52} height={74} fill={pal.ventana} opacity={0.55} />
      ))}
      {/* sillares */}
      {Array.from({ length: 9 }).map((_, i) => (
        <line key={i} x1={x} y1={ACERA_F - 30 - i * 26} x2={x + w} y2={ACERA_F - 30 - i * 26} stroke="#7E6658" strokeWidth={2} opacity={0.5} />
      ))}
      {/* portal profundo */}
      <rect x={x + 70} y={ACERA_F - 220} width={160} height={220} fill="#4A3C38" />
      <rect x={x + 84} y={ACERA_F - 204} width={132} height={204} fill="#221A1A" />
      <path d={`M${x + 66},${ACERA_F - 220} Q${x + 150},${ACERA_F - 290} ${x + 234},${ACERA_F - 220} Z`} fill="#C8AE98" />
      {tu}
      <rect x={x + 62} y={ACERA_F - 222} width={22} height={222} fill="#C8AE98" />
      <rect x={x + 216} y={ACERA_F - 222} width={22} height={222} fill="#B49A86" />
      {/* la fachada de encima del portal se viene abajo */}
      {cae ? (
        <g>
          <Escombros t={rel} t0={3} x={x + 150} y={ACERA_F - 330} suelo={ACERA_F + 4} n={26} semilla={91} color="#9E8474" dispersion={140} tam={34} />
          <path d={`M${x + 40},${ACERA_F} l30,${-120 * pila} l60,${-40 * pila} l50,${-110 * pila} l60,${60 * pila} l40,${-30 * pila} l20,${80 * pila} l10,${60 * pila} Z`} fill="#7E6658" />
        </g>
      ) : null}
    </g>
  );
};

const Mediana: React.FC<{ t: number; tu: React.ReactNode | null }> = ({ t, tu }) => (
  <g>
    <rect x={560} y={MEDIANA - 14} width={480} height={16} fill="#A89A8C" />
    <rect x={560} y={MEDIANA - 18} width={480} height={5} fill="#C8BAAC" />
    {tu}
    {[620, 930].map((x, i) => (
      <g key={x}>
        <ellipse cx={x + 40} cy={MEDIANA + 2} rx={56} ry={6} fill="#000" opacity={0.3} />
        <path d={`M${x},${MEDIANA - 2} L${x + 6},${MEDIANA - 46} L${x + 74},${MEDIANA - 46} L${x + 80},${MEDIANA - 2} Z`} fill="#8E8078" />
        <rect x={x - 2} y={MEDIANA - 52} width={84} height={8} fill="#A89A8C" />
        {[0, 1, 2, 3].map((k) => (
          <circle key={k} cx={x + 14 + k * 17} cy={MEDIANA - 60 - (k % 2) * 6 + Math.sin(t / 9 + k + i) * 1.5} r={13} fill={k % 2 ? "#4E6A34" : "#5E7A3C"} />
        ))}
      </g>
    ))}
  </g>
);

const escena = (e: Estado, tu: React.ReactNode) => {
  const { t, rel, foco } = e;
  const px = pieX(rel);
  const lift = alzada(rel);
  const sombraK = interp(lift, [0, 430], [1, 0.5]);
  const sombraO = interp(lift, [0, 430], [0.8, 0.3]);
  const impacto = rel >= 0;
  const r1 = Math.max(0, rel);
  const vibra = impacto ? Math.max(0, 1 - rel / 30) : 0.12;
  const tuEn = (n: number) => (foco === n ? tu : null);
  const aplasta = interp(rel, [-2, 3], [0, 1]);
  return (
    <g>
      <Cielo pal={pal} id="r1" horizonte={ACERA_F} sol={[1700, 420, 54]} nubes={6} t={t} />
      <Skyline pal={pal} suelo={ACERA_F - 20} semilla={11} alto={1.3} />
      <Edificio pal={pal} x={-140} suelo={ACERA_F} w={260} h={430} semilla={2} toldo="#C2341E" letrero="CAFÉ" vibra={vibra} t={t} rotas={impacto ? 0.3 : 0.05} />
      <Edificio pal={pal} x={160} suelo={ACERA_F} w={330} h={520} semilla={3} color="#46384E" vibra={vibra} t={t} rotas={impacto ? 0.3 : 0.05} />
      <Edificio pal={pal} x={540} suelo={ACERA_F} w={300} h={380} semilla={4} toldo="#2E7A6A" letrero="FARMACIA" vibra={vibra} t={t} rotas={impacto ? 0.3 : 0} />
      <Edificio pal={pal} x={870} suelo={ACERA_F} w={280} h={560} semilla={5} color="#3E3046" vibra={vibra} t={t} rotas={impacto ? 0.35 : 0} />
      <Portal rel={rel} tu={tuEn(3)} vibra={vibra} t={t} />
      <Edificio pal={pal} x={1520} suelo={ACERA_F} w={300} h={500} semilla={7} toldo="#D8A030" vibra={vibra} t={t} rotas={impacto ? 0.3 : 0} />
      <Edificio pal={pal} x={1850} suelo={ACERA_F} w={260} h={420} semilla={8} vibra={vibra} t={t} />
      {[640, 980, 1640].map((x, i) => (
        <Escombros key={x} t={rel} t0={3 + i * 2} x={x} y={ACERA_F - 300} suelo={ACERA_F + 8} n={10} semilla={60 + i} vidrio dispersion={110} tam={10} />
      ))}
      {/* acera del fondo */}
      <rect x={-800} y={ACERA_F} width={3600} height={CALZADA_F - ACERA_F} fill={pal.acera} />
      <rect x={-800} y={CALZADA_F - 8} width={3600} height={8} fill={mezclar(pal.acera, "#000000", 0.3)} />
      {[120, 1100, 1780].map((x, i) => (
        <Farola key={x} x={x} suelo={ACERA_F + 30} h={250} encendida={Math.sin(t / 3 + i * 7) > -0.92} inclina={impacto ? Math.min(6, r1 * 0.6) * (x > PISA_X ? 1 : -1) : 0} luz={pal.ventana} />
      ))}
      <Arbol x={1010} suelo={ACERA_F + 36} t={t} viento={0.7} color="#4A5A30" />
      <Semaforo x={560} suelo={ACERA_F + 34} estado={Math.floor(t / 50) % 3} />
      <Parada rel={rel} tu={tuEn(1)} />
      {/* gente en la acera del fondo que mira hacia arriba y señala */}
      {foco === null ? (
        <g>
          <Humano x={1020} y={ACERA_F + 26} escala={0.42} mira={-1} ropa={ROPAS[5]} accion="señalar" s={t} gesto="miedo" />
          <Humano x={1560} y={ACERA_F + 24} escala={0.42} mira={-1} ropa={ROPAS[3]} accion="mirar" s={t + 20} gesto="sorpresa" />
        </g>
      ) : null}
      {/* calzada */}
      <rect x={-800} y={CALZADA_F} width={3600} height={CALZADA_C - CALZADA_F} fill={pal.suelo} />
      {Array.from({ length: 30 }).map((_, i) => (
        <rect key={i} x={-700 + i * 120} y={742} width={64} height={6} fill="#E8DCC0" opacity={0.6} />
      ))}
      {Array.from({ length: 30 }).map((_, i) => (
        <rect key={i} x={-700 + i * 120} y={862} width={64} height={6} fill="#E8DCC0" opacity={0.6} />
      ))}
      {/* coche que frena en el carril lejano (marcas de frenada) */}
      {!impacto ? (
        <g>
          <path d={`M${2300 - Math.min(t, 60) * 8 + 70},738 L${2300 - Math.min(t, 60) * 8 + 300},738`} stroke="#1A1416" strokeWidth={4} opacity={interp(t, [30, 60], [0, 0.5])} />
          <Coche x={2300 - Math.min(t, 60) * 8} suelo={738} color="#2E6FB8" mira={-1} faros />
        </g>
      ) : null}
      {/* SOMBRA del pie: LA PISTA (se desliza hacia el portal y crece) */}
      <ellipse cx={px + 90} cy={SUELO_K - 6} rx={360 * sombraK} ry={104 * sombraK} fill="#14060C" opacity={sombraO} />
      <Grieta x={px + 120} y={SUELO_K + 4} p={impacto ? Math.min(1, r1 / 6) : 0} escala={2} semilla={5} />
      {/* coche aparcado bajo los dedos (opción 4) */}
      <g transform={`translate(0,${SUELO_K + 12}) scale(1,${1 - 0.6 * aplasta}) translate(0,${-(SUELO_K + 12)})`}>
        <Coche x={1580} suelo={SUELO_K + 12} color="#9A2A2A" escala={1.15} alarma={impacto ? 0 : -1} t={rel} />
        <clipPath id="r1-ventana">
          <path transform={`translate(1580,${SUELO_K + 12}) scale(1.15)`} d="M-20,-62 L-6,-66 L22,-66 Q30,-66 36,-58 L44,-48 L-30,-48 Z" />
        </clipPath>
        <g clipPath="url(#r1-ventana)">{tuEn(4)}</g>
      </g>
      {/* sombra de contacto del pie de apoyo */}
      <ellipse cx={APOYO_X + 60} cy={SUELO_K + 6} rx={260} ry={26} fill="#000" opacity={0.45} />
      {/* el kaiju: el pie de apoyo clavado a la izquierda y el que cae */}
      <Kaiju
        x={KX}
        y={SUELO_K}
        escala={ESC}
        id="k1"
        luz={pal.luz}
        sinSombra
        pose={{
          t,
          cadera: [0, -440],
          pieCerca: [(px - KX) / ESC, -lift],
          pieLejos: [(APOYO_X - KX) / ESC, 0],
          colaAlza: 1,
          inclin: interp(rel, [-500, 0], [-6, 4]),
          cabeza: 14 + Math.sin(t / 30) * 8,
          boca: interp(t, [8, 22, 60, 80], [0, 1, 1, 0.1]),
          hundido: true,
        }}
      />
      <Mediana t={t} tu={tuEn(2)} />
      {/* taxi que frena en el carril cercano */}
      <Coche x={-420 + Math.min(t, 50) * 10 + (impacto ? 0 : 0)} suelo={890} color="#F2C230" taxi faros={!impacto} salto={impacto ? Math.max(0, 14 * r1 - r1 * r1) : 0} />
      {/* flecha de "correr hacia delante" pintada como guía */}
      {foco === null ? <path d="M1060,878 L1290,878 M1270,866 L1292,878 L1270,890" stroke="#FFF8EE" strokeWidth={4} strokeDasharray="12 8" fill="none" opacity={0.7} /> : null}
      {foco === null ? tu : null}
      {tuEn(5)}
      {/* polvo y escombros del impacto */}
      <Polvo t={rel} t0={0} x={PISA_X + 120} y={SUELO_K} ancho={900} n={26} semilla={3} color="#C9A890" dur={150} />
      <Escombros t={rel} t0={0} x={PISA_X + 140} y={SUELO_K - 30} suelo={SUELO_K + 40} n={22} semilla={8} color="#5A5058" dispersion={300} tam={20} />
      {/* acera cercana con gente que huye */}
      <rect x={-800} y={CALZADA_C} width={3600} height={300} fill={mezclar(pal.acera, "#FFFFFF", 0.05)} />
      <rect x={-800} y={CALZADA_C} width={3600} height={10} fill={mezclar(pal.acera, "#000000", 0.25)} />
      {Array.from({ length: 30 }).map((_, i) => (
        <line key={i} x1={-700 + i * 110} y1={CALZADA_C + 10} x2={-760 + i * 110} y2={1080} stroke="#000" opacity={0.08} strokeWidth={3} />
      ))}
      {foco === null ? <Gentio t={t} n={7} x0={-300} x1={2200} suelo={CALZADA_C + 34} dir={-1} semilla={9} escala={0.46} vel={6} prof={26} /> : null}
      <Pajaros t={rel} t0={-30} x={1300} y={240} n={14} dir={1} />
      <Pajaros t={t} t0={4} x={400} y={300} n={8} dir={-1} semilla={9} />
      <Papeles t={t} n={10} y0={600} y1={960} viento={impacto ? 9 : 3} />
      <rect x={-800} y={-1600} width={3600} height={2800} fill={pal.niebla} />
    </g>
  );
};

export const cfgR1: CfgRonda = {
  ronda: 1,
  dificultad: "FÁCIL",
  opciones: [
    { n: 1, etiqueta: "Parada del bus", lugar: "La parada del bus", motivo: "Es de cristal: el golpe la revienta", palabra: "parada", pin: [415, 410, 415, 490], foco: [420, 600, 2.0], tu: [400, ACERA_F + 14], pose: "cubrirse", disuelve: 3 },
    { n: 2, etiqueta: "La mediana", lugar: "La mediana", motivo: "", palabra: "dos", pin: [560, 900, 700, MEDIANA - 4], foco: [800, 720, 2.0], tu: [780, MEDIANA - 2], pose: "cubrirse", celebra: 40 },
    { n: 3, etiqueta: "Portal de piedra", lugar: "El portal de piedra", motivo: "La sombra terminó justo encima", palabra: "portal", pin: [1330, 330, 1330, 420], foco: [1330, 540, 1.9], tu: [1330, ACERA_F - 2], pose: "agachado", disuelve: 2 },
    { n: 4, etiqueta: "Dentro del coche", lugar: "Dentro del coche", motivo: "Queda bajo los dedos del pie", palabra: "coche", pin: [1740, 560, 1650, 690], foco: [1560, 700, 2.0], tu: [1588, SUELO_K + 4], pose: "sentado", mira: 1, disuelve: -2, marca: [1600, SUELO_K - 40] },
    {
      n: 5,
      etiqueta: "Correr hacia delante",
      lugar: "Correr hacia delante",
      motivo: "Corres hacia donde va a pisar",
      palabra: "correr",
      pin: [1150, 790, 1180, 872],
      foco: [1250, 760, 1.6],
      ver: [1150, 800, 1.6],
      tu: [1500, 880],
      disuelve: -4,
      mov: (rel) => {
        const x = interp(rel, [-70, -4], [1000, 1480]);
        return { x, y: 885, accion: "correr", s: x / 0.42, mira: 1 };
      },
    },
  ],
  orden: [3, 4, 5, 1, 2],
  valida: 2,
  palabraValida: "dos",
  razon: "La sombra se iba hacia el portal: la mediana quedó fuera.",
  aciertosPrevios: 0,
  lead: 70,
  vel: 0.5,
  escalaTu: 0.44,
  inicioTu: (e) => ({ x: 1000, y: 885, mira: -1, s: e.t, accion: e.t < 70 ? "señalar" : "mirar" }),
  camara: (e) => {
    const p = interp(e.t, [0, 26, 80], [0, 0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (x) => x * x * (3 - 2 * x) });
    return { cx: 960, cy: -640 + p * 1180, z: 1 };
  },
  sacudida: (e) => sacudidas(e.rel, [0], 26, 22),
  escena,
  gancho: "La siguiente parece fácil. No lo es.",
  sonidos: (info) => (
    <>
      <Efecto archivo="rugido" en={6} vol={0.75} dur={130} />
      <Efecto archivo="ciudad" en={0} vol={0.35} dur={info.cuenta} />
      <Efecto archivo="gritos" en={30} vol={0.28} dur={info.cuenta - 30} />
      <Efecto archivo="viento" en={0} vol={0.25} dur={info.fin} />
      <Efecto archivo="vidrio-tension" en={info.cue("opciones", "parada")} vol={0.3} />
      {info.clave.map((c, k) => (
        <React.Fragment key={k}>
          <Efecto archivo="pisada" en={c} vol={0.95} velocidad={0.85} />
          <Efecto archivo="vidrio" en={c + 4} vol={0.45} />
        </React.Fragment>
      ))}
      <Efecto archivo="derrumbe" en={info.clave[0] + 4} vol={0.6} />
      <Efecto archivo="metal" en={info.clave[1] + 1} vol={0.55} />
      <Efecto archivo="cristal" en={info.clave[3] + 3} vol={0.6} />
      <Efecto archivo="alivio" en={info.enRel(4, 40)} vol={0.35} />
    </>
  ),
};

export const Ronda1: React.FC = () => <RondaBase cfg={cfgR1} />;
