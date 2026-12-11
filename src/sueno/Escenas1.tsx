/**
 * Gancho (noche), sección 1 (gráfica de horas + mini reto) y sección 2 (superpoderes).
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { F_ROTULO, clampI, interp, prog, rebote, suave } from "../kaiju/estilo";
import { interpolate } from "remotion";
import { CamaConLeo, Cuarto } from "./Cuarto";
import { Sfx } from "./Hud";
import { CabezaLeo, Cerebrito, Leo, LINEA } from "./Personajes";
import { TiempoZ } from "./tiempo";

/** Cámara: escala alrededor de (cx, cy) + desplazamiento. */
export const Lente: React.FC<{ z: number; cx: number; cy: number; dx?: number; dy?: number; children: React.ReactNode; filtro?: string }> = ({ z, cx, cy, dx = 0, dy = 0, children, filtro }) => (
  <AbsoluteFill style={{ transform: `translate(${dx}px, ${dy}px) scale(${z})`, transformOrigin: `${cx}px ${cy}px`, filter: filtro }}>{children}</AbsoluteFill>
);

const sombra = "0 6px 0 rgba(30,16,40,0.45), 0 10px 30px rgba(0,0,0,0.35)";

// ---------------------------------------------------------------- gancho
export const Noche: React.FC<{ t: TiempoZ }> = ({ t }) => {
  const f = useCurrentFrame();
  const g = t.seg("g");
  const cNoche = t.cue("g", "noche");
  const cMan = t.cue("g", "mañana");
  const cPas = t.cue("g", "pasado");
  const cVamos = t.cue("g", "Vamos");
  const cOjo = t.cue("g", "ojo");
  const z = interp(f, [g.inicioF, g.finF], [1.0, 1.12]);
  // calendario de la pared: HOY → MAÑANA → PASADO
  const pag = f < cMan ? 0 : f < cPas ? 1 : 2;
  const flip = pag === 0 ? 1 : prog(f, pag === 1 ? cMan : cPas, 8);
  const textos = ["HOY", "MAÑANA", "PASADO"];
  const sorpresa = f >= cNoche - 4;
  const mira: [number, number] = f < cMan ? [-0.7, -0.6] : f < cVamos ? [0.8, -0.5] : [0, 0];
  const eT = rebote(f, cVamos, 30, 12);
  const eW = rebote(f, cOjo, 30, 9);
  const titulo = f >= cVamos && f < cOjo + 6 ? 1 : 0;
  return (
    <AbsoluteFill>
      <Lente z={z} cx={1000} cy={640}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <Cuarto f={f} luz="noche" uid="n" />
          {/* calendario */}
          <g transform="translate(1040 190)">
            <rect x={0} y={0} width={170} height={150} rx={10} fill="#FFFFFF" stroke={LINEA} strokeWidth={4} />
            <rect x={0} y={0} width={170} height={40} rx={10} fill="#E8505B" stroke={LINEA} strokeWidth={4} />
            <circle cx={40} cy={4} r={7} fill={LINEA} />
            <circle cx={130} cy={4} r={7} fill={LINEA} />
            <g transform={`translate(85 40) scale(1 ${flip}) translate(-85 -40)`}>
              <text x={85} y={112} textAnchor="middle" fontFamily={F_ROTULO} fontWeight={900} fontSize={textos[pag].length > 3 ? 30 : 48} fill="#2A1C3E">
                {textos[pag]}
              </text>
            </g>
          </g>
          <CamaConLeo f={f} luz="noche" uid="nc" expr={sorpresa ? "sorpresa" : "feliz"} mira={mira} parpado={0} />
        </svg>
      </Lente>
      {/* título */}
      {titulo ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 150, display: "flex", justifyContent: "center", opacity: 1 - prog(f, cOjo, 6) }}>
          <div style={{ transform: `scale(${eT}) rotate(${(1 - eT) * -6}deg)`, textAlign: "center", fontFamily: F_ROTULO, fontWeight: 900, lineHeight: 1.0, padding: "22px 54px 30px", borderRadius: 40, background: "rgba(22,16,44,0.86)", border: "6px solid #FFD27A", boxShadow: "0 14px 40px rgba(0,0,0,0.4)" }}>
            <div style={{ fontSize: 58, color: "#FFD27A", textShadow: sombra, letterSpacing: 2 }}>¿QUÉ PASARÍA SI</div>
            <div style={{ fontSize: 112, color: "#FFF8EE", textShadow: sombra }}>DEJARAS DE DORMIR?</div>
          </div>
        </div>
      ) : null}
      {f >= cOjo ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 170, display: "flex", justifyContent: "center", opacity: 1 - prog(f, g.finF - 8, 8) }}>
          <div
            style={{
              transform: `scale(${eW}) rotate(${Math.sin((f - cOjo) / 3) * 2 * (1 - prog(f, cOjo + 20, 20))}deg)`,
              padding: "18px 44px",
              borderRadius: 999,
              background: "#E8505B",
              border: "7px solid #FFF8EE",
              boxShadow: "0 10px 0 rgba(90,20,30,0.5)",
              fontFamily: F_ROTULO,
              fontWeight: 900,
              fontSize: 70,
              color: "#FFFFFF",
              display: "flex",
              alignItems: "center",
              gap: 22,
            }}
          >
            <svg width={80} height={72} viewBox="0 0 80 72">
              <path d="M 40 4 L 76 68 L 4 68 Z" fill="#FFD27A" stroke="#FFFFFF" strokeWidth={5} strokeLinejoin="round" />
              <rect x={36} y={24} width={8} height={26} rx={4} fill="#2A1C3E" />
              <circle cx={40} cy={58} r={5} fill="#2A1C3E" />
            </svg>
            ¡NO LO INTENTES EN CASA!
          </div>
        </div>
      ) : null}
      <Sfx a="tictac" en={g.inicioF + 6} vol={0.35} dur={20} />
      <Sfx a="tictac" en={g.inicioF + 36} vol={0.3} dur={20} />
      <Sfx a="pop" en={cMan} vol={0.35} dur={20} />
      <Sfx a="pop" en={cPas} vol={0.35} dur={20} />
      <Sfx a="titulo" en={cVamos} vol={0.45} dur={90} />
      <Sfx a="alerta" en={cOjo} vol={0.4} dur={45} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- sección 1
