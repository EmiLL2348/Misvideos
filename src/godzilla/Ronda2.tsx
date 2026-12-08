/**
 * RONDA 2 — EL TECHO QUE NO AGUANTA (respuesta: 3, escalera interior)
 * Corte lateral de la terminal con cubierta acristalada. Pistas ANTES de la cuenta:
 * luces del ascensor que fallan, cristal del puente ya agrietado, escalera de
 * concreto íntegra con la salida abierta visible al fondo.
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Avatar, marchaAv } from "./Avatares";
import { Escombros, Polvo } from "./Escenario";
import { C, F_ROTULO, azar, prog, sacudida } from "./estilo";
import { Camara, Cuenta, Efecto, Indicador, Pin, Tarjetas, useHudRonda } from "./Hud";
import { Disolver } from "./Ronda1";

const MEZ_Y = 560;
const PISO_Y = 960;
const MEZ_X0 = 520;
const MEZ_X1 = 1250;
const PUENTE_X1 = 1800;

/** Altura del suelo (y en pantalla) en cada x: entresuelo, escalera de 16 peldaños, planta baja. */
const suelo = (x: number) => {
  if (x >= MEZ_X0) return MEZ_Y;
  if (x <= 120) return PISO_Y;
  const peldano = 25;
  return PISO_Y - peldano * Math.ceil((x - 120) / peldano);
};

const Lampara: React.FC<{ x: number; t: number; fase: number; on: boolean }> = ({ x, t, fase, on }) => {
  const ang = Math.sin(t * 0.09 + fase) * 7 * Math.min(1, 0.3 + t / 200);
  return (
    <g transform={`rotate(${ang} ${x} 200)`}>
      <line x1={x} y1={200} x2={x} y2={330} stroke="#2A2630" strokeWidth={4} />
      <path d={`M${x - 34},350 L${x - 16},326 L${x + 16},326 L${x + 34},350 Z`} fill="#3B3644" />
      {on ? <ellipse cx={x} cy={356} rx={30} ry={8} fill="#FFE3A6" /> : <ellipse cx={x} cy={356} rx={30} ry={8} fill="#4B4550" />}
    </g>
  );
};

