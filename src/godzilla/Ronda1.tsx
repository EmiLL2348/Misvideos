/**
 * RONDA 1 — EL PRIMER PASO (respuesta: 2, patio lateral)
 * Avenida portuaria. Plano bajo del pie → plano general → plano elevado estable.
 * El autobús está EN la avenida y la pasarela la CRUZA; el patio está retirado,
 * fuera del volumen del pie y sin objetos elevados encima.
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Avatar, marchaAv } from "./Avatares";
import { Autobus, Cielo, Edificio, Escombros, Mar, Polvo, Skyline } from "./Escenario";
import { C, F_ROTULO, azar, interp, prog, sacudida, suave } from "./estilo";
import { Godzilla, GzDefs, PieDesdeArriba } from "./Godzilla";
import { Camara, Cuenta, Detalle, Efecto, Indicador, Pin, Tarjetas, useHudRonda } from "./Hud";

/** Disolución de simulación: la alternativa descartada se desvanece en píxeles azules ANTES del impacto. */
export const Disolver: React.FC<{ t: number; t0: number; x: number; y: number; alto?: number; children: React.ReactNode }> = ({ t, t0, x, y, alto = 44, children }) => {
  const k = Math.max(0, Math.min(1, (t - t0) / 10));
  if (k >= 1 && t - t0 > 30) return null;
  const r = azar(Math.round(x * 7 + y));
  return (
    <g>
      <g opacity={1 - k}>{children}</g>
      {k > 0
        ? Array.from({ length: 14 }).map((_, i) => {
            const px = x + (r() * 2 - 1) * alto * 0.3;
            const py = y - r() * alto - (t - t0) * (0.6 + r());
            const o = Math.max(0, 1 - (t - t0) / 30);
            return <rect key={i} x={px} y={py} width={4} height={4} fill={C.azul} opacity={o} />;
          })
        : null}
    </g>
  );
};

// geometría del plano elevado
const AV_Y0 = 556; // borde lejano de la avenida
const AV_Y1 = 760; // borde cercano
const PIE_X = 850;
const PIE_SUELO = 640;

const Pasarela: React.FC<{ t: number; rota: number }> = ({ t, rota }) => {
  // pasarela peatonal que cruza la avenida a 70 px de altura (oblicua)
  const caida = rota < 0 ? 0 : Math.min(1, ((t - rota) / 12) ** 2);
  const H = 70 * (1 - caida);
  const tramo = (y0: number, y1: number, inclina: number) => (
    <g transform={`rotate(${inclina * caida} ${1040} ${(y0 + y1) / 2})`}>
      <path d={`M1000,${y0 - H} L1080,${y0 - H} L1080,${y1 - H} L1000,${y1 - H} Z`} fill={C.concreto} stroke={C.concretoOscuro} strokeWidth={3} />
      <path d={`M1000,${y0 - H} L1000,${y1 - H}`} stroke="#E8E2D6" strokeWidth={4} />
      <path d={`M1080,${y0 - H - 16} L1080,${y1 - H - 16}`} stroke={C.concretoOscuro} strokeWidth={4} />
      <path d={`M1002,${y0 - H - 16} L1002,${y1 - H - 16}`} stroke="#E8E2D6" strokeWidth={3} />
      {Array.from({ length: Math.floor((y1 - y0) / 16) }).map((_, i) => (
        <g key={i}>
          <line x1={1002} y1={y0 - H + i * 16} x2={1002} y2={y0 - H - 16 + i * 16} stroke="#E8E2D6" strokeWidth={2} />
          <line x1={1080} y1={y0 - H + i * 16} x2={1080} y2={y0 - H - 16 + i * 16} stroke={C.concretoOscuro} strokeWidth={2} />
        </g>
      ))}
    </g>
  );
  const poste = (yg: number, i: number) => {
    const tilt = caida * (i % 2 === 0 ? 24 : -18);
    return (
      <g key={yg} transform={`rotate(${tilt} 1040 ${yg})`}>
        <rect x={1030} y={yg - 70} width={20} height={70} fill={C.concretoOscuro} />
      </g>
    );
  };
  return (
    <g>
      {[528, 658, 788].map((yg, i) => poste(yg, i))}
      {/* escaleras en los extremos, apoyadas en las aceras */}
      {/* escaleras de acceso apoyadas en ambas aceras */}
      <path d="M1080,458 L1150,528 L1170,528 L1100,458 Z" fill={C.concretoOscuro} />
      <path d="M1080,718 L1150,788 L1170,788 L1100,718 Z" fill={C.concretoOscuro} />
      {tramo(528, 658, -6)}
      {tramo(658, 788, 7)}
    </g>
  );
};

