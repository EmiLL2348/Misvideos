/**
 * Escenario del Short vertical: la ciudad de noche de la ronda 3, recompuesta para 9:16.
 * Capas FIJAS (de atrás adelante, con parallax por capa):
 *   cielo (0,15) → skyline (0,45) → edificios (0,8) → mundo (1): kaiju, puente, calle,
 *   camión, contenedor, coche con alarma, TÚ → luz/reflejos/partículas → primer plano (1,3)
 * Sombras de contacto en todo lo que pisa el suelo. Nada se cruza con el kaiju: está en su
 * plaza (x < CANAL0) y el resto del escenario empieza a la derecha del canal.
 */
import React from "react";
import { Humano, ROPAS } from "../kaiju/Gente";
import { Kaiju, PoseK, bocaK } from "../kaiju/Kaiju";
import { Cielo, Coche, Edificio, Escombros, Farola, Fuego, Neon, Skyline } from "../kaiju/Mundo";
import { PAL, azar, interp, mezclar } from "../kaiju/estilo";

export const pal = PAL[3];
export const SUELO = 1000; // tablero del puente / acera
export const GR = SUELO + 70; // carril donde se apoyan camión, contenedor y coche
export const KX = 120;
export const KESC = 0.95;
export const CANAL0 = 300;
export const CANAL1 = 700;
export const REPISA = SUELO + 150; // pasarela bajo el puente
export const ALARMA: [number, number] = [1420, GR];
export const CAMION_X = 760; // inicio de la cisterna (ancho ≈ 290)
export const CONT_X = 1100; // contenedor (ancho 190)

export type Cam = { wx: number; wy: number; z: number; sx: number; sy: number };
export const camT = (c: Cam, p = 1) => {
  // parallax: la capa se mueve una fracción p del desplazamiento y del zoom
  const z = 1 + (c.z - 1) * p;
  const wx = 540 + (c.wx - 540) * p;
  const wy = 960 + (c.wy - 960) * p;
  return `translate(${c.sx.toFixed(1)},${c.sy.toFixed(1)}) scale(${z.toFixed(4)}) translate(${(-wx).toFixed(1)},${(-wy).toFixed(1)})`;
};

export type EstadoS = {
  t: number; // tiempo de ambiente (fotogramas)
  rel: number; // fotogramas relativos al disparo (0 = sale la ola)
  foco: number | null; // opción en la que está TÚ (null: aún no eligió)
  giro: number; // 0 mira al puente · 1 mira a la alarma
  carga: number; // 0..1 el lomo se enciende de la cola a la cabeza
  bocaFuego: number; // 0..1 llamas que asoman por la boca (cuenta atrás)
  alarma: boolean;
  oscuro?: number; // 0..1 oscurece la escena (llamada final)
};

export const poseS = (e: EstadoS): PoseK => {
  const busca = Math.sin(e.t / 26) * 4 * (1 - e.giro);
  const ataque = interp(e.rel, [-4, 2, 40, 60], [0, 1, 1, 0]);
  const resp = Math.sin(e.t / 14) * 3;
  return {
    t: e.t,
    inclin: 6 + e.giro * 2 + resp * 0.3,
    cabeza: 58 - e.giro * 46 + busca - ataque * 4,
    giro: e.giro * 0.2,
    boca: Math.max(0.12 + e.bocaFuego * 0.6, ataque, interp(e.rel, [-50, -8], [0, 0.85])),
    carga: e.rel > 60 ? interp(e.rel, [60, 120], [1, 0.25]) : e.carga,
    ataque,
    brazoCerca: -20 + Math.sin(e.t / 30) * 6,
    brazoLejos: -8 + Math.sin(e.t / 34 + 1) * 5,
    pieCerca: [110, 0],
    pieLejos: [-90, 0],
    hundido: true,
  };
};

export const bocaMundo = (e: EstadoS): [number, number] => {
  const b = bocaK(poseS(e));
  return [KX + b[0] * KESC, SUELO + b[1] * KESC];
};