export const Ronda2: React.FC = () => {
  const f = useCurrentFrame();
  const r = useHudRonda(2);
  const t = r.te(f);
  const apagon = r.rev + 6;
  const rotura = r.rev + 22;
  const luz = f < apagon;
  // el indicador del ascensor parpadea de forma irregular desde el inicio (pista)
  const parpadeo = (() => {
    const k = Math.floor(t / 4);
    const a = azar(k + 77)();
    return a > 0.35;
  })();
  const s = sacudida(f, Math.round(r.opc + 50), 10, 16);
  const s2 = sacudida(f, rotura, 8, 12);

  // cámara: se acerca a cada pista durante la explicación
  const ascensor = r.cue("revela", "ascensor");
  const cristal = r.cue("revela", "cristal");
  const escalera = r.cue("revela", "escalera");
  const kA = prog(f, ascensor - 4, 14) * (1 - prog(f, cristal - 4, 14));
  const kC = prog(f, cristal - 4, 14) * (1 - prog(f, escalera - 4, 14));
  const kE = prog(f, escalera - 4, 14) * (1 - prog(f, r.enl - 30, 20));
  const zoom = 1 + 0.16 * (kA + kC + kE);
  const cx = 960 + (1060 - 960) * kA + (1520 - 960) * kC + (330 - 960) * kE;
  const cy = 540 + (460 - 540) * kA + (600 - 540) * kC + (760 - 540) * kE;

  // recorrido del avatar 3: entresuelo → escalera → salida (sin teletransporte)
  const inicio3 = r.rev + 14;
  const X0 = 640;
  const vel = 3.6;
  const s3 = Math.max(0, (f - inicio3) * vel);
  const x3 = X0 - s3;
  const pose3 = f < inicio3 ? undefined : marchaAv(s3, { zancada: 62, suelo: (xs) => suelo(X0 - xs) });

  // ----- enlace: corredor de servicios con brillo azul en el exterior
  if (f >= r.enl) {
    const d = f - r.enl;
    const z = 1 + Math.min(1, d / (r.fin - r.enl)) * 0.35;
    const pulso = 0.55 + 0.45 * Math.sin(d * 0.25);
    return (
      <AbsoluteFill style={{ background: "#0C0A14" }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <Camara zoom={z} cx={960} cy={520}>
            <rect width={1920} height={1080} fill="#1A1622" />
            <path d="M0,0 L760,330 L760,760 L0,1080 Z" fill="#2A2533" />
            <path d="M1920,0 L1160,330 L1160,760 L1920,1080 Z" fill="#221E2B" />
            <path d="M0,1080 L760,760 L1160,760 L1920,1080 Z" fill="#3A3442" />
            <path d="M0,0 L760,330 L1160,330 L1920,0 Z" fill="#14111A" />
            {[0.2, 0.45, 0.7].map((k, i) => (
              <rect key={i} x={760 * k + 40} y={330 * k + 40} width={30} height={14} fill={C.ambar} opacity={0.8} />
            ))}
            {/* puerta abierta al exterior: luz azul que late (sin estroboscopio) */}
            <rect x={760} y={330} width={400} height={430} fill="#3E2E52" />
            <rect x={760} y={330} width={400} height={430} fill={C.azul} opacity={0.35 + 0.35 * pulso} />
            <rect x={760} y={560} width={400} height={200} fill="#2B2236" />
            <path d="M760,560 L860,470 L900,500 L980,420 L1040,480 L1100,440 L1160,500 L1160,560 Z" fill="#1E1828" />
            <ellipse cx={960} cy={760} rx={500} ry={60} fill={C.azul} opacity={0.18 * pulso} />
          </Camara>
        </svg>
        <Indicador ronda={2} />
        <Efecto archivo="zumbido" en={r.enl} vol={0.7} dur={r.fin - r.enl + 30} />
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <defs>
          <linearGradient id="r2cielo" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={C.cieloAlto} />
            <stop offset="1" stopColor={C.cieloBajo} />
          </linearGradient>
        </defs>
        <Camara zoom={zoom} cx={cx} cy={cy} dx={s.x + s2.x} dy={s.y + s2.y}>
          {/* cubierta acristalada (el sol del atardecer entra desde la izquierda) */}
          <rect x={-200} y={-200} width={2320} height={420} fill="url(#r2cielo)" />
          {Array.from({ length: 20 }).map((_, i) => (
            <line key={i} x1={-200 + i * 130} y1={60} x2={-200 + i * 130} y2={220} stroke="#2A2630" strokeWidth={6} />
          ))}
          <path d="M-200,60 Q960,-40 2120,60" fill="none" stroke="#2A2630" strokeWidth={14} />
          <rect x={-200} y={210} width={2320} height={18} fill="#2A2630" />
          {/* muro del fondo */}
          <rect x={-200} y={228} width={2320} height={900} fill="#5A4C5E" />
          <path d="M-200,228 L700,228 L300,1080 L-200,1080 Z" fill="#F2A985" opacity={0.12} />
          {/* ascensor en el muro del fondo: puertas hacia nosotros e indicador que falla */}
          <rect x={980} y={228} width={180} height={332} fill="#4A3F50" />
          <rect x={1000} y={380} width={140} height={180} fill="#8D8794" />
          <line x1={1070} y1={380} x2={1070} y2={560} stroke="#5B5662" strokeWidth={4} />
          <rect x={1010} y={330} width={120} height={36} rx={6} fill="#1B1820" />
          <text x={1070} y={357} textAnchor="middle" fontFamily={F_ROTULO} fontWeight={900} fontSize={24} fill={luz && parpadeo ? "#FFD27A" : "#3A3440"}>
            {luz ? "▲ 2" : "— —"}
          </text>
          {!luz ? (
            <text x={1070} y={318} textAnchor="middle" fontFamily={F_ROTULO} fontWeight={900} fontSize={22} fill={C.rojo} opacity={prog(f, apagon + 10, 10)}>
              SIN ENERGÍA
            </text>
          ) : null}
          {/* salida de la planta baja: puerta abierta con luz del corredor */}
          <rect x={-20} y={760} width={130} height={200} fill="#FFD9A6" />
          <rect x={-20} y={760} width={130} height={200} fill="none" stroke="#3B3440" strokeWidth={10} />
          <rect x={-10} y={716} width={120} height={34} rx={4} fill="#1E8A4C" />
          <text x={50} y={741} textAnchor="middle" fontFamily={F_ROTULO} fontWeight={900} fontSize={20} fill="#fff">
            SALIDA
          </text>
          {/* planta baja */}
          <rect x={-200} y={PISO_Y} width={2320} height={200} fill="#6E6270" />
          <rect x={-200} y={PISO_Y} width={2320} height={8} fill="#857888" />
          {/* entresuelo de concreto */}
          <rect x={MEZ_X0} y={MEZ_Y} width={MEZ_X1 - MEZ_X0} height={34} fill={C.concreto} />
          <rect x={MEZ_X0} y={MEZ_Y + 34} width={MEZ_X1 - MEZ_X0} height={8} fill={C.concretoOscuro} />
          {/* pilares bajo el entresuelo */}
          {[700, 1000, 1230].map((x) => (
            <rect key={x} x={x - 16} y={MEZ_Y + 42} width={32} height={PISO_Y - MEZ_Y - 42} fill={C.concretoOscuro} />
          ))}
          {/* escalera de concreto íntegra (16 peldaños) */}
          <path
            d={`M${MEZ_X0},${MEZ_Y} ${Array.from({ length: 16 })
              .map((_, i) => `L${MEZ_X0 - i * 25},${MEZ_Y + i * 25} L${MEZ_X0 - i * 25},${MEZ_Y + (i + 1) * 25} L${MEZ_X0 - (i + 1) * 25},${MEZ_Y + (i + 1) * 25}`)
              .join(" ")} L120,${PISO_Y} L${MEZ_X0},${PISO_Y} L${MEZ_X0},${MEZ_Y + 34} Z`}
            fill={C.concreto}
            stroke={C.concretoOscuro}
            strokeWidth={3}
          />
          <path d={`M${MEZ_X0 + 4},${MEZ_Y - 70} L124,${PISO_Y - 70}`} stroke="#3B3440" strokeWidth={6} />
          {/* puente de cristal sobre el atrio, con grietas visibles desde el principio */}
          {f < rotura ? (
            <g>
              <rect x={MEZ_X1} y={MEZ_Y} width={PUENTE_X1 - MEZ_X1} height={14} fill="#BFE6F2" opacity={0.7} />
              <rect x={MEZ_X1} y={MEZ_Y - 70} width={PUENTE_X1 - MEZ_X1} height={70} fill="#BFE6F2" opacity={0.28} stroke="#E8FAFF" strokeWidth={3} />
              {Array.from({ length: 6 }).map((_, i) => (
                <line key={i} x1={MEZ_X1 + i * 110} y1={MEZ_Y - 70} x2={MEZ_X1 + i * 110} y2={MEZ_Y + 14} stroke="#8FB8C8" strokeWidth={4} />
              ))}
              <path
                d="M1500,500 L1470,530 L1440,522 M1500,500 L1530,540 L1560,535 M1500,500 L1490,560 M1500,500 L1545,505 L1585,520 M1500,500 L1460,495 M1530,540 L1520,566 M1640,510 L1620,540 M1640,510 L1665,545 M1640,510 L1675,500"
                stroke="#FFFFFF"
                strokeWidth={3}
                fill="none"
                opacity={0.95}
              />
            </g>
          ) : (
            <g>
              <path d={`M${MEZ_X1},${MEZ_Y} L${MEZ_X1 + 70},${MEZ_Y} L${MEZ_X1 + 50},${MEZ_Y + 30}`} fill="#BFE6F2" opacity={0.6} />
              <path d={`M${PUENTE_X1},${MEZ_Y} L${PUENTE_X1 - 60},${MEZ_Y} L${PUENTE_X1 - 40},${MEZ_Y + 26}`} fill="#BFE6F2" opacity={0.6} />
            </g>
          )}
          <Escombros t={f} t0={rotura} x={1520} y={MEZ_Y} suelo={PISO_Y} n={40} semilla={21} dispersion={260} tam={20} vidrio />
          <rect x={PUENTE_X1} y={MEZ_Y} width={300} height={34} fill={C.concreto} />
          {/* lámparas que se balancean y polvo que cae de un marco del techo (pistas) */}
          {[300, 760, 1400, 1700].map((x, i) => (
            <Lampara key={x} x={x} t={t} fase={i} on={luz} />
          ))}
          <Escombros t={t} t0={r.opc + 50} x={1450} y={226} suelo={PISO_Y} n={10} semilla={4} tam={6} dispersion={60} color="#B9A79C" />
          <Polvo t={t} t0={r.opc + 50} x={1450} y={240} ancho={160} n={8} semilla={6} dur={200} />
          {/* alternativas de la simulación */}
          <Disolver t={f} t0={r.rev} x={1060} y={MEZ_Y} alto={180}>
            <Avatar id={1} x={1060} y={MEZ_Y} escala={1} expr="alerta" />
          </Disolver>
          <Disolver t={f} t0={r.rev} x={1200} y={MEZ_Y} alto={180}>
            <Avatar id={2} x={1200} y={MEZ_Y} escala={1} expr="alerta" />
          </Disolver>
          {x3 > -40 ? (
            pose3 ? (
              <Avatar id={3} x={x3} y={0} escala={1} vista="perfil" mira={-1} pose={pose3} expr="decidido" sombra={false} />
            ) : (
              <Avatar id={3} x={X0} y={MEZ_Y} escala={1} expr="alerta" />
            )
          ) : null}
          {/* barandilla del entresuelo (delante) */}
          <path d={`M${MEZ_X0},${MEZ_Y - 80} L${MEZ_X1},${MEZ_Y - 80}`} stroke="#3B3440" strokeWidth={5} opacity={0.8} />
          {/* apagón: luz de emergencia ámbar */}
          {!luz ? <rect x={-200} y={-200} width={2320} height={1480} fill="#0B0A18" opacity={0.42 * prog(f, apagon, 6)} /> : null}
          {!luz ? <circle cx={50} cy={690} r={20} fill={C.ambar} opacity={0.9} /> : null}
          {!luz ? <circle cx={50} cy={690} r={110} fill={C.ambar} opacity={0.18} /> : null}
          <Pin n={1} x={880} y={330} px={1000} py={420} t={f} aparece={r.aparece[0]} marca={r.marca} valida={3} />
          <Pin n={2} x={1640} y={420} px={1580} py={520} t={f} aparece={r.aparece[1]} marca={r.marca} valida={3} />
          <Pin n={3} x={260} y={620} px={360} py={730} t={f} aparece={r.aparece[2]} marca={r.marca} valida={3} />
        </Camara>
      </svg>
      <Indicador ronda={2} />
      <Tarjetas ronda={2} etiquetas={["Ascensor", "Puente de cristal", "Escalera interior"]} valida={3} aparece={r.aparece} marca={r.marca} sale={r.enl - 10} />
      <Cuenta desde={r.cuenta} />
      <Efecto archivo="temblor" en={r.opc + 48} vol={0.5} />
      <Efecto archivo="pisada" en={r.opc + 50} vol={0.55} />
      <Efecto archivo="vidrio-tension" en={r.cue("opciones", "techo")} vol={0.35} />
      <Efecto archivo="disolver" en={r.rev} vol={0.35} />
      <Efecto archivo="apagon" en={apagon} vol={0.6} />
      <Efecto archivo="cristal" en={rotura} vol={0.8} />
      <Efecto archivo="marca" en={r.marca} vol={0.5} />
      <Efecto archivo="pasos" en={inicio3} vol={0.35} />
    </AbsoluteFill>
  );
};