const Patio: React.FC = () => (
  <g>
    {/* patio abierto, retirado de la avenida (sin nada encima) */}
    <rect x={1340} y={846} width={480} height={234} fill="#B7A79A" />
    {Array.from({ length: 12 }).map((_, i) => (
      <line key={i} x1={1340 + i * 40} y1={846} x2={1340 + i * 40} y2={1080} stroke="#A2938A" strokeWidth={2} />
    ))}
    <rect x={1340} y={836} width={480} height={12} fill="#8E8080" />
    <rect x={1400} y={940} width={80} height={22} rx={4} fill="#6E8A5E" />
    <rect x={1660} y={1000} width={110} height={16} fill="#7A5A44" />
    <rect x={1640} y={930} width={90} height={22} rx={4} fill="#6E8A5E" />
    {/* paso desde la acera cercana */}
    <rect x={1360} y={800} width={110} height={46} fill="#9C8F8C" />
  </g>
);

const TechosCercanos: React.FC = () => (
  <g>
    {[
      [0, 600],
      [640, 660],
    ].map(([x, w], i) => (
      <g key={i}>
        <rect x={x} y={806} width={w} height={274} fill="#2A5666" />
        <rect x={x} y={800} width={w} height={10} fill={C.edificioLuz} />
        <rect x={x + 60} y={870} width={70} height={40} fill="#3D6A79" />
        <rect x={x + w - 180} y={930} width={110} height={60} fill="#21485A" />
        <rect x={x + w - 170} y={940} width={40} height={40} fill="#4A7887" />
      </g>
    ))}
    <rect x={1300} y={806} width={40} height={274} fill="#2A5666" />
    <rect x={1820} y={806} width={100} height={274} fill="#2A5666" />
  </g>
);