/** Brasas que suben con vaivén (deterministas). */
export const Brasas: React.FC<{ t: number; n: number; x0: number; x1: number; y0: number; alto: number; semilla: number; fuerza: number; tam?: number }> = ({ t, n, x0, x1, y0, alto, semilla, fuerza, tam = 1 }) => {
  if (fuerza <= 0) return null;
  const r = azar(semilla);
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const bx = x0 + r() * (x1 - x0);
        const vel = 0.5 + r() * 0.9;
        const fase = r();
        const k = (((t * vel) / alto) * 3 + fase) % 1;
        const x = bx + Math.sin(t / (14 + r() * 10) + i) * 26 + k * 40;
        const y = y0 - k * alto;
        const o = Math.sin(k * Math.PI) * fuerza;
        const s = (1.6 + r() * 2.6) * tam;
        return (
          <g key={i} opacity={o}>
            <circle cx={x} cy={y} r={s * 3.2} fill="#FF7418" opacity={0.22} />
            <circle cx={x} cy={y} r={s} fill={i % 3 ? "#FFB040" : "#FFE9A6"} />
          </g>
        );
      })}
    </g>
  );
};

/** Ceniza gris que cae girando. */
export const Ceniza: React.FC<{ t: number; n: number; x0: number; x1: number; y0: number; y1: number; semilla: number; fuerza: number }> = ({ t, n, x0, x1, y0, y1, semilla, fuerza }) => {
  if (fuerza <= 0) return null;
  const r = azar(semilla);
  return (
    <g opacity={fuerza}>
      {Array.from({ length: n }).map((_, i) => {
        const bx = x0 + r() * (x1 - x0);
        const vel = 0.6 + r() * 0.8;
        const k = (((t * vel) / (y1 - y0)) * 2.2 + r()) % 1;
        const x = bx + Math.sin(t / 22 + i * 1.7) * 30;
        const y = y0 + k * (y1 - y0);
        const s = 2 + r() * 3;
        return <rect key={i} x={x} y={y} width={s} height={s * 0.7} fill={i % 2 ? "#9A9298" : "#6E666C"} opacity={0.8} transform={`rotate(${t * 3 + i * 40} ${x} ${y})`} />;
      })}
    </g>
  );
};

/** Humo con volumen: bolas difuminadas, oscuras arriba y teñidas de fuego abajo. */
export const HumoVol: React.FC<{ x: number; y: number; t: number; t0: number; n: number; semilla: number; escala?: number; fuerza?: number }> = ({ x, y, t, t0, n, semilla, escala = 1, fuerza = 1 }) => {
  const d = t - t0;
  if (d < 0) return null;
  const r = azar(semilla);
  return (
    <g filter="url(#ks-humo)">
      {Array.from({ length: n }).map((_, i) => {
        const fase = ((d * (0.35 + r() * 0.3) + r() * 200) % 200) / 200;
        const px = x + (r() * 2 - 1) * 50 * escala + fase * 120 * escala;
        const py = y - fase * 620 * escala;
        const rad = (40 + fase * 150) * escala;
        const o = 0.62 * (1 - fase) * Math.min(1, d / 16) * fuerza;
        return <circle key={i} cx={px} cy={py} r={rad} fill={fase < 0.25 ? "#5A3426" : "#2A2630"} opacity={o} />;
      })}
    </g>
  );
};

