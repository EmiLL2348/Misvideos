/**
 * RONDA 4 — LA COLA TAMBIÉN CUENTA (respuesta: 2, esperar a que pase)
 * Desde un cruce lateral protegido (soportales). Godzilla avanza hacia el puerto
 * (izquierda); sus piernas ya pasaron, pero la cola sigue barriendo el bulevar.
 * Escala real: a esta distancia una persona mide ≈ 50 px y Godzilla ≈ 2700 px,
 * así que solo se ven la cola (unida a la cadera, fuera de cuadro arriba) y el bulevar.
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Avatar, marchaAv } from "./Avatares";
import { Cielo, Edificio, Escombros, Mar, Polvo, Skyline } from "./Escenario";
import { C, F_ROTULO, interp, prog, sacudida } from "./estilo";
import { Godzilla, GzDefs, marchaGz } from "./Godzilla";
import { Camara, Cuenta, Detalle, Efecto, Indicador, Pin, Tarjetas, useHudRonda } from "./Hud";
import { Disolver } from "./Ronda1";
import { VistaPuerto } from "./Ronda5";

const BV_Y0 = 650; // borde lejano del bulevar
const BV_Y1 = 830; // borde cercano
const MEDIANA = 740;
const POSTE_X = 600;
const CRUCE_X0 = 900;
const CRUCE_X1 = 1060;
const GZ_E = 2.7;

export const Ronda4: React.FC = () => {
  const f = useCurrentFrame();
  const r = useHudRonda(4);
  const t = r.te(f);

  if (f >= r.enl) return <VistaPuerto t={f - r.enl} enlace />;

  // posición de la cadera (fuera de cuadro a la izquierda): avanza hacia el puerto
  const X = (() => {
    if (f < r.rev) return interp(t, [r.opc, r.te(r.rev)], [-760, -1000]);
    return interp(f, [r.rev, r.rev + 200], [-1000, -2650]);
  })();
  const recorrido = (-760 - X) / GZ_E;
  const m = marchaGz(recorrido + 80);
  const onda = t * 0.07;
  const poseGz = { ...m, colaAmp: 5, colaOnda: onda, cola: -16 };

  // el poste cae cuando la cola lo alcanza (hacia la izquierda, sobre la calzada)
  const golpe = r.rev + 18;
  const caida = f < golpe ? 0 : Math.min(1, ((f - golpe) / 16) ** 2);
  const angPoste = -82 * caida;
  const s = sacudida(f, golpe + 16, 8, 10);

  // avatar 2 espera fuera del recorrido y cruza cuando pasó TODA la cola
  const libre = r.rev + 205;
  const d2 = Math.max(0, f - libre);
  const ruta2 = (() => {
    // soportal (760,1040) → inicio del cruce (980,845) → otro lado (980,655)
    const v = 3.2;
    const L1 = Math.hypot(220, 195);
    const L2 = 190;
    const dist = d2 * v;
    if (dist < L1) return { x: 760 + (220 * dist) / L1, y: 1040 - (195 * dist) / L1, esc: 0.45 - 0.17 * (dist / L1) };
    const k = Math.min(1, (dist - L1) / L2);
    return { x: 980, y: 845 - 190 * k, esc: 0.28 - 0.06 * k };
  })();
  const camina2 = d2 > 0 && ruta2.y > 656;

  const kC = prog(f, r.cue("revela", "faltaba"), 14) * (1 - prog(f, r.cue("revela", "poste") - 4, 14));
  const kP = prog(f, r.cue("revela", "poste") - 4, 14) * (1 - prog(f, r.cue("revela", "esperaste") - 4, 14));
  const zoom = 1 + 0.14 * (kC + kP);
  const cx = 960 + (980 - 960) * kC + (POSTE_X - 960) * kP;
  const cy = 600 + (740 - 600) * kC + (700 - 600) * kP;

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <GzDefs flip />
        <Camara zoom={zoom} cx={cx} cy={cy} dx={s.x} dy={s.y}>
          <Cielo horizonte={600} id="r4" />
          <Mar x0={-100} x1={380} y0={600} y1={640} t={f} />
          <Skyline suelo={620} x0={360} semilla={22} />
          {[
            [380, 200, 170],
            [600, 180, 210],
            [800, 110, 150],
            [1080, 200, 230],
            [1300, 180, 180],
            [1500, 220, 240],
            [1740, 200, 200],
          ].map(([x, w, h], i) => (
            <Edificio key={i} x={x} suelo={BV_Y0 - 8} w={w} h={h} semilla={100 + i} />
          ))}
          {/* salida al otro lado del bulevar */}
          <rect x={930} y={560} width={130} height={82} fill="#E9B48C" />
          <rect x={940} y={520} width={110} height={34} rx={5} fill={C.ambar} />
          <text x={995} y={544} textAnchor="middle" fontFamily={F_ROTULO} fontWeight={900} fontSize={17} fill={C.tinta}>
            EVACUACIÓN
          </text>
          <rect x={-100} y={BV_Y0 - 10} width={2100} height={10} fill={C.acera} />
          <rect x={-100} y={BV_Y0} width={2100} height={BV_Y1 - BV_Y0} fill={C.asfalto} />
          <rect x={-100} y={MEDIANA - 6} width={2100} height={12} fill={C.aceraClara} />
          {Array.from({ length: 8 }).map((_, i) => (
            <rect key={i} x={CRUCE_X0 + 10} y={BV_Y0 + 8 + i * 22} width={CRUCE_X1 - CRUCE_X0 - 20} height={11} fill={C.linea} opacity={0.85} />
          ))}
          {/* poste en la mediana, dentro del recorrido de la cola */}
          <g transform={`rotate(${angPoste} ${POSTE_X} ${MEDIANA})`}>
            <rect x={POSTE_X - 6} y={MEDIANA - 210} width={12} height={210} fill="#3A3A44" />
            <path d={`M${POSTE_X},${MEDIANA - 206} L${POSTE_X + 60},${MEDIANA - 214}`} stroke="#3A3A44" strokeWidth={8} />
            <rect x={POSTE_X + 52} y={MEDIANA - 216} width={26} height={10} fill={C.ambar} />
          </g>
          {caida > 0 ? <Escombros t={f} t0={golpe + 14} x={POSTE_X - 150} y={MEDIANA - 10} suelo={MEDIANA + 4} n={8} semilla={41} tam={8} color="#3A3A44" dispersion={80} /> : null}
          <Polvo t={f} t0={golpe + 14} x={POSTE_X - 140} y={MEDIANA} ancho={260} n={10} semilla={42} />
          {/* Godzilla: la cadera queda fuera de cuadro; la cola nace de ella y barre el bulevar */}
          <Godzilla x={X} y={MEDIANA} escala={GZ_E} mira={-1} pose={poseGz} />
          <Polvo t={f} t0={r.rev + 60} x={1000} y={MEDIANA} ancho={500} n={12} semilla={43} dur={140} />
          <rect x={-100} y={BV_Y1} width={2100} height={50} fill={C.acera} />
          {/* explanada cercana y soportales (cruce lateral protegido) */}
          <rect x={-100} y={880} width={2100} height={200} fill="#857A86" />
          <rect x={360} y={860} width={560} height={26} fill="#3B3440" />
          {[380, 560, 740, 900].map((x) => (
            <rect key={x} x={x - 14} y={886} width={28} height={200} fill="#5A4E5E" />
          ))}
          {/* alternativas de la simulación */}
          <Disolver t={f} t0={r.rev} x={960} y={845} alto={60}>
            <Avatar id={1} x={960} y={845} escala={0.3} vista="perfil" mira={-1} expr="alerta" />
          </Disolver>
          <Disolver t={f} t0={r.rev} x={640} y={845} alto={60}>
            <Avatar id={3} x={640} y={845} escala={0.3} expr="alerta" />
          </Disolver>
          {ruta2.y > 660 || d2 === 0 ? (
            <Avatar id={2} x={ruta2.x} y={ruta2.y} escala={ruta2.esc} vista={camina2 ? "perfil" : "frente"} pose={camina2 ? marchaAv(d2 * 9) : {}} expr={d2 > 0 ? "decidido" : "alerta"} />
          ) : null}
          <Pin n={1} x={1180} y={760} px={985} py={740} t={f} aparece={r.aparece[0]} marca={r.marca} valida={2} />
          <Pin n={2} x={520} y={935} px={745} py={1000} t={f} aparece={r.aparece[1]} marca={r.marca} valida={2} />
          <Pin n={3} x={430} y={560} px={POSTE_X - 4} py={600} t={f} aparece={r.aparece[2]} marca={r.marca} valida={2} />
        </Camara>
      </svg>
      <Indicador ronda={4} />
      <Tarjetas ronda={4} etiquetas={["Cruzar ahora", "Esperar a que pase", "Subir al poste"]} valida={2} aparece={r.aparece} marca={r.marca} sale={r.enl - 10} />
      <Cuenta desde={r.cuenta} />
      <Detalle x={1304} y={600} w={520} h={320} titulo="DETALLE · SOPORTALES" desde={r.rev + 20} hasta={libre - 10} vista="-120 -225 240 150">
        <rect x={-200} y={-300} width={400} height={300} fill="#E3A985" />
        <rect x={-200} y={-300} width={400} height={170} fill={C.gz} transform={`translate(${-((f - r.rev) * 3) % 120},0)`} />
        <rect x={-200} y={-130} width={400} height={50} fill={C.asfalto} />
        <rect x={-200} y={-80} width={400} height={80} fill="#857A86" />
        <rect x={-110} y={-200} width={16} height={120} fill="#5A4E5E" />
        <rect x={94} y={-200} width={16} height={120} fill="#5A4E5E" />
        <rect x={-200} y={-214} width={400} height={16} fill="#3B3440" />
        <Avatar id={2} x={0} y={-80} escala={0.62} expr="alerta" />
      </Detalle>
      <Efecto archivo="pisada" en={r.opc + 20} vol={0.4} />
      <Efecto archivo="cola" en={r.opc + 60} vol={0.35} />
      <Efecto archivo="disolver" en={r.rev} vol={0.35} />
      <Efecto archivo="cola" en={r.rev + 4} vol={0.8} />
      <Efecto archivo="poste" en={golpe + 14} vol={0.7} />
      <Efecto archivo="marca" en={r.marca} vol={0.5} />
      <Efecto archivo="pasos" en={libre} vol={0.35} />
    </AbsoluteFill>
  );
};