const CabezaGenerica: React.FC<{ tipo: "teen" | "adulto"; f: number }> = ({ tipo, f }) => {
  const piel = tipo === "teen" ? "#E0A77E" : "#C98C68";
  const parp = (f + (tipo === "teen" ? 40 : 10)) % 110 < 3;
  return (
    <g>
      {tipo === "teen" ? <path d="M -70 10 Q -80 -70 0 -82 Q 80 -70 70 10 Q 60 -30 0 -40 Q -60 -30 -70 10 Z" fill="#2E2A4A" /> : null}
      <ellipse cx={0} cy={0} rx={62} ry={70} fill={piel} stroke={LINEA} strokeWidth={4} />
      {tipo === "teen" ? (
        <path d="M -62 -10 Q -58 -74 0 -76 Q 58 -74 64 -6 Q 30 -46 -10 -40 Q -40 -36 -62 -10 Z" fill="#2E2A4A" stroke={LINEA} strokeWidth={3.5} />
      ) : (
        <path d="M -60 -20 Q -50 -76 0 -74 Q 54 -76 62 -20 Q 40 -50 0 -52 Q -36 -52 -60 -20 Z" fill="#8A8A8A" stroke={LINEA} strokeWidth={3.5} />
      )}
      <ellipse cx={-22} cy={0} rx={8} ry={parp ? 1.5 : 10} fill={LINEA} />
      <ellipse cx={22} cy={0} rx={8} ry={parp ? 1.5 : 10} fill={LINEA} />
      {tipo === "adulto" ? (
        <g fill="none" stroke={LINEA} strokeWidth={4}>
          <circle cx={-22} cy={0} r={18} />
          <circle cx={22} cy={0} r={18} />
          <line x1={-4} y1={0} x2={4} y2={0} />
        </g>
      ) : null}
      <path d="M -16 34 Q 0 46 16 34" stroke={LINEA} strokeWidth={5} fill="none" strokeLinecap="round" />
    </g>
  );
};