/** Haz de calor de la boca a la alarma y ola que corre a ras de calle (y sobre el tablero). */
const Ataque: React.FC<{ e: EstadoS; boca: [number, number] }> = ({ e, boca }) => {
  const a = interp(e.rel, [-4, 2, 36, 56], [0, 1, 1, 0]);
  const ola = interp(e.rel, [0, 22], [0, 1]);
  const R = 120 + ola * 1250;
  const x1 = Math.min(2400, ALARMA[0] + R);
  const xc = Math.max(CANAL1 - 10, ALARMA[0] - R);
  const xp = Math.max(CANAL0 - 20, ALARMA[0] - R);
  const fuerza = interp(e.rel, [0, 6, 50, 80], [0, 1, 1, 0]);
  if (a <= 0 && fuerza <= 0) return null;
  const temblor = Math.sin(e.t * 2.1) * 8;
  return (
    <g>
      <defs>
        <linearGradient id="ks-haz" x1={boca[0]} y1={boca[1]} x2={ALARMA[0]} y2={ALARMA[1]} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFF4C8" />
          <stop offset="0.5" stopColor="#FFB040" />
          <stop offset="1" stopColor="#FF5A10" />
        </linearGradient>
      </defs>
      {a > 0 ? (
        <g opacity={a}>
          <path d={`M${boca[0]},${boca[1] - 14} L${ALARMA[0] + 40},${ALARMA[1] - 130 + temblor} L${ALARMA[0] + 40},${ALARMA[1] + 10} L${boca[0]},${boca[1] + 24} Z`} fill="url(#ks-haz)" filter="url(#ks-bl)" opacity={0.9} />
          <path d={`M${boca[0]},${boca[1]} L${ALARMA[0]},${ALARMA[1] - 55} L${ALARMA[0]},${ALARMA[1] - 10} Z`} fill="#FFF4C8" opacity={0.85} filter="url(#ks-bl)" />
        </g>
      ) : null}
      <g opacity={fuerza}>
        {/* sobre la calle */}
        <rect x={xc} y={SUELO - 160} width={Math.max(0, x1 - xc)} height={GR + 14 - (SUELO - 160)} fill="#FF7418" opacity={0.55} filter="url(#ks-bl)" />
        <rect x={xc} y={GR - 80} width={Math.max(0, x1 - xc)} height={90} fill="#FFD27A" opacity={0.6} filter="url(#ks-bl)" />
        {/* sobre el tablero del puente: NUNCA por debajo de él */}
        {xp < CANAL1 ? (
          <g>
            <rect x={xp} y={SUELO - 160} width={Math.max(0, CANAL1 + 20 - xp)} height={164} fill="#FF7418" opacity={0.55} filter="url(#ks-bl)" />
            <rect x={xp} y={SUELO - 70} width={Math.max(0, CANAL1 + 20 - xp)} height={74} fill="#FFD27A" opacity={0.6} filter="url(#ks-bl)" />
          </g>
        ) : null}
      </g>
    </g>
  );
};

const Cisterna: React.FC<{ rel: number; tu: React.ReactNode | null; t: number }> = ({ rel, tu, t }) => {
  const x = CAMION_X;
  const y = GR;
  const exp = rel >= 8;
  return (
    <g>
      <ellipse cx={x + 140} cy={y + 3} rx={175} ry={10} fill="#000" opacity={0.5} />
      {tu}
      {!exp ? (
        <g>
          <rect x={x + 210} y={y - 150} width={74} height={110} rx={8} fill="#C8342A" />
          <rect x={x + 228} y={y - 140} width={46} height={40} fill="#1C2A36" />
          <rect x={x} y={y - 140} width={214} height={100} rx={50} fill="#D8D4CC" />
          <rect x={x} y={y - 140} width={214} height={30} rx={15} fill="#FFFFFF" opacity={0.25} />
          <rect x={x} y={y - 104} width={214} height={18} fill="#E8B02A" />
          <path d={`M${x + 90},${y - 132} l14,-12 l14,12 Z`} fill="#E8B02A" />
          <text x={x + 107} y={y - 90} textAnchor="middle" fontFamily="Arial Black, sans-serif" fontSize={15} fill="#2A2A2A">
            INFLAMABLE
          </text>
          {[x + 40, x + 160, x + 250].map((wx) => (
            <g key={wx}>
              <circle cx={wx} cy={y - 20} r={20} fill="#121216" />
              <circle cx={wx} cy={y - 20} r={8} fill="#5A5A62" />
            </g>
          ))}
        </g>
      ) : (
        <g>
          <path d={`M${x + 10},${y} l30,-70 l60,20 l40,-50 l90,30 l40,70 Z`} fill="#2A2224" />
          <Fuego x={x + 150} y={y} t={t} escala={1.6} semilla={3} />
        </g>
      )}
      {rel >= 8 && rel < 40 ? <circle cx={x + 150} cy={y - 90} r={interp(rel, [8, 28], [40, 360])} fill="#FFD25A" opacity={interp(rel, [8, 40], [0.9, 0])} /> : null}
      <Escombros t={rel} t0={8} x={x + 150} y={y - 90} suelo={y + 6} n={22} semilla={77} color="#3A3036" dispersion={220} tam={22} />
    </g>
  );
};

