/**
 * RONDA 5 — LA SALIDA ENGAÑOSA (respuesta: 3, rampa hacia la colina)
 * Puerto con el mar a la izquierda. Pistas ANTES de la cuenta: la lancha se
 * sacude junto al muelle, el agua ya baja por las escaleras del metro y la rampa
 * continua y despejada termina en un punto elevado con un vehículo de rescate
 * que ya está esperando (visible desde el primer plano del puerto).
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Avatar, marchaAv } from "./Avatares";
import { Cielo, Lancha, Mar, Polvo, Rescate, Skyline } from "./Escenario";
import { C, F_ROTULO, interp, prog, sacudida } from "./estilo";
import { Godzilla, GzDefs, marchaGz } from "./Godzilla";
import { Camara, Cuenta, Detalle, Efecto, Indicador, Pin, Tarjetas, useHudRonda } from "./Hud";
import { Disolver } from "./Ronda1";
import { useRonda } from "./tiempo";

const MUELLE_X = 720;
const PLAZA_Y = 720;
const RAMPA0: [number, number] = [1300, 870];
const RAMPA1: [number, number] = [1790, 440];

/** Nivel del agua (y) en el tiempo del puerto: sube contra el muelle y luego invade la plaza. */
const nivel = (p: number, ola: number) => {
  const base = interp(p, [0, 260], [792, 742]);
  const extra = ola < 0 ? 0 : interp(p, [ola, ola + 40, ola + 120], [0, -30, -26]);
  return base + extra;
};