export const Grafica: React.FC<{ t: TiempoZ }> = ({ t }) => {
  const f = useCurrentFrame();
  const a = t.seg("s1a");
  const b = t.seg("s1b");
  const cN = t.cue("s1a", "niños");
  const cT = t.cue("s1a", "adolescentes");
  const cA = t.cue("s1a", "adultos");
  const cMas = t.cue("s1a", "más");
  const X0 = 700;
  const PX = 66; // px por hora
  const filas = [
    { y: 330, min: 9, max: 12, col: "#FFB347", et: "NIÑOS (6–12)", desde: cN, icono: "leo" as const },
    { y: 540, min: 8, max: 10, col: "#5FB4FF", et: "ADOLESCENTES", desde: cT, icono: "teen" as const },
    { y: 750, min: 7, max: 8, col: "#B48CFF", et: "ADULTOS", desde: cA, icono: "adulto" as const },
  ];
  const sale = suave(f, b.inicioF - 6, b.inicioF + 14);
  const destaca = prog(f, cMas, 12);
  // mini reto
  const pausa = b.inicioF + b.vozF + b.vozDurF;
  const eR = rebote(f, b.inicioF + 4, 30, 12);
  const giro = interp(f, [pausa - 6, pausa + 8], [0, 180]);
  const arena = interp(f, [pausa + 8, pausa + 70], [0, 1]);
  const lunas = Math.floor(interp(f, [b.inicioF + 20, pausa + 64], [0, 9]));
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #3A4D9A 0%, #24306A 60%, #1A2252 100%)" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        {Array.from({ length: 40 }, (_, i) => (
          <circle key={i} cx={(i * 397) % 1920} cy={(i * 241) % 1080} r={2 + (i % 3)} fill="#FFFFFF" opacity={0.25 + 0.25 * Math.sin(f / 10 + i)} />
        ))}
        <g opacity={1 - sale} transform={`translate(0 ${-sale * 80})`}>
          {/* eje de horas */}
          {Array.from({ length: 15 }, (_, h) => (
            <g key={h}>
              <line x1={X0 + h * PX} y1={230} x2={X0 + h * PX} y2={850} stroke="#FFFFFF" strokeWidth={h % 3 === 0 ? 3 : 1.5} opacity={h % 3 === 0 ? 0.3 : 0.12} />
              {h % 3 === 0 ? (
                <text x={X0 + h * PX} y={890} textAnchor="middle" fontFamily={F_ROTULO} fontWeight={800} fontSize={30} fill="#FFF8EE" opacity={0.8}>
                  {h} h
                </text>
              ) : null}
            </g>
          ))}
          {filas.map((r, i) => {
            const e = suave(f, r.desde - 4, r.desde + 22);
            const w = r.max * PX * e;
            const brilla = i === 0 ? destaca : 0;
            const pulso = i === 0 ? 1 + 0.03 * Math.sin(f / 5) * destaca : 1;
            return (
              <g key={i} opacity={i === 0 ? 1 : 1 - 0.45 * destaca}>
                <g transform={`translate(${X0 - 280} ${r.y + 60})`}>
                  <circle r={74} fill="#FFF8EE" opacity={0.95} />
                  <g transform="scale(0.62)">{r.icono === "leo" ? <CabezaLeo f={f} uid={`gl${i}`} expr={brilla > 0.5 ? "feliz" : "aliviado"} /> : <CabezaGenerica tipo={r.icono} f={f} />}</g>
                </g>
                <text x={X0 - 180} y={r.y + 4} fontFamily={F_ROTULO} fontWeight={900} fontSize={36} fill="#FFF8EE">
                  {r.et}
                </text>
                <g transform={`translate(${X0} ${r.y + 60}) scale(1 ${pulso})`}>
                  {brilla > 0 ? <rect x={-10} y={-56} width={w + 20} height={112} rx={30} fill="#FFE27A" opacity={0.35 * brilla} /> : null}
                  <rect x={0} y={-42} width={w} height={84} rx={22} fill={r.col} stroke={LINEA} strokeWidth={4} />
                  {/* tramo recomendado (mín–máx) */}
                  {e > 0.6 ? <rect x={r.min * PX} y={-42} width={(r.max - r.min) * PX * Math.min(1, (e - 0.6) / 0.4)} height={84} rx={18} fill="#FFFFFF" opacity={0.35} /> : null}
                  <rect x={0} y={-42} width={w} height={26} rx={14} fill="#FFFFFF" opacity={0.25} />
                </g>
                {e > 0.85 ? (
                  <g transform={`translate(${X0 + w + 26} ${r.y + 78}) scale(${rebote(f, r.desde + 18, 30, 10)})`}>
                    <text fontFamily={F_ROTULO} fontWeight={900} fontSize={56} fill="#FFF8EE" stroke={LINEA} strokeWidth={8} paintOrder="stroke">
                      {r.min}–{r.max} h
                    </text>
                  </g>
                ) : null}
              </g>
            );
          })}
        </g>
        {/* mini reto */}
        {f >= b.inicioF - 4 ? (
          <g transform={`translate(960 470) scale(${eR})`}>
            <rect x={-620} y={-300} width={1240} height={560} rx={48} fill="#FFF8EE" stroke="#FFD27A" strokeWidth={10} />
            <rect x={-200} y={-336} width={400} height={74} rx={37} fill="#E8505B" />
            <text x={0} y={-284} textAnchor="middle" fontFamily={F_ROTULO} fontWeight={900} fontSize={42} fill="#FFFFFF" letterSpacing={4}>
              MINI RETO
            </text>
            <text x={-140} y={-150} textAnchor="middle" fontFamily={F_ROTULO} fontWeight={900} fontSize={46} fill="#2A1C3E">
              ¿Cuántas horas
            </text>
            <text x={-140} y={-90} textAnchor="middle" fontFamily={F_ROTULO} fontWeight={900} fontSize={46} fill="#2A1C3E">
              dormiste anoche?
            </text>
            <text x={-140} y={10} textAnchor="middle" fontFamily={F_ROTULO} fontWeight={900} fontSize={62} fill="#E8505B">
              ¿Llegaste a 9?
            </text>
            {/* 9 lunitas que se van llenando */}
            {Array.from({ length: 9 }, (_, k) => {
              const on = k < lunas;
              return (
                <g key={k} transform={`translate(${-500 + k * 90} 150) scale(${on ? 1 + 0.15 * (1 - prog(f, b.inicioF + 20 + k * 8, 8)) : 0.9})`}>
                  <circle r={34} fill={on ? "#FFD27A" : "#E6DCEB"} stroke={LINEA} strokeWidth={4} />
                  <circle cx={12} cy={-10} r={26} fill={on ? "#FFF8EE" : "#E6DCEB"} />
                  <text y={56 + 20} textAnchor="middle" fontFamily={F_ROTULO} fontWeight={900} fontSize={26} fill="#2A1C3E">
                    {k + 1}
                  </text>
                </g>
              );
            })}
            {/* reloj de arena: se voltea y la arena cae durante la pausa */}
            {(() => {
              const listo = giro >= 180;
              const rot = listo ? 0 : giro;
              const arriba = listo ? 1 - arena : 0;
              const abajo = listo ? arena : 1;
              const h = 6 + 88 * arriba;
              const w = 10 + (60 * h) / 108;
              return (
                <g transform={`translate(400 -70) rotate(${rot})`}>
                  <path d="M -70 -120 L 70 -120 L 70 -108 Q 66 -40 10 0 Q 66 40 70 108 L 70 120 L -70 120 L -70 108 Q -66 40 -10 0 Q -66 -40 -70 -108 Z" fill="#DFF3FF" stroke={LINEA} strokeWidth={5} />
                  {arriba > 0.01 ? <path d={`M ${-w} ${-h} L ${w} ${-h} L 0 -4 Z`} fill="#FFC14D" /> : null}
                  <path d={`M -60 108 L 60 108 L 14 ${108 - 70 * abajo} L -14 ${108 - 70 * abajo} Z`} fill="#FFC14D" />
                  {listo && arena < 1 ? <line x1={0} y1={-4} x2={0} y2={108 - 70 * abajo} stroke="#FFC14D" strokeWidth={4} /> : null}
                  <rect x={-84} y={-134} width={168} height={18} rx={8} fill="#8A5A40" stroke={LINEA} strokeWidth={4} />
                  <rect x={-84} y={116} width={168} height={18} rx={8} fill="#8A5A40" stroke={LINEA} strokeWidth={4} />
                </g>
              );
            })()}
          </g>
        ) : null}
        {/* Leo señala la gráfica */}
        <g opacity={1 - sale}>
          <Leo uid="gleo" f={f} x={190} y={1050} escala={0.72} expr={f > cMas ? "feliz" : "aliviado"} brazos={f > cN && f < cMas + 50 ? "señala" : "lado"} />
        </g>
      </svg>
      <Sfx a="sube" en={cN} vol={0.35} dur={30} />
      <Sfx a="sube" en={cT} vol={0.3} dur={30} />
      <Sfx a="sube" en={cA} vol={0.3} dur={30} />
      <Sfx a="campana" en={cMas} vol={0.35} dur={45} />
      <Sfx a="pop" en={b.inicioF + 4} vol={0.4} dur={20} />
      <Sfx a="arena" en={pausa + 6} vol={0.4} dur={75} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- sección 2