/** Contenedor con la puerta abierta (TÚ dentro, si lo eligió); se pone al rojo con el calor. */
const Contenedor: React.FC<{ calor: number; tu: React.ReactNode | null }> = ({ calor, tu }) => {
  const x = CONT_X;
  const y = GR;
  const c = mezclar("#3A6A8A", "#FF4010", calor * 0.85);
  return (
    <g>
      <ellipse cx={x + 95} cy={y + 3} rx={120} ry={8} fill="#000" opacity={0.45} />
      <rect x={x} y={y - 150} width={190} height={150} fill={c} />
      {Array.from({ length: 8 }).map((_, i) => (
        <line key={i} x1={x + 12 + i * 22} y1={y - 144} x2={x + 12 + i * 22} y2={y - 6} stroke="#000" opacity={0.25} strokeWidth={4} />
      ))}
      {/* hueco de la puerta */}
      <rect x={x + 10} y={y - 140} width={70} height={136} fill={mezclar("#0A0E14", "#5A1808", calor)} />
      {tu}
      {/* hoja de la puerta, abierta hacia la izquierda */}
      <path d={`M${x + 10},${y - 140} L${x - 34},${y - 150} L${x - 34},${y + 4} L${x + 10},${y - 4} Z`} fill={mezclar(c, "#000000", 0.25)} />
      {calor > 0.2 ? <rect x={x} y={y - 170} width={190} height={20} fill="#FFB040" opacity={calor * 0.45} filter="url(#ks-bl)" /> : null}
    </g>
  );
};

/** Reflejo en el asfalto mojado: manchas de luz estiradas en vertical bajo cada fuente. */
const Reflejo: React.FC<{ x: number; y: number; suelo: number; color: string; ancho: number; fuerza: number }> = ({ x, y, suelo, color, ancho, fuerza }) => {
  if (fuerza <= 0) return null;
  const d = Math.max(30, (suelo - y) * 0.45);
  return <ellipse cx={x} cy={suelo + d * 0.6} rx={ancho} ry={d} fill={color} opacity={0.32 * fuerza} filter="url(#ks-refl)" />;
};

