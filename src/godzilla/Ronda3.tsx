/**
 * RONDA 3 — NO ES FUEGO (respuesta: 1, salida lateral)
 * Placas azules que se cargan → vista elevada. La cabeza apunta a la avenida;
 * el camión está DENTRO de esa avenida; la salida lateral lleva, antes del
 * disparo, a otra manzana fuera del corredor al que apunta la boca.
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Avatar, marchaAv } from "./Avatares";
import { Camion, Chispas, Cielo, Edificio, Mar, Polvo, Skyline } from "./Escenario";
import { C, interp, prog, sacudida } from "./estilo";
import { Godzilla, GzDefs, PoseGz, bocaGz, marchaGz } from "./Godzilla";
import { Camara, Cuenta, Detalle, Efecto, Indicador, Pin, Tarjetas, useHudRonda } from "./Hud";
import { Disolver } from "./Ronda1";

const GZ_X = 330;
const GZ_Y = 790;
const GZ_E = 0.5;
const AV_Y0 = 700;
const AV_Y1 = 820;
const HAZ_Y = 765; // el haz barre la avenida a esta altura
const CALLE_X = 1190; // corredor lateral (entre x 1190 y 1330), en diagonal hacia abajo-derecha

export const Ronda3: React.FC = () => {
  const f = useCurrentFrame();
  const r = useHudRonda(3);
  const t = r.te(f);
  const corte = r.opc + 75; // plano de las placas
  const disparo = r.rev + 40;
  const finHaz = disparo + 75;

  // carga: el brillo recorre las placas de la cola al cuello y crece hasta el disparo
  const avance = interp(t, [r.opc, r.opc + 70], [0, 1]);
  const brillo = f >= finHaz ? interp(f, [finHaz, finHaz + 30], [1, 0]) : interp(t, [r.opc, r.te(r.rev) + 30], [0.35, 1]);
  const boca = f < r.rev ? interp(t, [r.te(r.cuenta), r.te(r.rev)], [0, 0.25]) : f < finHaz ? interp(f, [r.rev, disparo], [0.25, 1]) : interp(f, [finHaz, finHaz + 20], [1, 0.1]);
  const pose: PoseGz = { brillo, avance, boca, cabeza: 16, inclin: 4, colaAmp: 3, colaOnda: t * 0.04 };

  // ----- plano corto de las placas
  if (f < corte) {
    return (
      <AbsoluteFill style={{ background: "#000" }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <GzDefs />
          <Camara zoom={interp(f, [r.opc, corte], [1, 1.08])} cx={900} cy={500}>
            <Cielo horizonte={1000} id="p3" />
            <Godzilla x={1100} y={1900} escala={1.9} pose={pose} />
          </Camara>
        </svg>
        <Indicador ronda={3} />
        <Efecto archivo="carga" en={r.opc} vol={0.6} dur={200} />
      </AbsoluteFill>
    );
  }

  // ----- enlace: gira hacia el puerto y la cola se desplaza sobre el bulevar
  if (f >= r.enl) {
    const d = f - r.enl;
    const giro = Math.min(1, d / 45);
    const mira = Math.cos(giro * Math.PI); // 1 → −1 (de mirar a la ciudad a mirar al mar)
    const sw = Math.max(0, d - 45) * 2.2;
    const m = marchaGz(sw);
    const x = 1150 - sw * 0.42;
    return (
      <AbsoluteFill style={{ background: "#000" }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <GzDefs flip={mira < 0} />
          <Cielo horizonte={720} id="e3" />
          <Mar x0={-100} x1={480} y0={720} y1={1080} t={f} />
          <Skyline suelo={720} x0={460} semilla={12} />
          <rect x={460} y={720} width={1600} height={360} fill="#5D5566" />
          {/* humo de la avenida quemada (a la derecha) */}
          {[0, 1, 2].map((i) => (
            <ellipse key={i} cx={1600 + i * 40} cy={640 - i * 90 - d * 0.6} rx={60 + i * 30} ry={40 + i * 20} fill="#3A3440" opacity={0.5} />
          ))}
          {[
            [520, 150, 170],
            [700, 130, 140],
            [1350, 160, 200],
            [1540, 120, 160],
            [1700, 180, 190],
          ].map(([bx, w, h], i) => (
            <Edificio key={i} x={bx} suelo={950} w={w} h={h} semilla={60 + i} />
          ))}
          <rect x={460} y={950} width={1600} height={130} fill={C.asfalto} />
          <Godzilla x={x} y={970} escala={0.5} mira={mira >= 0 ? Math.max(0.12, mira) : Math.min(-0.12, mira)} pose={{ ...m, cola: Math.sin(giro * Math.PI) * 14, colaAmp: 10, colaOnda: d * 0.12 }} />
          <Polvo t={f} t0={r.enl + 50} x={x} y={960} ancho={300} semilla={31} />
        </svg>
        <Indicador ronda={3} />
        <Efecto archivo="pisada" en={r.enl + 50} vol={0.5} />
        <Efecto archivo="cola" en={r.enl + 10} vol={0.5} />
      </AbsoluteFill>
    );
  }

  // ----- vista elevada de la calle (opciones, cuenta, consecuencias)
  const boca0 = bocaGz(pose);
  const bx = GZ_X + boca0[0] * GZ_E;
  const by = GZ_Y + boca0[1] * GZ_E;
  const hazX = interp(f, [disparo, disparo + 34], [560, 2100]);
  const hazOn = f >= disparo && f < finHaz;
  const hazO = hazOn ? Math.min(1, (f - disparo) / 3) * (1 - prog(f, finHaz - 12, 12)) : 0;
  const quemado = f >= disparo + 10 ? 1 : 0;
  const s = sacudida(f, disparo, 12, 30);
  const reflejo = brillo * 0.25 + hazO * 0.35;

  // avatar 1: completa el desplazamiento por el corredor lateral ANTES del disparo
  const sale1 = r.rev + 2;
  const d1 = Math.max(0, Math.min(f - sale1, 34));
  const x1 = 1255 + d1 * 3.2;
  const y1 = 842 + d1 * 4.2;
  const corre1 = f >= sale1 && f < sale1 + 34;

  const kH = prog(f, r.cue("revela", "linea"), 14) * (1 - prog(f, r.cue("revela", "camion") - 4, 14));
  const kT = prog(f, r.cue("revela", "camion") - 4, 14) * (1 - prog(f, r.cue("revela", "pista") - 4, 14));
  const kP = prog(f, r.cue("revela", "pista") - 4, 14) * (1 - prog(f, r.enl - 20, 16));
  const zoom = 1 + 0.15 * (kH + kT) + 0.12 * kP;
  const cx = 960 + (1270 - 960) * kH + (910 - 960) * kT + (500 - 960) * kP;
  const cy = 600 + (860 - 600) * kH + (750 - 600) * kT + (450 - 600) * kP;

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <GzDefs />
        <defs>
          <filter id="haz-halo" x="-10%" y="-200%" width="120%" height="500%">
            <feGaussianBlur stdDeviation="16" />
          </filter>
        </defs>
        <Camara zoom={zoom} cx={cx} cy={cy} dx={s.x} dy={s.y}>
          <Cielo horizonte={690} id="r3" />
          <Mar x0={-100} x1={420} y0={690} y1={700} t={f} />
          <Skyline suelo={690} x0={400} semilla={14} />
          {[
            [440, 170, 160],
            [640, 190, 200],
            [860, 150, 150],
            [1040, 210, 220],
            [1290, 170, 170],
            [1490, 200, 210],
            [1720, 190, 180],
          ].map(([x, w, h], i) => (
            <Edificio key={i} x={x} suelo={AV_Y0 - 6} w={w} h={h} semilla={80 + i} />
          ))}
          <rect x={-100} y={AV_Y0 - 10} width={2100} height={10} fill={C.acera} />
          <rect x={-100} y={AV_Y0} width={2100} height={AV_Y1 - AV_Y0} fill={C.asfalto} />
          {Array.from({ length: 16 }).map((_, i) => (
            <rect key={i} x={i * 130 + 20} y={758} width={70} height={5} fill={C.linea} opacity={0.75} />
          ))}
          {/* reflejo azul sobre la avenida */}
          <rect x={-100} y={AV_Y0} width={2100} height={AV_Y1 - AV_Y0} fill={C.azul} opacity={reflejo} />
          {/* huella de calor que deja el haz (persiste) */}
          {f >= disparo ? <rect x={560} y={HAZ_Y - 14} width={Math.max(0, Math.min(hazX, 2100) - 560)} height={28} fill="#1A1416" opacity={0.85} /> : null}
          {f >= disparo ? <rect x={560} y={HAZ_Y - 4} width={Math.max(0, Math.min(hazX, 2100) - 560)} height={8} fill="#FF9A4A" opacity={Math.max(0.25, 1 - (f - disparo) / 120)} /> : null}
          <rect x={-100} y={AV_Y1} width={2100} height={30} fill={C.acera} />
          {/* manzanas cercanas (techos) y el corredor lateral en diagonal */}
          <path d={`M-100,850 L${CALLE_X},850 L${CALLE_X + 180},1080 L-100,1080 Z`} fill="#2A5666" />
          <path d={`M${CALLE_X + 140},850 L2100,850 L2100,1080 L${CALLE_X + 320},1080 Z`} fill="#2A5666" />
          <path d={`M${CALLE_X},850 L${CALLE_X + 140},850 L${CALLE_X + 320},1080 L${CALLE_X + 180},1080 Z`} fill={C.acera} />
          <rect x={-100} y={850} width={2200} height={8} fill={C.edificioLuz} />
          {[
            [120, 900],
            [520, 940],
            [1560, 930],
          ].map(([x, y], i) => (
            <rect key={i} x={x} y={y} width={120} height={60} fill="#21485A" />
          ))}
          <Camion x={820} suelo={790} quemado={quemado} escala={0.95} />
          {quemado ? <Chispas t={f} t0={disparo + 10} x={910} y={720} n={16} semilla={33} /> : null}
          {quemado ? <Polvo t={f} t0={disparo + 12} x={910} y={700} ancho={160} n={10} semilla={34} color="#2E2830" dur={260} /> : null}
          {/* Godzilla en la avenida, del lado del mar, apuntando a lo largo de ella */}
          <Godzilla x={GZ_X} y={GZ_Y} escala={GZ_E} pose={pose} />
          {/* aliento atómico: sale de la boca hacia la avenida ya mostrada */}
          {hazO > 0 ? (
            <g opacity={hazO}>
              <path d={`M${bx},${by} L${hazX},${HAZ_Y - 22} L${hazX},${HAZ_Y + 22} Z`} fill={C.azul} filter="url(#haz-halo)" />
              <path d={`M${bx},${by - 6} L${hazX},${HAZ_Y - 12} L${hazX},${HAZ_Y + 12} L${bx},${by + 6} Z`} fill={C.azul} />
              <path d={`M${bx},${by - 2} L${hazX},${HAZ_Y - 4} L${hazX},${HAZ_Y + 4} L${bx},${by + 2} Z`} fill={C.azulBlanco} />
              <circle cx={bx} cy={by} r={18} fill={C.azulBlanco} />
            </g>
          ) : null}
          {/* alternativas de la simulación en el punto de decisión */}
          <Disolver t={f} t0={r.rev} x={900} y={712} alto={50}>
            <Avatar id={2} x={1012} y={790} escala={0.28} expr="alerta" />
          </Disolver>
          <Disolver t={f} t0={r.rev} x={1330} y={800} alto={50}>
            <Avatar id={3} x={1330} y={800} escala={0.28} vista="perfil" expr="alerta" />
          </Disolver>
          <Avatar id={1} x={x1} y={y1} escala={0.28} vista={corre1 ? "perfil" : "frente"} pose={corre1 ? marchaAv(d1 * 14, { correr: true }) : { agachado: f > sale1 + 34 ? 0.3 : 0 }} expr="alerta" />
          <Pin n={1} x={1450} y={960} px={1300} py={905} t={f} aparece={r.aparece[0]} marca={r.marca} valida={1} />
          <Pin n={2} x={760} y={590} px={1000} py={760} t={f} aparece={r.aparece[1]} marca={r.marca} valida={1} />
          <Pin n={3} x={1640} y={620} px={1560} py={765} t={f} aparece={r.aparece[2]} marca={r.marca} valida={1} />
        </Camara>
      </svg>
      <Indicador ronda={3} />
      <Tarjetas ronda={3} etiquetas={["Salida lateral", "Detrás del camión", "Correr por la avenida"]} valida={1} aparece={r.aparece} marca={r.marca} sale={r.enl - 10} />
      <Cuenta desde={r.cuenta} />
      <Detalle x={96} y={610} w={500} h={320} titulo="DETALLE · CORREDOR LATERAL" desde={disparo - 6} hasta={r.enl - 12} vista="-110 -215 220 140">
        <rect x={-200} y={-300} width={400} height={300} fill="#2F5868" />
        <rect x={-200} y={-80} width={400} height={80} fill={C.acera} />
        <rect x={60} y={-300} width={140} height={300} fill={C.azul} opacity={hazO * 0.6} />
        <rect x={-200} y={-300} width={140} height={220} fill={C.edificioOscuro} />
        <Avatar id={1} x={-10} y={-80} escala={0.7} pose={{ agachado: 0.3 }} expr={f > finHaz ? "alivio" : "alerta"} />
      </Detalle>
      <Efecto archivo="zumbido" en={corte} vol={0.45} dur={r.rev - corte + 40} />
      <Efecto archivo="disolver" en={r.rev} vol={0.35} />
      <Efecto archivo="pasos" en={sale1} vol={0.35} />
      <Efecto archivo="aliento" en={disparo - 4} vol={0.7} dur={120} />
      <Efecto archivo="explosion" en={disparo + 10} vol={0.7} />
      <Efecto archivo="marca" en={r.marca} vol={0.5} />
    </AbsoluteFill>
  );
};