/** Vista del puerto. p = fotogramas desde que Godzilla entra al agua (continuo entre rondas 4 y 5). */
export const VistaPuerto: React.FC<{ t: number; enlace?: boolean; ola?: number; children?: React.ReactNode; zoom?: { z: number; cx: number; cy: number }; p0?: number }> = ({
  t,
  enlace = false,
  ola = -1,
  children,
  zoom = { z: 1, cx: 960, cy: 540 },
  p0 = 0,
}) => {
  const p = t + p0;
  const agua = nivel(p, ola);
  // Godzilla se aleja mar adentro (izquierda) y se hunde poco a poco
  const s = Math.min(p, 700) * 1.1;
  const gx = 560 - s * 0.4 * 0.5;
  const gy = 760 + Math.min(p, 700) * 0.12;
  const m = marchaGz(s);
  const sac = sacudida(p, ola + 40, 6, 12);
  // ola desplazada por su cuerpo: avanza hacia el muelle
  const olaX = ola < 0 ? -999 : interp(p, [ola, ola + 40], [gx + 60, MUELLE_X]);
  const lanchaGiro = ola < 0 ? Math.sin(p * 0.22) * 7 : p < ola + 36 ? Math.sin(p * 0.22) * 7 : interp(p, [ola + 36, ola + 60], [0, 150]);
  const lanchaY = ola < 0 || p < ola + 36 ? agua - 4 + Math.sin(p * 0.18) * 5 : interp(p, [ola + 36, ola + 50, ola + 70], [agua - 4, agua - 60, agua + 4]);
  const inunda = interp(p, [0, 300], [0.35, 1]);
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <GzDefs flip />
        <Camara zoom={zoom.z} cx={zoom.cx} cy={zoom.cy} dx={sac.x} dy={sac.y}>
          <Cielo horizonte={540} id="r5" />
          <Mar x0={-100} x1={2100} y0={540} y1={1080} t={p} />
          {/* colina y ciudad a la derecha (tierra adentro) */}
          <Skyline suelo={560} x0={760} semilla={51} />
          <path d={`M760,560 L1400,560 Q1700,380 2100,400 L2100,1080 L760,1080 Z`} fill={C.colina} />
          <path d={`M1400,560 Q1700,380 2100,400 L2100,430 Q1700,420 1420,600 Z`} fill={C.colinaClara} opacity={0.6} />
          {/* Godzilla entrando al mar */}
          <Godzilla x={gx} y={gy} escala={0.5} mira={-1} pose={{ ...m, colaAmp: 6, colaOnda: p * 0.06 }} />
          {/* superficie del agua por delante del cuerpo (parte sumergida) */}
          <rect x={-100} y={agua - 150} width={MUELLE_X + 100} height={1300} fill={C.mar} opacity={0.92} />
          <rect x={-100} y={agua - 150} width={MUELLE_X + 100} height={8} fill={C.espuma} opacity={0.5} />
          {Array.from({ length: 9 }).map((_, i) => {
            const y = agua - 140 + i * 30 + ((p * 0.6) % 30);
            return <rect key={i} x={-100 + ((i * 97) % 300)} y={y} width={180 + (i % 3) * 60} height={3} fill={C.espuma} opacity={0.35} />;
          })}
          {/* espuma alrededor de Godzilla */}
          <ellipse cx={gx} cy={agua - 148} rx={150} ry={14} fill={C.espuma} opacity={0.6} />
          {olaX > -900 && p < ola + 70 ? (
            <g>
              <path d={`M${olaX - 160},${agua - 150} Q${olaX - 40},${agua - 230} ${olaX + 20},${agua - 160} L${olaX + 20},${agua - 140} L${olaX - 160},${agua - 140} Z`} fill={C.marClaro} />
              <path d={`M${olaX - 60},${agua - 200} Q${olaX - 10},${agua - 226} ${olaX + 20},${agua - 160}`} stroke={C.espuma} strokeWidth={8} fill="none" />
            </g>
          ) : null}
          {ola >= 0 && p >= ola + 38 && p < ola + 110 ? <Polvo t={p} t0={ola + 38} x={MUELLE_X - 20} y={agua - 170} ancho={200} n={14} semilla={61} color={C.espuma} dur={70} /> : null}
          <Lancha x={640} y={lanchaY - 150} giro={lanchaGiro} />
          <line x1={700} y1={PLAZA_Y - 4} x2={660} y2={lanchaY - 160} stroke="#E8E2D6" strokeWidth={2} opacity={p < (ola < 0 ? 1e9 : ola + 40) ? 1 : 0} />
          {/* muelle y defensa */}
          <rect x={MUELLE_X} y={PLAZA_Y} width={60} height={400} fill={C.concretoOscuro} />
          {/* plaza del puerto */}
          <path d={`M${MUELLE_X},${PLAZA_Y} L${RAMPA0[0]},${PLAZA_Y} L${RAMPA0[0] + 80},1080 L${MUELLE_X},1080 Z`} fill="#8C8290" />
          {Array.from({ length: 8 }).map((_, i) => (
            <line key={i} x1={MUELLE_X} y1={PLAZA_Y + i * 45} x2={RAMPA0[0] + i * 9} y2={PLAZA_Y + i * 45} stroke="#7A707E" strokeWidth={2} />
          ))}
          {/* agua que ya invade la plaza hacia el metro (pista) */}
          <path d={`M${MUELLE_X},${PLAZA_Y + 4} L${MUELLE_X + 300 * inunda},${PLAZA_Y + 40} Q${MUELLE_X + 330 * inunda},${PLAZA_Y + 100} ${MUELLE_X + 250 * inunda},${PLAZA_Y + 150} L${MUELLE_X},${PLAZA_Y + 170} Z`} fill={C.agua} opacity={0.75} />
          {/* entrada del metro: escaleras hacia abajo con agua que baja */}
          <path d="M940,800 L1120,800 L1110,880 L950,880 Z" fill="#221E28" />
          {Array.from({ length: 5 }).map((_, i) => (
            <rect key={i} x={950 + i * 2} y={810 + i * 14} width={160 - i * 4} height={5} fill="#4A4452" />
          ))}
          <path d={`M950,800 L1040,800 L${1030},${800 + 70 * inunda} L955,${800 + 76 * inunda} Z`} fill={C.agua} opacity={0.85} />
          {Array.from({ length: 4 }).map((_, i) => (
            <line key={i} x1={960 + i * 20} y1={800 + ((p * 2 + i * 17) % 60)} x2={968 + i * 20} y2={812 + ((p * 2 + i * 17) % 60)} stroke={C.espuma} strokeWidth={3} opacity={0.8} />
          ))}
          <rect x={930} y={792} width={200} height={10} fill="#3B3440" />
          <rect x={1000} y={732} width={60} height={50} rx={6} fill="#1F5FAF" />
          <text x={1030} y={770} textAnchor="middle" fontFamily={F_ROTULO} fontWeight={900} fontSize={36} fill="#fff">
            M
          </text>
          {/* rampa continua y despejada hasta el punto elevado */}
          <path d={`M${RAMPA0[0]},${RAMPA0[1]} L${RAMPA1[0]},${RAMPA1[1]} L${RAMPA1[0]},${RAMPA1[1] + 26} L${RAMPA0[0]},${RAMPA0[1] + 26} Z`} fill={C.concreto} />
          <path d={`M${RAMPA0[0]},${RAMPA0[1]} L${RAMPA1[0]},${RAMPA1[1]}`} stroke="#E8E2D6" strokeWidth={4} />
          {Array.from({ length: 12 }).map((_, i) => {
            const k = i / 11;
            const x = RAMPA0[0] + (RAMPA1[0] - RAMPA0[0]) * k;
            const y = RAMPA0[1] + (RAMPA1[1] - RAMPA0[1]) * k;
            return <line key={i} x1={x} y1={y + 26} x2={x} y2={y + 60 + (1 - k) * 0} stroke={C.concretoOscuro} strokeWidth={6} />;
          })}
          <path d={`M${RAMPA0[0]},${RAMPA0[1] - 30} L${RAMPA1[0]},${RAMPA1[1] - 30}`} stroke="#3B3440" strokeWidth={4} />
          {/* punto de evacuación elevado con el vehículo de rescate esperando */}
          <rect x={RAMPA1[0]} y={RAMPA1[1]} width={260} height={30} fill={C.concreto} />
          <Rescate x={1800} suelo={RAMPA1[1]} t={f} escala={0.62} />
          <rect x={1750} y={RAMPA1[1] - 110} width={8} height={110} fill="#3B3440" />
          <rect x={1680} y={RAMPA1[1] - 148} width={150} height={40} rx={5} fill={C.ambar} />
          <text x={1755} y={RAMPA1[1] - 122} textAnchor="middle" fontFamily={F_ROTULO} fontWeight={900} fontSize={17} fill={C.tinta}>
            EVACUACIÓN
          </text>
          {children}
        </Camara>
      </svg>
      {enlace ? (
        <>
          <Indicador ronda={4} />
          <Efecto archivo="agua" en={0} vol={0.45} dur={260} />
          <Efecto archivo="pisada" en={10} vol={0.35} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};

/** Avatar que aparece como alternativa de simulación (píxeles azules que se juntan). */
const Aparecer: React.FC<{ t: number; t0: number; children: React.ReactNode }> = ({ t, t0, children }) => {
  if (t < t0) return null;
  return <g opacity={Math.min(1, (t - t0) / 12)}>{children}</g>;
};

export const Ronda5: React.FC = () => {
  const f = useCurrentFrame();
  const r = useHudRonda(5);
  const r4 = useRonda(4);
  const p0 = r4.fin - r4.enl; // continúa el tiempo del puerto del enlace anterior
  const t = r.te(f);
  const ola = r.te(r.rev) + 8; // en tiempo de puerto (relativo a esta ronda)

  // avatar 3 sube por la rampa completa (≈ 10 s, sin saltos)
  const sale3 = r.rev + 12;
  const d3 = Math.max(0, f - sale3);
  const largo = Math.hypot(RAMPA1[0] - RAMPA0[0], RAMPA1[1] - RAMPA0[1]);
  const v = 2.3;
  const tramo0 = 50; // de la plaza al inicio de la rampa
  const dist = d3 * v;
  const pos3 = (() => {
    if (dist < tramo0) return { x: 1250 + dist, y: 870 };
    const k = Math.min(1, (dist - tramo0) / largo);
    return { x: RAMPA0[0] + (RAMPA1[0] - RAMPA0[0]) * k, y: RAMPA0[1] + (RAMPA1[1] - RAMPA0[1]) * k };
  })();
  const llego = dist >= tramo0 + largo;

  // plano final en la zona elevada
  if (f >= r.enl) {
    const d = f - r.enl;
    return (
      <AbsoluteFill style={{ background: "#000" }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <GzDefs flip />
          <Camara zoom={1 + Math.min(1, d / 180) * 0.04} cx={700} cy={600}>
            <Cielo horizonte={560} id="f5" />
            <Mar x0={-100} x1={2100} y0={560} y1={1080} t={f} />
            <path d="M-100,760 L300,700 L700,640 L700,1080 L-100,1080 Z" fill={C.colina} opacity={0.5} />
            {/* Godzilla lejos, parcialmente dentro del mar (izquierda) */}
            <Godzilla x={300} y={640} escala={0.17} mira={-1} pose={{ colaAmp: 4, colaOnda: f * 0.05 }} />
            <rect x={-100} y={608} width={900} height={500} fill={C.mar} opacity={0.9} />
            <ellipse cx={300} cy={608} rx={60} ry={5} fill={C.espuma} opacity={0.6} />
            {/* colina con el punto de evacuación (misma orientación: mar a la izquierda) */}
            <path d="M600,1080 L760,760 Q1000,700 1300,720 L2100,720 L2100,1080 Z" fill={C.colina} />
            <rect x={780} y={720} width={1400} height={40} fill={C.concreto} />
            <Rescate x={1450} suelo={740} t={f} escala={1.6} />
            {([3, 1, 2] as const).map((id, i) => (
              <Avatar key={id} id={id} x={1000 + i * 140} y={745} escala={1.05} expr="alivio" />
            ))}
          </Camara>
        </svg>
        <Indicador ronda={5} extra="SIMULACIÓN COMPLETA" />
      </AbsoluteFill>
    );
  }

  const kL = prog(f, r.cue("revela", "lancha"), 14) * (1 - prog(f, r.cue("revela", "metro") - 4, 14));
  const kM = prog(f, r.cue("revela", "metro") - 4, 14) * (1 - prog(f, r.cue("revela", "rampa") - 4, 14));
  const kR = prog(f, r.cue("revela", "rampa") - 4, 14) * (1 - prog(f, r.enl - 20, 16));
  const zoom = { z: 1 + 0.14 * (kL + kM + kR), cx: 960 + (680 - 960) * kL + (1030 - 960) * kM + (1560 - 960) * kR, cy: 600 + (590 - 600) * kL + (820 - 600) * kM + (640 - 600) * kR };

  return (
    <>
      <VistaPuerto t={t} p0={p0} ola={ola + p0} zoom={zoom}>
        <Aparecer t={f} t0={r.aparece[0]}>
          <Disolver t={f} t0={r.rev} x={1180} y={880} alto={54}>
            <Avatar id={1} x={1180} y={880} escala={0.3} expr="alerta" />
          </Disolver>
        </Aparecer>
        <Aparecer t={f} t0={r.aparece[1]}>
          <Disolver t={f} t0={r.rev} x={1120} y={930} alto={54}>
            <Avatar id={2} x={1120} y={930} escala={0.3} expr="alerta" />
          </Disolver>
        </Aparecer>
        <Aparecer t={f} t0={r.aparece[2]}>
          <Avatar
            id={3}
            x={f < sale3 ? 1250 : pos3.x}
            y={f < sale3 ? 870 : pos3.y}
            escala={0.3}
            vista={f >= sale3 && !llego ? "perfil" : "frente"}
            pose={f >= sale3 && !llego ? marchaAv(dist * 3.3, { correr: true }) : {}}
            expr={llego ? "alivio" : "decidido"}
          />
        </Aparecer>
        <Pin n={1} x={560} y={520} px={640} py={600} t={f} aparece={r.aparece[0]} marca={r.marca} valida={3} />
        <Pin n={2} x={860} y={690} px={1000} py={810} t={f} aparece={r.aparece[1]} marca={r.marca} valida={3} />
        <Pin n={3} x={1440} y={520} px={1540} py={650} t={f} aparece={r.aparece[2]} marca={r.marca} valida={3} />
      </VistaPuerto>
      <Indicador ronda={5} />
      <Tarjetas ronda={5} etiquetas={["Lancha en el muelle", "Metro", "Rampa hacia la colina"]} valida={3} aparece={r.aparece} marca={r.marca} sale={r.enl - 10} />
      <Cuenta desde={r.cuenta} />
      <Detalle x={96} y={600} w={500} h={320} titulo="DETALLE · RAMPA" desde={sale3 + 20} hasta={r.enl - 12} vista="-140 -238 280 178">
        <rect x={-200} y={-300} width={400} height={300} fill="#E9B48C" />
        <g transform="rotate(-15 0 -95)">
          <rect x={-300} y={-95} width={600} height={200} fill={C.concreto} />
          <path d="M-300,-150 L300,-150" stroke="#3B3440" strokeWidth={3} />
          {[-240, -120, 0, 120, 240].map((x) => (
            <line key={x} x1={x - ((d3 * 6 * 0.62) % 120)} y1={-150} x2={x - ((d3 * 6 * 0.62) % 120)} y2={-95} stroke={C.concretoOscuro} strokeWidth={4} />
          ))}
          <Avatar id={3} x={0} y={-95} escala={0.62} vista="perfil" pose={marchaAv(d3 * 6, { correr: true })} expr="decidido" sombra={false} />
        </g>
      </Detalle>
      <Efecto archivo="agua" en={0} vol={0.4} dur={400} />
      <Efecto archivo="disolver" en={r.rev} vol={0.35} />
      <Efecto archivo="oleaje" en={r.rev + 30} vol={0.8} dur={120} />
      <Efecto archivo="marca" en={r.marca} vol={0.5} />
      <Efecto archivo="pasos" en={sale3} vol={0.35} />
    </>
  );
};