export const Escena: React.FC<{ e: EstadoS; cam: Cam; tu: React.ReactNode; calorDistorsion?: number }> = ({ e, cam, tu, calorDistorsion = 0 }) => {
  const { t, rel, foco } = e;
  const pose = poseS(e);
  const boca = bocaMundo(e);
  const quema = rel >= 6;
  const tuEn = (n: number) => (foco === n ? tu : null);
  const calor = interp(rel, [6, 30], [0, 1]);
  const ataque = pose.ataque ?? 0;
  const carga = pose.carga ?? 0;
  const brillo = 0.25 + carga * 0.55 + ataque * 0.6;
  const fuegoCalle = quema ? interp(rel, [6, 20], [0, 1]) : 0;
  const parpadeoAlarma = e.alarma && rel < 6 && Math.floor(t / 6) % 2 === 0;
  const semillaRuido = Math.floor(t / 2) % 97;
  const neones: [number, number, string][] = [
    [980, SUELO - 430, "#FF4FA0"],
    [1250, SUELO - 360, "#5FE0FF"],
    [1560, SUELO - 450, "#B070FF"],
  ];
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <filter id="ks-bl" x="-30%" y="-60%" width="160%" height="220%">
          <feGaussianBlur stdDeviation={12} />
        </filter>
        <filter id="ks-humo" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={14} />
        </filter>
        <filter id="ks-refl" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={18} />
        </filter>
        <filter id="ks-calor" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.006 0.03" numOctaves={2} seed={semillaRuido} result="r" />
          <feDisplacementMap in="SourceGraphic" in2="r" scale={calorDistorsion} xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <radialGradient id="ks-luz-lomo" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FF8A2A" stopOpacity={1} />
          <stop offset="0.45" stopColor="#FF5A10" stopOpacity={0.45} />
          <stop offset="1" stopColor="#FF5A10" stopOpacity={0} />
        </radialGradient>
        <radialGradient id="ks-vineta" cx="0.5" cy="0.45" r="0.75">
          <stop offset="0.55" stopColor="#000" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={0.7} />
        </radialGradient>
        <linearGradient id="ks-agua" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0E2640" />
          <stop offset="1" stopColor="#050B16" />
        </linearGradient>
        <linearGradient id="ks-asfalto" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1E1C2C" />
          <stop offset="1" stopColor="#0C0B14" />
        </linearGradient>
      </defs>
      <g filter={calorDistorsion > 0.5 ? "url(#ks-calor)" : undefined}>
        {/* fondo: cielo y skyline con parallax */}
        <g transform={camT(cam, 0.15)}>
          <rect x={-3000} y={-3000} width={7000} height={7000} fill={pal.cielo[0]} />
          <g transform="translate(-600,0) scale(2.2,1)">
            <Cielo pal={pal} id="ks" horizonte={SUELO} estrellas t={t} />
          </g>
        </g>
        <g transform={camT(cam, 0.45)}>
          <g transform="translate(-700,0) scale(1.9,1)">
            <Skyline pal={pal} suelo={SUELO - 30} semilla={31} alto={1.25} luces={0.3} />
          </g>
        </g>
        <g transform={camT(cam, 0.8)}>
          <Edificio pal={pal} x={760} suelo={SUELO + 10} w={300} h={560} semilla={9} luces={0.5} lado={0} />
          <Edificio pal={pal} x={1060} suelo={SUELO + 10} w={260} h={470} semilla={10} luces={0.55} color="#1C1A30" lado={0} />
          <Edificio pal={pal} x={1320} suelo={SUELO + 10} w={340} h={600} semilla={11} luces={0.4} color="#221E36" lado={0} />
          <Neon x={980} y={SUELO - 430} texto="HOTEL" color="#FF4FA0" t={t} tam={40} />
          <Neon x={1250} y={SUELO - 360} texto="RAMEN" color="#5FE0FF" t={t} parpadea tam={34} />
          <Neon x={1560} y={SUELO - 450} texto="KARAOKE" color="#B070FF" t={t + 11} tam={32} />
          {/* luz del lomo sobre las fachadas */}
          <rect x={700} y={SUELO - 700} width={1100} height={720} fill="#FF7418" opacity={0.05 + 0.16 * brillo} style={{ mixBlendMode: "screen" }} />
        </g>
        {/* mundo */}
        <g transform={camT(cam, 1)}>
          {/* acera y calzada mojada a la derecha del canal */}
          <rect x={CANAL1} y={SUELO - 10} width={1700} height={30} fill={pal.acera} />
          <rect x={CANAL1} y={SUELO + 20} width={1700} height={900} fill="url(#ks-asfalto)" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect key={i} x={CANAL1 + 60 + i * 230} y={GR + 46} width={120} height={6} fill="#C8C0B0" opacity={0.35} />
          ))}
          {/* reflejos en el asfalto mojado */}
          {neones.map(([x, y, c]) => (
            <Reflejo key={x} x={x} y={y} suelo={GR + 40} color={c} ancho={70} fuerza={1} />
          ))}
          <Reflejo x={ALARMA[0]} y={ALARMA[1] - 50} suelo={GR + 40} color="#FF4030" ancho={90} fuerza={parpadeoAlarma ? 1.6 : 0} />
          <Reflejo x={CAMION_X + 150} y={GR - 140} suelo={GR + 40} color="#FFB040" ancho={160} fuerza={fuegoCalle * 2.2} />
          <Reflejo x={700} y={SUELO - 400} suelo={GR + 40} color="#FF7418" ancho={260} fuerza={brillo * 1.2} />
          {[860, 1300].map((x) => (
            <Farola key={x} x={x} suelo={SUELO - 6} h={230} encendida={!quema && Math.sin(t / 4 + x) > -0.9} luz="#CFE6FF" />
          ))}
          {/* plaza del kaiju */}
          <rect x={-1600} y={SUELO} width={CANAL0 + 1600} height={900} fill={mezclar(pal.suelo, "#000000", 0.25)} />
          <ellipse cx={KX + 60} cy={SUELO + 30} rx={520} ry={60} fill="#FF7418" opacity={0.12 * brillo} filter="url(#ks-refl)" />
          <Kaiju x={KX} y={SUELO} escala={KESC} id="ks" luz={pal.luz} pose={pose} sombra="rgba(0,0,0,0.65)" />
          {/* canal y puente */}
          <rect x={CANAL0} y={SUELO + 40} width={CANAL1 - CANAL0} height={900} fill="url(#ks-agua)" />
          {Array.from({ length: 8 }).map((_, i) => (
            <rect key={i} x={CANAL0 + 20 + ((i * 67 + t * 0.7) % 340)} y={REPISA + 60 + (i % 4) * 34} width={46} height={3} fill="#5FE0FF" opacity={0.22} />
          ))}
          {/* reflejo del lomo y del fuego en el agua */}
          <ellipse cx={CANAL0 + 120} cy={REPISA + 160} rx={120} ry={90} fill="#FF7418" opacity={0.18 * brillo} filter="url(#ks-refl)" />
          <rect x={CANAL0 + 30} y={REPISA} width={CANAL1 - CANAL0 - 60} height={16} fill="#4A4E5A" />
          <rect x={CANAL0 + 30} y={REPISA + 16} width={CANAL1 - CANAL0 - 60} height={8} fill="#2A2C36" />
          {tuEn(3)}
          <rect x={CANAL0 - 20} y={SUELO + 40} width={30} height={900} fill="#3A3C4C" />
          <rect x={CANAL1 - 10} y={SUELO + 40} width={30} height={900} fill="#3A3C4C" />
          <rect x={CANAL0 - 20} y={SUELO} width={CANAL1 - CANAL0 + 40} height={42} fill="#5A5E6E" />
          <rect x={CANAL0 - 20} y={SUELO} width={CANAL1 - CANAL0 + 40} height={6} fill="#8A8EA0" />
          {/* el tablero tapa la luz: la pasarela queda en sombra */}
          <rect x={CANAL0 + 10} y={SUELO + 42} width={CANAL1 - CANAL0 - 20} height={40} fill="#000" opacity={0.35} />
          <path d={`M${CANAL0 - 20},${SUELO - 40} L${CANAL1 + 20},${SUELO - 40}`} stroke="#8A8EA0" strokeWidth={5} />
          {Array.from({ length: 12 }).map((_, i) => (
            <line key={i} x1={CANAL0 + i * 36} y1={SUELO - 40} x2={CANAL0 + i * 36} y2={SUELO} stroke="#8A8EA0" strokeWidth={3} />
          ))}
          {tuEn(4)}
          {foco === null ? tu : null}
          {foco === null ? <Humano x={420} y={SUELO} escala={0.44} mira={1} ropa={ROPAS[4]} accion="señalar" s={t} gesto="miedo" /> : null}
          {/* coche con la ALARMA (lo que el monstruo sigue) */}
          <Coche x={ALARMA[0]} suelo={ALARMA[1]} color="#E8E4DC" alarma={e.alarma ? 0 : -1} t={t} mira={-1} />
          {parpadeoAlarma ? <circle cx={ALARMA[0]} cy={ALARMA[1] - 40} r={120} fill="#FF4030" opacity={0.16} /> : null}
          {e.alarma && rel < 6
            ? [0, 1, 2].map((i) => {
                const k = ((t / 20 + i / 3) % 1 + 1) % 1;
                return <circle key={i} cx={ALARMA[0]} cy={ALARMA[1] - 50} r={40 + k * 130} fill="none" stroke="#FFD27A" strokeWidth={4} opacity={(1 - k) * 0.55} />;
              })
            : null}
          <Contenedor calor={calor} tu={tuEn(2)} />
          <Cisterna rel={rel} tu={tuEn(1)} t={t} />
          {/* ataque */}
          <Ataque e={e} boca={boca} />
          {quema ? <Fuego x={1250} y={GR + 4} t={t} escala={0.8} semilla={21} /> : null}
          {quema ? <Fuego x={560} y={SUELO + 2} t={t + 9} escala={0.6} semilla={22} /> : null}
          {e.bocaFuego > 0 && ataque < 0.5 ? (
            <g transform={`translate(${boca[0]},${boca[1]}) rotate(${12 + Math.sin(t / 3) * 3})`}>
              <ellipse cx={20} cy={0} rx={30 + 50 * e.bocaFuego} ry={20 + 30 * e.bocaFuego} fill="#FF7418" opacity={0.55} filter="url(#ks-bl)" />
              {[0, 1, 2, 3].map((i) => {
                const L = (40 + 70 * e.bocaFuego) * (0.7 + 0.3 * Math.sin(t * 0.9 + i * 1.7));
                const a = (i - 1.5) * 9 + Math.sin(t * 0.7 + i) * 4;
                return (
                  <g key={i} transform={`rotate(${a})`}>
                    <path d={`M-6,-${9 + i % 2 * 3} Q${L * 0.5},-14 ${L},0 Q${L * 0.5},14 -6,${9 + i % 2 * 3} Z`} fill="#FF5A14" opacity={0.92} />
                    <path d={`M-4,-5 Q${L * 0.35},-7 ${L * 0.62},0 Q${L * 0.35},7 -4,5 Z`} fill="#FFD25A" />
                  </g>
                );
              })}
              <circle cx={0} cy={0} r={10} fill="#FFF4C8" opacity={0.9} />
            </g>
          ) : null}
          <HumoVol x={CAMION_X + 150} y={GR - 120} t={rel} t0={10} n={10} semilla={4} escala={1.1} />
          <HumoVol x={1220} y={GR - 160} t={rel} t0={16} n={7} semilla={8} escala={0.9} />
        </g>
        {/* luz del lomo: ilumina de verdad la calle, el puente y a TÚ */}
        <g transform={camT(cam, 1)} style={{ mixBlendMode: "screen" }}>
          <ellipse cx={KX + 620} cy={SUELO - 60} rx={760} ry={420} fill="url(#ks-luz-lomo)" opacity={0.12 + 0.32 * brillo} />
          {ataque > 0 ? <rect x={-1000} y={-1000} width={4000} height={4000} fill="#FFB040" opacity={0.18 * ataque} /> : null}
        </g>
        {/* partículas: brasas, chispas y ceniza */}
        <g transform={camT(cam, 1)}>
          <Brasas t={t} n={34} x0={-100} x1={1600} y0={GR + 40} alto={900} semilla={3} fuerza={0.35 + 0.65 * Math.max(carga, fuegoCalle)} />
          <Ceniza t={t} n={40} x0={-200} x1={1700} y0={-200} y1={GR + 60} semilla={6} fuerza={0.35 + 0.5 * fuegoCalle} />
        </g>
        {/* primer plano (parallax rápido): brasas grandes y desenfocadas */}
        <g transform={camT(cam, 1.3)}>
          <Brasas t={t * 1.3} n={8} x0={-100} x1={1300} y0={2100} alto={1800} semilla={11} fuerza={0.45 + 0.4 * carga} tam={3.2} />
        </g>
      </g>
      {/* gradación: viñeta y oscurecido final */}
      <rect x={0} y={0} width={1080} height={1920} fill="url(#ks-vineta)" />
      {e.oscuro ? <rect x={0} y={0} width={1080} height={1920} fill="#05040A" opacity={e.oscuro} /> : null}
    </svg>
  );
};