export const Ronda1: React.FC = () => {
  const f = useCurrentFrame();
  const r = useHudRonda(1);
  const t = r.te(f);
  const corteB = 40;
  const corteC = r.opc;
  const impacto = r.rev + 8;

  // --- plano A: plano bajo del pie que avanza sobre una avenida (0 → 40)
  if (f < corteB) {
    const s = sacudida(f, 0, 16);
    const pieY = interp(f, [0, 40], [40, 90]);
    return (
      <AbsoluteFill style={{ background: "#000" }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <GzDefs />
          <Camara dx={s.x} dy={s.y}>
            <Cielo horizonte={560} id="a" />
            <Skyline suelo={560} semilla={3} />
            {/* calzada en perspectiva hacia el punto de fuga */}
            <path d="M940,540 L980,540 L1760,1080 L160,1080 Z" fill={C.asfalto} />
            <path d="M958,545 L962,545 L980,1080 L940,1080 Z" fill={C.linea} opacity={0.7} />
            <path d="M0,560 L900,540 L160,1080 L0,1080 Z" fill={C.acera} />
            <path d="M1920,560 L1020,540 L1760,1080 L1920,1080 Z" fill={C.acera} />
            {/* fachadas laterales en perspectiva */}
            <path d="M0,-40 L860,430 L860,545 L0,700 Z" fill={C.edificio} />
            <path d="M1920,-40 L1060,430 L1060,545 L1920,700 Z" fill={C.edificioOscuro} />
            {Array.from({ length: 7 }).map((_, i) => (
              <path key={i} d={`M${i * 120},${-40 + i * 66} L${i * 120},${700 - i * 22}`} stroke={C.edificioLuz} strokeWidth={4} opacity={0.5} />
            ))}
            {/* hueco del patio a la derecha */}
            <path d="M1400,250 L1250,330 L1250,545 L1400,600 Z" fill="#E9B48C" opacity={0.9} />
            {/* pasarela que cruza la avenida */}
            <rect x={860} y={455} width={200} height={16} fill={C.concreto} />
            <rect x={880} y={471} width={10} height={70} fill={C.concretoOscuro} />
            <rect x={1030} y={471} width={10} height={70} fill={C.concretoOscuro} />
            {/* autobús de frente, en la calzada */}
            <rect x={900} y={505} width={70} height={52} rx={6} fill="#E0773A" />
            <rect x={906} y={512} width={58} height={22} fill="#2C4C63" />
            {/* sombra y pie que avanza */}
            <ellipse cx={960} cy={720} rx={520} ry={120} fill="#000" opacity={0.35} />
            <PieDesdeArriba x={960} y={pieY + 200} escala={1.15} alturaFuera={700} />
            <Polvo t={f} t0={0} x={960} y={560} ancho={700} semilla={11} />
            {/* números pequeños desde el primer fotograma */}
            {[
              [935, 470, 1],
              [1330, 420, 2],
              [960, 420, 3],
            ].map(([x, y, n]) => (
              <g key={n} transform={`translate(${x === 935 ? 860 : x},${y === 470 ? 600 : y})`}>
                <circle r={30} fill="rgba(12,10,26,0.8)" stroke="#FFF8EE" strokeWidth={4} />
                <text y={15} textAnchor="middle" fontFamily={F_ROTULO} fontWeight={900} fontSize={42} fill="#FFF8EE">
                  {n}
                </text>
              </g>
            ))}
          </Camara>
        </svg>
        <Efecto archivo="pisada" en={0} vol={0.75} />
        <Efecto archivo="temblor" en={0} vol={0.5} />
      </AbsoluteFill>
    );
  }

  // --- plano B: plano general con escala (40 → opciones)
  if (f < corteC) {
    const s = sacudida(f, corteB + 14, 8, 10);
    const k = suave(f, corteB, corteC);
    return (
      <AbsoluteFill style={{ background: "#000" }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <GzDefs />
          <Camara dx={s.x} dy={s.y} zoom={1 + 0.05 * k} cx={1000} cy={600}>
            <Cielo horizonte={700} id="b" />
            <Mar x0={-100} x1={560} y0={700} y1={1080} t={f} />
            <Skyline suelo={700} x0={520} semilla={9} />
            <rect x={520} y={700} width={1500} height={380} fill="#5D5566" />
            {[
              [560, 160, 220],
              [740, 140, 170],
              [1240, 170, 260],
              [1440, 130, 200],
              [1600, 190, 240],
              [1810, 150, 180],
            ].map(([x, w, h], i) => (
              <Edificio key={i} x={x} suelo={940} w={w} h={h} semilla={20 + i} />
            ))}
            <rect x={520} y={940} width={1500} height={140} fill={C.asfalto} />
            <Godzilla x={1000} y={960} escala={0.66} pose={{ piernaCerca: [interp(f, [corteB, corteC], [120, 190]), -170], piernaLejos: [-60, -55], inclin: 3, colaAmp: 4, colaOnda: f * 0.05 }} />
            {[
              [480, 980, 1],
              [700, 1000, 2],
            ].map(([x, y], i) => (
              <rect key={i} x={x} y={y} width={30} height={10} fill="#1B1B1F" />
            ))}
            <Polvo t={f} t0={corteB + 12} x={960} y={950} ancho={420} semilla={4} />
          </Camara>
        </svg>
        <Efecto archivo="rugido" en={corteB + 4} vol={0.55} dur={120} />
      </AbsoluteFill>
    );
  }

  // --- plano C: plano elevado estable de la avenida (opciones, cuenta y consecuencias)
  const pieY = (() => {
    if (f < r.rev) return interp(t, [corteC, r.te(r.rev)], [300, 430]);
    // cae con gravedad en 8 fotogramas
    const k = Math.min(1, (f - r.rev) / 8);
    return 430 + (PIE_SUELO - 430) * k * k;
  })();
  const pieCaido = f >= impacto;
  const s = sacudida(f, impacto, 22, 16);
  const zoom = (() => {
    if (f < r.rev + 20) return { z: 1, cx: 960, cy: 600 };
    const enBus = prog(f, r.cue("revela", "autobus"), 14) * (1 - prog(f, r.cue("revela", "pasarela") - 4, 14));
    const enPas = prog(f, r.cue("revela", "pasarela") - 4, 14) * (1 - prog(f, r.cue("revela", "patio") - 4, 14));
    const enPat = prog(f, r.cue("revela", "patio") - 4, 14) * (1 - prog(f, r.enl, 20));
    const z = 1 + 0.14 * (enBus + enPas + enPat);
    const cx = 960 + (700 - 960) * enBus + (1040 - 960) * enPas + (1560 - 960) * enPat;
    const cy = 600 + (650 - 600) * enBus + (620 - 600) * enPas + (920 - 600) * enPat;
    return { z, cx, cy };
  })();
  const sombra = interp(pieY, [300, PIE_SUELO], [0.18, 0.5]);
  const rS = interp(pieY, [300, PIE_SUELO], [300, 230]);
  const sale2 = r.enl + 20;
  const av2 = f < sale2 ? null : marchaAv((f - sale2) * 5.5, { correr: true });
  const x2 = f < sale2 ? 1560 : Math.min(2000, 1560 + (f - sale2) * 5.5 * 0.25);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <GzDefs />
        <Camara zoom={zoom.z} cx={zoom.cx} cy={zoom.cy} dx={s.x} dy={s.y}>
          <Cielo horizonte={420} id="c" />
          <Skyline suelo={420} semilla={5} alto={0.8} />
          {/* fila lejana de edificios (al otro lado de la avenida) */}
          {[
            [-20, 200, 250],
            [200, 170, 200],
            [390, 230, 270],
            [640, 180, 220],
            [840, 210, 250],
            [1070, 160, 190],
            [1250, 240, 280],
            [1510, 190, 230],
            [1720, 220, 260],
          ].map(([x, w, h], i) => (
            <Edificio key={i} x={x} suelo={520} w={w} h={h} semilla={40 + i} />
          ))}
          <rect x={0} y={520} width={1920} height={AV_Y0 - 520} fill={C.acera} />
          <rect x={0} y={AV_Y0} width={1920} height={AV_Y1 - AV_Y0} fill={C.asfalto} />
          {Array.from({ length: 16 }).map((_, i) => (
            <rect key={i} x={i * 130 + 20} y={655} width={70} height={6} fill={C.linea} opacity={0.75} />
          ))}
          <rect x={0} y={AV_Y1} width={1920} height={40} fill={C.acera} />
          <TechosCercanos />
          <Patio />
          {/* sombra del pie sobre la avenida (crece al bajar) */}
          <ellipse cx={PIE_X} cy={PIE_SUELO + 50} rx={rS + 60} ry={rS * 0.42} fill="#000" opacity={sombra} />
          {/* autobús: queda aplastado bajo el pie */}
          <Autobus x={600} suelo={705} aplastado={pieCaido ? 1 : 0} />
          <Pasarela t={f} rota={pieCaido ? impacto : -1} />
          {/* alternativas de la simulación en sus puntos (escala real ≈ 44 px) */}
          {f < r.rev + 30 ? (
            <Disolver t={f} t0={r.rev} x={760} y={790}>
              <Avatar id={1} x={760} y={790} escala={0.25} expr="alerta" />
            </Disolver>
          ) : null}
          {f < r.rev + 30 ? (
            <Disolver t={f} t0={r.rev} x={1040} y={640}>
              <Avatar id={3} x={1040} y={640} escala={0.25} expr="alerta" />
            </Disolver>
          ) : null}
          {x2 < 1960 ? <Avatar id={2} x={x2} y={940} escala={0.25} vista={av2 ? "perfil" : "frente"} pose={av2 ?? { agachado: f > r.rev && f < r.enl ? 0.3 : 0 }} expr={f > r.rev + 40 ? "decidido" : "alerta"} /> : null}
          {/* pie de Godzilla (la pierna sale por arriba del cuadro) */}
          <PieDesdeArriba x={PIE_X} y={pieY} escala={1} alturaFuera={1200} />
          {pieCaido ? <Escombros t={f} t0={impacto} x={1040} y={600} suelo={700} n={14} semilla={8} /> : null}
          <Polvo t={f} t0={impacto} x={PIE_X} y={720} ancho={620} n={24} semilla={12} dur={150} />
          <Pin n={1} x={470} y={470} px={700} py={650} t={f} aparece={r.aparece[0]} marca={r.marca} valida={2} />
          <Pin n={2} x={1440} y={1000} px={1560} py={925} t={f} aparece={r.aparece[1]} marca={r.marca} valida={2} />
          <Pin n={3} x={1210} y={440} px={1045} py={560} t={f} aparece={r.aparece[2]} marca={r.marca} valida={2} />
        </Camara>
      </svg>
      <Indicador ronda={1} />
      <Tarjetas ronda={1} etiquetas={["Autobús", "Patio lateral", "Pasarela"]} valida={2} aparece={r.aparece} marca={r.marca} sale={r.cue("enlace", "ahora")} />
      <Cuenta desde={r.cuenta} />
      <Detalle x={96} y={600} w={520} h={330} titulo="DETALLE · PATIO LATERAL" desde={r.rev + 24} hasta={r.fin - 10} vista="-120 -230 240 150">
        <rect x={-200} y={-300} width={400} height={300} fill="#E8B48C" />
        <rect x={-200} y={-80} width={400} height={80} fill="#B7A79A" />
        <rect x={-200} y={-300} width={60} height={220} fill={C.edificio} />
        <rect x={140} y={-300} width={60} height={220} fill={C.edificioOscuro} />
        <circle cx={-60} cy={-140} r={60} fill="#C9B7AA" opacity={prog(f, r.rev + 24, 30) > 0 ? 0.5 * (1 - prog(f, r.rev + 60, 60)) : 0} />
        {f < r.enl ? (
          <Avatar id={2} x={10} y={-80} escala={0.75} pose={{ agachado: 0.3 * (1 - prog(f, r.rev + 70, 20)) }} expr={f < r.rev + 70 ? "alerta" : "alivio"} />
        ) : (
          <Avatar id={2} x={-30 + ((f - r.enl) * 1.2) % 240} y={-80} escala={0.75} vista="perfil" pose={marchaAv((f - r.enl) * 5, { correr: true })} expr="decidido" />
        )}
      </Detalle>
      {/* explicación de las reglas tras la primera ronda */}
      {f > r.cue("enlace", "quedan") - 4 && f < r.cue("enlace", "ahora") + 10 ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 380,
            textAlign: "center",
            zIndex: 42,
            opacity: Math.min(prog(f, r.cue("enlace", "quedan") - 4, 10), 1 - prog(f, r.cue("enlace", "ahora"), 10)),
          }}
        >
          <span style={{ fontFamily: F_ROTULO, fontWeight: 900, fontSize: 60, color: C.blanco, background: "rgba(12,10,26,0.82)", padding: "14px 30px", borderRadius: 16 }}>
            5 DECISIONES · <span style={{ color: "#FFD27A" }}>CUENTA TUS ACIERTOS</span>
          </span>
        </div>
      ) : null}
      {f > r.cue("enlace", "ahora") ? (
        <div style={{ position: "absolute", right: 96, top: 140, fontFamily: F_ROTULO, fontWeight: 900, fontSize: 52, color: C.blanco, zIndex: 42, opacity: prog(f, r.cue("enlace", "ahora"), 12), textShadow: "0 3px 12px rgba(0,0,0,0.7)" }}>
          HACIA LA TERMINAL →
        </div>
      ) : null}
      {/* audio de la ronda */}
      <Efecto archivo="temblor" en={corteC + 10} vol={0.25} />
      <Efecto archivo="pisada" en={impacto} vol={0.75} />
      <Efecto archivo="metal" en={impacto + 2} vol={0.6} />
      <Efecto archivo="derrumbe" en={impacto + 6} vol={0.5} />
      <Efecto archivo="disolver" en={r.rev} vol={0.35} />
      <Efecto archivo="marca" en={r.marca} vol={0.5} />
      <Efecto archivo="pasos" en={sale2} vol={0.3} />
    </AbsoluteFill>
  );
};