const Tarjeta: React.FC<{ x: number; y: number; e: number; col: string; titulo: string; children: React.ReactNode }> = ({ x, y, e, col, titulo, children }) => (
  <g transform={`translate(${x} ${y}) scale(${e})`} opacity={Math.min(1, e * 1.4)}>
    <rect x={-270} y={-170} width={540} height={330} rx={36} fill="#FFF8EE" stroke={col} strokeWidth={9} />
    <rect x={-270} y={100} width={540} height={60} fill={col} />
    <rect x={-270} y={100} width={540} height={60} rx={0} fill={col} />
    <path d="M -270 100 L 270 100 L 270 124 Q 270 160 234 160 L -234 160 Q -270 160 -270 124 Z" fill={col} />
    <text x={0} y={143} textAnchor="middle" fontFamily={F_ROTULO} fontWeight={900} fontSize={32} fill="#FFFFFF">
      {titulo}
    </text>
    <g transform="translate(0 -40)">{children}</g>
  </g>
);

export const Poderes: React.FC<{ t: TiempoZ }> = ({ t }) => {
  const f = useCurrentFrame();
  const s = t.seg("s2");
  const c = [t.cue("s2", "Uno"), t.cue("s2", "Dos"), t.cue("s2", "Tres"), t.cue("s2", "cuatro")];
  const e = c.map((x) => rebote(f, x, 30, 12));
  const l = c.map((x) => f - x);
  const r = (n: number) => Math.max(0, n);
  const cerX = interp(f, [s.inicioF, c[0] - 10, c[0] + 10], [960, 960, 960]);
  const cerEsc = interp(f, [s.inicioF, c[0] - 8, c[0] + 12], [0.4, 1.5, 1.05]);
  const activo = c.filter((x) => f >= x).length;
  const brazos = (["arriba", "saludo", "señala", "flex", "flex"] as const)[activo];
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, #6A4AA8 0%, #3E2E78 55%, #24194E 100%)" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        {Array.from({ length: 50 }, (_, i) => {
          const y = ((i * 211 - f * (0.6 + (i % 3) * 0.3)) % 1080 + 1080) % 1080;
          return <circle key={i} cx={(i * 389) % 1920} cy={y} r={2 + (i % 3)} fill="#FFFFFF" opacity={0.2 + 0.3 * Math.sin(f / 9 + i)} />;
        })}
        {/* destellos alrededor de Cerebrito */}
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2 + f / 60;
          return <line key={i} x1={cerX + Math.cos(a) * 170} y1={560 + Math.sin(a) * 170} x2={cerX + Math.cos(a) * 230} y2={560 + Math.sin(a) * 230} stroke="#FFE27A" strokeWidth={8} strokeLinecap="round" opacity={0.35} />;
        })}
        <Cerebrito uid="sp" f={f} x={cerX} y={560} escala={cerEsc} expr={activo >= 1 ? "orgullo" : "feliz"} brazos={brazos} bateria={100} />
        {/* 1 · crecer: regla y Leo que crece */}
        <Tarjeta x={440} y={290} e={e[0]} col="#FF9F43" titulo="TE AYUDA A CRECER">
          <g>
            <rect x={60} y={-110} width={60} height={200} rx={8} fill="#FFE07A" stroke={LINEA} strokeWidth={4} />
            {Array.from({ length: 10 }, (_, k) => (
              <line key={k} x1={60} y1={80 - k * 20} x2={k % 2 ? 80 : 92} y2={80 - k * 20} stroke={LINEA} strokeWidth={3} />
            ))}
            {(() => {
              const h = 0.55 + 0.4 * suave(r(l[0]), 6, 60) + 0.03 * Math.sin(f / 6);
              return (
                <g transform={`translate(-30 90) scale(${h})`}>
                  <Leo uid="sp-leo" f={f} x={0} y={0} escala={0.42} expr="feliz" brazos="arriba" sombra={false} />
                </g>
              );
            })()}
            <path d={`M -120 ${40 - (r(l[0]) % 40)} L -120 ${-60 - (r(l[0]) % 40)}`} stroke="#FF9F43" strokeWidth={10} strokeLinecap="round" opacity={0.8} />
            <path d={`M -140 ${-40 - (r(l[0]) % 40)} L -120 ${-66 - (r(l[0]) % 40)} L -100 ${-40 - (r(l[0]) % 40)}`} stroke="#FF9F43" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.8} />
          </g>
        </Tarjeta>
        {/* 2 · guardar: archivos que vuelan a los cajones */}
        <Tarjeta x={1480} y={290} e={e[1]} col="#4FA3FF" titulo="GUARDA LO APRENDIDO">
          <g>
            <rect x={-20} y={-100} width={170} height={200} rx={10} fill="#8FB8E8" stroke={LINEA} strokeWidth={4} />
            {[0, 1, 2].map((k) => {
              const abre = k === 1 ? 26 * (0.5 + 0.5 * Math.sin(r(l[1]) / 8)) : 0;
              return (
                <g key={k}>
                  <rect x={-12 - abre} y={-90 + k * 64} width={154} height={56} rx={6} fill="#B8D6F6" stroke={LINEA} strokeWidth={3.5} />
                  <rect x={46 - abre} y={-70 + k * 64} width={38} height={10} rx={5} fill={LINEA} />
                </g>
              );
            })}
            {[0, 1, 2].map((k) => {
              const p = ((r(l[1]) + k * 14) % 42) / 42;
              const x = interpolate(p, [0, 1], [-200, 40]);
              const y = -10 - Math.sin(p * Math.PI) * 90;
              return (
                <g key={k} transform={`translate(${x} ${y}) rotate(${p * 40 - 20})`} opacity={p < 0.92 ? 1 : 0}>
                  <rect x={-26} y={-32} width={52} height={64} rx={4} fill="#FFFFFF" stroke={LINEA} strokeWidth={3} />
                  {[0, 1, 2].map((m) => (
                    <line key={m} x1={-16} y1={-16 + m * 14} x2={16} y2={-16 + m * 14} stroke={["#E85D75", "#4FA3FF", "#6BD47A"][k]} strokeWidth={4} />
                  ))}
                </g>
              );
            })}
          </g>
        </Tarjeta>
        {/* 3 · limpiar: aspiradora que se traga basuritas */}
        <Tarjeta x={440} y={720} e={e[2]} col="#2FC48A" titulo="LIMPIA TU CEREBRO">
          <g>
            <rect x={60} y={-10} width={130} height={100} rx={30} fill="#2FC48A" stroke={LINEA} strokeWidth={4} />
            <circle cx={90} cy={96} r={16} fill={LINEA} />
            <circle cx={160} cy={96} r={16} fill={LINEA} />
            <path d="M 60 30 Q -20 30 -60 70" stroke="#5B4A7A" strokeWidth={18} fill="none" strokeLinecap="round" />
            <rect x={-110} y={64} width={80} height={26} rx={10} fill="#5B4A7A" stroke={LINEA} strokeWidth={3} transform="rotate(-20 -70 77)" />
            {Array.from({ length: 7 }, (_, k) => {
              const p = ((r(l[2]) + k * 7) % 46) / 46;
              const x0 = -230 + (k % 3) * 30;
              const y0 = -70 + (k % 4) * 30;
              return <circle key={k} cx={interpolate(p, [0, 1], [x0, -86])} cy={interpolate(p, [0, 1], [y0, 74])} r={8 * (1 - p * 0.6)} fill={["#9A8A7A", "#B8A890", "#7A6A5A"][k % 3]} opacity={1 - p * 0.6} />;
            })}
            <g transform={`translate(-170 -110) rotate(${Math.sin(f / 4) * 10})`}>
              <path d="M -16 -14 L 16 -6 L 10 18 L -12 14 Z" fill="#C8B8A0" stroke={LINEA} strokeWidth={2.5} opacity={1 - suave(r(l[2]), 10, 40)} />
            </g>
          </g>
        </Tarjeta>
        {/* 4 · defensas: escudo y microbios que rebotan */}
        <Tarjeta x={1480} y={720} e={e[3]} col="#B46CFF" titulo="RECARGA TUS DEFENSAS">
          <g>
            <path d="M 0 -110 L 90 -76 Q 92 30 0 100 Q -92 30 -90 -76 Z" fill="#B46CFF" stroke={LINEA} strokeWidth={5} transform={`scale(${1 + 0.04 * Math.sin(r(l[3]) / 4)})`} />
            <path d="M -36 -4 L -8 26 L 42 -36" stroke="#FFFFFF" strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            {[0, 1, 2].map((k) => {
              const ciclo = ((r(l[3]) + k * 13) % 40) / 40;
              const lado = k === 1 ? 1 : -1;
              const d = 220 - 120 * Math.sin(ciclo * Math.PI);
              const yy = -60 + k * 60;
              return (
                <g key={k} transform={`translate(${lado * d} ${yy}) rotate(${f * 4 * lado})`}>
                  <circle r={24} fill="#7AD94A" stroke={LINEA} strokeWidth={3.5} />
                  {Array.from({ length: 6 }, (_, m) => (
                    <line key={m} x1={0} y1={-24} x2={0} y2={-36} stroke={LINEA} strokeWidth={4} transform={`rotate(${m * 60})`} strokeLinecap="round" />
                  ))}
                  <circle cx={-8} cy={-4} r={4} fill={LINEA} />
                  <circle cx={8} cy={-4} r={4} fill={LINEA} />
                  <path d="M -8 8 Q 0 2 8 8" stroke={LINEA} strokeWidth={3} fill="none" />
                </g>
              );
            })}
          </g>
        </Tarjeta>
      </svg>
      {c.map((x, i) => (
        <Sfx key={i} a="poder" en={x} vol={0.4} dur={45} />
      ))}
      <Sfx a="brillo" en={s.inicioF + 2} vol={0.35} dur={60} />
    </AbsoluteFill>
  );
};

export { clampI };
