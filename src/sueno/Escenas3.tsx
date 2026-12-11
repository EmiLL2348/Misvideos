/**
 * Sección 5 (72 h: cuarto "raro", divertido y nunca de miedo), sección 6 (el récord)
 * y sección 7 (¡a dormir!: recarga, trucos, reto en familia, quiz final y cierre).
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { F_ROTULO, interp, prog, rebote, suave } from "../kaiju/estilo";
import { CamaConLeo, Cuarto } from "./Cuarto";
import { Lente } from "./Escenas1";
import { Sfx } from "./Hud";
import { Cerebrito, Leo, LINEA, Zetas } from "./Personajes";
import { TiempoZ } from "./tiempo";

const ESTRELLA = "M 0 -12 L 3.5 -3.5 L 12 -3 L 5 3 L 7.5 12 L 0 7 L -7.5 12 L -5 3 L -12 -3 L -3.5 -3.5 Z";

// ---------------------------------------------------------------- 72 h
export const Raro: React.FC<{ t: TiempoZ }> = ({ t }) => {
  const f = useCurrentFrame();
  const s = t.seg("s5");
  const c = (p: string, n = 1) => t.cue("s5", p, n);
  const cCer = c("Cerebrito");
  const cLeo = c("Leo");
  const cFig = c("figuras");
  const cLamp = c("lámpara");
  const cCuando = c("Cuando");
  const cVe = c("ve");
  const formas = interp(f, [s.inicioF, cFig - 6, cFig + 24], [0.15, 0.25, 1]);
  const carita = prog(f, cLamp - 2, 14);
  const big = Math.min(rebote(f, cCer - 2, 30, 12), 1 - suave(f, cLeo - 10, cLeo + 6));
  const z = interp(f, [s.inicioF, cCuando, s.finF], [1.14, 1.18, 1.28]);
  const rot = Math.sin(f / 40) * 1.2 * formas;
  const nube = Math.min(rebote(f, cVe, 30, 10), 1 - prog(f, s.finF - 16, 10));
  const mira: [number, number] = f < cLamp ? [Math.sin(f / 11) * 0.9, -0.3 + Math.cos(f / 13) * 0.4] : f < cCuando ? [-0.9, -0.2] : [Math.sin(f / 15) * 0.7, -0.6];
  return (
    <AbsoluteFill>
      <Lente z={z} cx={960} cy={720} filtro={`hue-rotate(${Math.sin(f / 50) * 12 * formas}deg)`}>
        <AbsoluteFill style={{ transform: `rotate(${rot}deg)`, transformOrigin: "960px 600px" }}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <Cuarto f={f} luz="raro" uid="r" lampara={0.8} carita={carita} formas={formas} />
            {/* figuras grandes de la pared que se mueven (divertidas) */}
            {[
              [740, 250, "#7FE0FF"],
              [1100, 210, "#FF9EE0"],
              [180, 620, "#FFE27A"],
              [1760, 560, "#9DFF9A"],
            ].map(([x, y, col], i) => {
              const w = formas;
              const dx = Math.sin(f / 16 + i * 2) * 40 * w;
              const dy = Math.cos(f / 19 + i) * 30 * w;
              const sc = 1 + 0.25 * w * Math.sin(f / 12 + i);
              return (
                <g key={i} transform={`translate(${(x as number) + dx} ${(y as number) + dy}) scale(${sc}) rotate(${Math.sin(f / 20 + i) * 20 * w})`} opacity={0.55 + 0.35 * w}>
                  <path d={i % 2 ? "M -50 0 Q -40 -50 0 -40 Q 50 -50 50 0 Q 50 50 0 44 Q -50 50 -50 0 Z" : ESTRELLA} transform={i % 2 ? "" : "scale(4.2)"} fill={col as string} />
                  {w > 0.5 ? (
                    <g opacity={(w - 0.5) * 2}>
                      <circle cx={-12} cy={-6} r={5} fill={LINEA} />
                      <circle cx={12} cy={-6} r={5} fill={LINEA} />
                      <path d="M -10 8 Q 0 16 10 8" stroke={LINEA} strokeWidth={3.5} fill="none" strokeLinecap="round" />
                    </g>
                  ) : null}
                </g>
              );
            })}
            {/* nube arcoíris que "no está ahí" */}
            {nube > 0.01 ? (
              <g transform={`translate(${1380 + Math.sin(f / 14) * 30} ${470 + Math.cos(f / 18) * 20}) scale(${nube})`}>
                {["#FF6B6B", "#FFB347", "#FFE27A", "#6BD47A", "#4FA3FF"].map((col, k) => (
                  <path key={k} d={`M ${-150 + k * 14} 60 A ${150 - k * 14} ${150 - k * 14} 0 0 1 ${150 - k * 14} 60`} stroke={col} strokeWidth={14} fill="none" />
                ))}
                <g fill="#FFFFFF" stroke={LINEA} strokeWidth={4}>
                  <ellipse cx={-150} cy={64} rx={56} ry={36} />
                  <ellipse cx={150} cy={64} rx={56} ry={36} />
                </g>
                <circle cx={-162} cy={60} r={5} fill={LINEA} />
                <circle cx={-138} cy={60} r={5} fill={LINEA} />
                <path d="M -160 74 Q -150 82 -140 74" stroke={LINEA} strokeWidth={3} fill="none" />
              </g>
            ) : null}
            <Leo uid="raro" f={f} x={960} y={1000} escala={0.98} expr={f >= cLamp && f < cCuando ? "sorpresa" : "confundido"} ojeras={1} parpado={0.4 + 0.1 * Math.sin(f / 9)} mira={mira} inclina={Math.sin(f / 16) * 4} cabeza={Math.sin(f / 12) * 6} brazos={f >= cLamp && f < cCuando ? "señala" : "rascar"} dir={f >= cLamp && f < cCuando ? -1 : 1} />
            {/* Cerebrito mareado en grande */}
            {big > 0.01 ? (
              <g opacity={Math.min(1, big * 1.5)}>
                <circle cx={960} cy={540} r={380 * big} fill="rgba(40,20,80,0.55)" />
                <Cerebrito uid="rbig" f={f} x={960} y={560} escala={1.7 * big} expr="mareado" gira={(f - cCer) * 9} bateria={10} />
              </g>
            ) : null}
          </svg>
        </AbsoluteFill>
      </Lente>
      <Sfx a="mareo" en={cCer} vol={0.4} dur={60} />
      <Sfx a="raro" en={cFig - 4} vol={0.35} dur={70} />
      <Sfx a="risita" en={cLamp + 4} vol={0.4} dur={40} />
      <Sfx a="brillo" en={cVe} vol={0.35} dur={60} />
      <Sfx a="poof" en={s.finF - 14} vol={0.35} dur={30} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- récord
export const Record: React.FC<{ t: TiempoZ }> = ({ t }) => {
  const f = useCurrentFrame();
  const s = t.seg("s6");
  const c = (p: string, n = 1) => t.cue("s6", p, n);
  const cAnio = c("mil");
  const cRandy = c("Randy");
  const cOnce = c("once");
  const cExp = c("experimento");
  const cHoy = c("Hoy");
  const cPel = c("peligroso");
  const cNo = c("intentes");
  const eCard = rebote(f, s.inicioF + 4, 30, 13);
  const mueve = suave(f, cHoy - 6, cHoy + 14);
  const sello = f >= cNo - 2 ? interp(f, [cNo - 2, cNo + 6], [2.6, 1]) : 0;
  const sacude = f >= cNo + 6 && f < cNo + 18 ? Math.sin(f * 2.5) * 10 * (1 - (f - cNo - 6) / 12) : 0;
  const dias = Math.floor(interp(f, [cOnce, cOnce + 44], [0, 11]));
  const trofeo = rebote(f, cHoy + 6, 30, 12);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #FFF6D8 0%, #FFE7A8 70%, #F6CF7A 100%)", transform: `translate(${sacude}px, ${sacude * 0.4}px)` }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        {Array.from({ length: 60 }, (_, i) => (
          <circle key={i} cx={(i % 12) * 170 + 40} cy={Math.floor(i / 12) * 220 + 60} r={6} fill="#F2C860" opacity={0.5} />
        ))}
        {/* tarjeta del dato */}
        <g transform={`translate(${960 - 300 * mueve} ${520}) scale(${eCard * (1 - 0.22 * mueve)})`}>
          <rect x={-560} y={-320} width={1120} height={620} rx={40} fill="#FFFFFF" stroke={LINEA} strokeWidth={6} />
          <rect x={-560} y={-320} width={1120} height={110} rx={40} fill="#4FA3FF" />
          <rect x={-560} y={-250} width={1120} height={40} fill="#4FA3FF" />
          <text x={0} y={-246} textAnchor="middle" fontFamily={F_ROTULO} fontWeight={900} fontSize={54} fill="#FFFFFF" letterSpacing={6}>
            DATO REAL
          </text>
          <g transform={`scale(${rebote(f, cAnio, 30, 11)})`} style={{ transformOrigin: "-330px -40px" }}>
            <text x={-330} y={20} textAnchor="middle" fontFamily={F_ROTULO} fontWeight={900} fontSize={170} fill="#E8505B">
              1964
            </text>
          </g>
          {f >= cRandy - 4 ? (
            <g opacity={prog(f, cRandy - 4, 10)} transform={`translate(${(1 - prog(f, cRandy - 4, 12)) * 40} 0)`}>
              <text x={-80} y={-120} fontFamily={F_ROTULO} fontWeight={900} fontSize={46} fill="#2A1C3E">
                Randy Gardner
              </text>
              <text x={-80} y={-70} fontFamily={F_ROTULO} fontWeight={800} fontSize={34} fill="#6A5A7A">
                estudiante de 17 años
              </text>
            </g>
          ) : null}
          {/* 11 días tachados */}
          {f >= cOnce - 4 ? (
            <g transform="translate(-80 -20)">
              {Array.from({ length: 11 }, (_, k) => {
                const on = k < dias;
                return (
                  <g key={k} transform={`translate(${(k % 6) * 74} ${Math.floor(k / 6) * 74})`}>
                    <rect width={62} height={62} rx={10} fill={on ? "#FFE3E3" : "#F2EEF6"} stroke={LINEA} strokeWidth={3.5} />
                    <text x={31} y={42} textAnchor="middle" fontFamily={F_ROTULO} fontWeight={900} fontSize={28} fill="#2A1C3E">
                      {k + 1}
                    </text>
                    {on ? <path d="M 10 10 L 52 52 M 52 10 L 10 52" stroke="#E8505B" strokeWidth={7} strokeLinecap="round" /> : null}
                  </g>
                );
              })}
              <text x={0} y={190} fontFamily={F_ROTULO} fontWeight={900} fontSize={40} fill="#E8505B" opacity={prog(f, cOnce + 40, 10)}>
                ¡11 días!
              </text>
            </g>
          ) : null}
          {f >= cExp - 4 ? (
            <g opacity={prog(f, cExp - 4, 10)} transform="translate(-480 150)">
              <path d="M 0 0 L 0 50 L -34 110 Q -40 124 -24 124 L 54 124 Q 70 124 64 110 L 30 50 L 30 0 Z" fill="#B8F07A" stroke={LINEA} strokeWidth={4} transform={`rotate(${Math.sin(f / 8) * 6} 15 60)`} />
              {[0, 1, 2].map((k) => (
                <circle key={k} cx={15 + Math.sin(f / 5 + k) * 8} cy={-10 - ((f + k * 12) % 36) * 1.2} r={6} fill="#B8F07A" opacity={1 - ((f + k * 12) % 36) / 36} />
              ))}
              <text x={110} y={90} fontFamily={F_ROTULO} fontWeight={900} fontSize={44} fill="#2A1C3E">
                Experimento de ciencias
              </text>
            </g>
          ) : null}
        </g>
        {/* trofeo prohibido */}
        {trofeo > 0.01 ? (
          <g transform={`translate(1480 470) scale(${trofeo})`}>
            <circle r={210} fill="#FFFFFF" stroke={LINEA} strokeWidth={6} />
            <path d="M -80 -110 L 80 -110 L 70 -10 Q 60 50 0 60 Q -60 50 -70 -10 Z" fill="#FFC83D" stroke={LINEA} strokeWidth={5} />
            <path d="M -80 -90 Q -140 -80 -120 -30 Q -100 0 -70 -10 M 80 -90 Q 140 -80 120 -30 Q 100 0 70 -10" stroke={LINEA} strokeWidth={6} fill="none" />
            <rect x={-16} y={60} width={32} height={50} fill="#FFC83D" stroke={LINEA} strokeWidth={4} />
            <rect x={-70} y={108} width={140} height={34} rx={8} fill="#8A5A40" stroke={LINEA} strokeWidth={4} />
            <circle r={190} fill="none" stroke="#E8505B" strokeWidth={30} />
            <line x1={-134} y1={-134} x2={134} y2={134} stroke="#E8505B" strokeWidth={30} />
            <text x={0} y={270} textAnchor="middle" fontFamily={F_ROTULO} fontWeight={900} fontSize={42} fill="#2A1C3E">
              Ya no es un récord
            </text>
            {f >= cPel ? (
              <g transform={`translate(170 -170) rotate(${Math.sin(f / 3) * 8}) scale(${rebote(f, cPel, 30, 9)})`}>
                <path d="M 0 -52 L 52 40 L -52 40 Z" fill="#FFD27A" stroke={LINEA} strokeWidth={5} strokeLinejoin="round" />
                <rect x={-5} y={-22} width={10} height={36} rx={5} fill={LINEA} />
                <circle cx={0} cy={28} r={6} fill={LINEA} />
              </g>
            ) : null}
          </g>
        ) : null}
        {/* Leo dice que no con la cabeza */}
        <Leo uid="rec6" f={f} x={1740} y={1040} escala={0.7} expr={f >= cNo - 10 ? "gruñon" : "sorpresa"} brazos={f >= cHoy ? "jarra" : "lado"} cabeza={f >= cPel - 10 ? Math.sin(f / 3) * 10 : 0} />
        {/* sello NO LO INTENTES */}
        {sello > 0 ? (
          <g transform={`translate(960 560) rotate(-12) scale(${sello})`} opacity={Math.min(1, (2.6 - sello) * 2 + 0.2)}>
            <rect x={-560} y={-130} width={1120} height={260} rx={30} fill="rgba(255,255,255,0.86)" stroke="#E8303B" strokeWidth={22} />
            <rect x={-530} y={-100} width={1060} height={200} rx={18} fill="none" stroke="#E8303B" strokeWidth={6} />
            <text x={0} y={46} textAnchor="middle" fontFamily={F_ROTULO} fontWeight={900} fontSize={110} fill="#E8303B" letterSpacing={1}>
              NO LO INTENTES
            </text>
          </g>
        ) : null}
      </svg>
      <Sfx a="pop" en={s.inicioF + 4} vol={0.4} dur={20} />
      <Sfx a="campana" en={cAnio} vol={0.3} dur={45} />
      {Array.from({ length: 11 }, (_, k) => (
        <Sfx key={k} a="tache" en={cOnce + Math.round((k * 44) / 11)} vol={0.25} dur={10} />
      ))}
      <Sfx a="burbujas" en={cExp} vol={0.3} dur={45} />
      <Sfx a="pop" en={cHoy + 6} vol={0.4} dur={20} />
      <Sfx a="alerta" en={cPel} vol={0.35} dur={45} />
      <Sfx a="sello" en={cNo + 4} vol={0.65} dur={45} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- ¡a dormir!
const Truco: React.FC<{ x: number; e: number; col: string; l1: string; l2: string; children: React.ReactNode }> = ({ x, e, col, l1, l2, children }) => (
  <g transform={`translate(${x} 300) scale(${e})`} opacity={Math.min(1, e * 1.4)}>
    <rect x={-210} y={-150} width={420} height={300} rx={34} fill="#FFF8EE" stroke={col} strokeWidth={8} />
    <g transform="translate(0 -46)">{children}</g>
    <text x={0} y={84} textAnchor="middle" fontFamily={F_ROTULO} fontWeight={900} fontSize={34} fill="#2A1C3E">
      {l1}
    </text>
    <text x={0} y={124} textAnchor="middle" fontFamily={F_ROTULO} fontWeight={900} fontSize={34} fill="#2A1C3E">
      {l2}
    </text>
  </g>
);

const Familiar: React.FC<{ f: number; tipo: number; x: number }> = ({ f, tipo, x }) => {
  const pieles = ["#F4C49E", "#C98C68", "#E0A77E", "#F2CBA8"];
  const pelo = ["#D8D8E0", "#3E2617", "#7A3A1E", "#3E2617"];
  const bob = Math.sin(f / 9 + tipo) * 6;
  const r = tipo === 3 ? 44 : 58;
  return (
    <g transform={`translate(${x} ${bob})`}>
      <circle r={r} fill={pieles[tipo]} stroke={LINEA} strokeWidth={4} />
      {tipo === 0 ? <circle cx={0} cy={-r} r={24} fill={pelo[0]} stroke={LINEA} strokeWidth={3.5} /> : null}
      <path d={`M ${-r} -6 Q ${-r} ${-r - 10} 0 ${-r - 6} Q ${r} ${-r - 10} ${r} -6 Q ${r * 0.4} ${-r * 0.5} 0 ${-r * 0.55} Q ${-r * 0.5} ${-r * 0.5} ${-r} -6 Z`} fill={pelo[tipo]} stroke={LINEA} strokeWidth={3.5} />
      {tipo === 2 ? <path d={`M ${-r} -6 Q ${-r - 14} 40 ${-r + 6} 60 M ${r} -6 Q ${r + 14} 40 ${r - 6} 60`} stroke={pelo[2]} strokeWidth={14} fill="none" strokeLinecap="round" /> : null}
      <circle cx={-r * 0.35} cy={4} r={5} fill={LINEA} />
      <circle cx={r * 0.35} cy={4} r={5} fill={LINEA} />
      {tipo === 0 ? (
        <g fill="none" stroke={LINEA} strokeWidth={3}>
          <circle cx={-r * 0.35} cy={4} r={13} />
          <circle cx={r * 0.35} cy={4} r={13} />
        </g>
      ) : null}
      <path d={`M -12 ${r * 0.4} Q 0 ${r * 0.55} 12 ${r * 0.4}`} stroke={LINEA} strokeWidth={4} fill="none" strokeLinecap="round" />
      <text x={r * 0.6} y={-r - 6} fontFamily={F_ROTULO} fontWeight={900} fontSize={44} fill="#B46CFF" stroke="#FFFFFF" strokeWidth={6} paintOrder="stroke">
        ?
      </text>
    </g>
  );
};

export const Amanecer: React.FC<{ t: TiempoZ }> = ({ t }) => {
  const f = useCurrentFrame();
  const a = t.seg("s7a");
  const b = t.seg("s7b");
  const q3 = t.seg("q3");
  const r3 = t.seg("q3r");
  const fin = t.seg("fin");
  const c = (p: string, n = 1) => t.cue("s7a", p, n);
  const cRec = c("recarga");
  const cTres = c("Tres");
  const tips = [c("pantallas"), c("misma"), c("oscuro")];
  const am = interp(f, [a.inicioF, cRec, q3.inicioF, r3.inicioF + 20], [0, 0.15, 0.6, 1]);
  const despierta = suave(f, r3.inicioF + 40, r3.inicioF + 60);
  const dormido = f < r3.inicioF + 40;
  const eT = tips.map((x) => rebote(f, x, 30, 12));
  const salT = 1 - prog(f, a.finF - 14, 12);
  const eF = Math.min(rebote(f, b.inicioF + 4, 30, 12), 1 - prog(f, b.finF - 12, 10));
  const recarga = Math.max(0, Math.min(prog(f, cRec - 6, 10), 1 - prog(f, c("cien") + 40, 14)));
  // cierre: la escena se encoge a la izquierda para dejar espacio a la pantalla final
  const finVoz = fin.inicioF + fin.vozF + fin.vozDurF;
  const enc = suave(f, finVoz + 6, finVoz + 30);
  const eLogo = rebote(f, fin.inicioF + 2, 30, 12);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 70% 40%, #3E3A8A 0%, #241E5A 70%)" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", opacity: enc }}>
        {Array.from({ length: 40 }, (_, i) => (
          <circle key={i} cx={(i * 397) % 1920} cy={(i * 241) % 1080} r={2 + (i % 3)} fill="#FFFFFF" opacity={0.3 + 0.3 * Math.sin(f / 10 + i)} />
        ))}
      </svg>
      <AbsoluteFill style={{ transform: `translate(${-430 * enc}px, ${40 * enc}px) scale(${1 - 0.42 * enc})`, transformOrigin: "960px 540px", borderRadius: 40 * enc, overflow: "hidden", boxShadow: enc > 0 ? `0 20px 60px rgba(0,0,0,${0.5 * enc})` : undefined }}>
        <Lente z={interp(f, [a.inicioF, q3.inicioF], [1.06, 1.0])} cx={1000} cy={700}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <Cuarto f={f} luz="noche" uid="am" amanece={am} lampara={interp(f, [a.inicioF, cRec], [0.6, 0])} />
            {/* destellos de recarga */}
            {recarga > 0
              ? Array.from({ length: 10 }, (_, k) => {
                  const p = ((f + k * 9) % 45) / 45;
                  return <circle key={k} cx={760 + ((k * 97) % 520)} cy={720 - p * 320} r={7 + (k % 3) * 3} fill="#7CFFA0" opacity={recarga * Math.sin(p * Math.PI)} />;
                })
              : null}
            <CamaConLeo f={f} luz="noche" uid="amc" expr={dormido ? "dormido" : despierta > 0.5 ? "feliz" : "aliviado"} sentado={despierta} respira={dormido ? 1.6 : 0.5} />
            {dormido ? <Zetas f={f} x={880} y={560} escala={1.1} /> : null}
            {recarga > 0 ? (
              <g transform={`translate(1040 470) scale(${recarga * (1 + 0.06 * Math.sin(f / 4))})`}>
                <circle r={74} fill="#2FD47A" stroke="#FFFFFF" strokeWidth={8} />
                <path d="M 10 -50 L -26 8 L 2 8 L -10 52 L 30 -10 L 2 -10 Z" fill="#FFFFFF" stroke={LINEA} strokeWidth={3} strokeLinejoin="round" />
              </g>
            ) : null}
            {/* Cerebrito despierto en el cierre */}
            {despierta > 0.3 ? <Cerebrito uid="amcer" f={f} x={1160} y={560} escala={0.75 * Math.min(1, (despierta - 0.3) / 0.4)} expr="feliz" brazos="saludo" bateria={100} /> : null}
            {f >= r3.inicioF + 60 ? (
              <g transform={`translate(${760} ${430}) scale(${rebote(f, r3.inicioF + 60, 30, 10)})`}>
                {[0, 1, 2, 3, 4, 5].map((k) => (
                  <line key={k} x1={0} y1={-120} x2={0} y2={-150} stroke="#FFD27A" strokeWidth={8} strokeLinecap="round" transform={`rotate(${-75 + k * 30} 0 0)`} opacity={0.8} />
                ))}
              </g>
            ) : null}
            {/* trucos */}
            {f >= cTres && f < a.finF ? (
              <g opacity={salT}>
                <Truco x={330} e={eT[0]} col="#4FA3FF" l1="Apaga las pantallas" l2="un rato antes">
                  <rect x={-50} y={-70} width={100} height={150} rx={16} fill="#2A2A3A" stroke={LINEA} strokeWidth={4} />
                  <rect x={-40} y={-58} width={80} height={120} rx={8} fill={Math.floor(f / 18) % 2 ? "#3A3A4A" : "#5FB4FF"} />
                  <circle cx={0} cy={0} r={22} fill="#FFE27A" />
                  <circle cx={10} cy={-8} r={20} fill={Math.floor(f / 18) % 2 ? "#3A3A4A" : "#5FB4FF"} />
                </Truco>
                <Truco x={800} e={eT[1]} col="#FF9F43" l1="Siempre a la" l2="misma hora">
                  <circle r={70} fill="#FFF8EE" stroke="#FF9F43" strokeWidth={8} />
                  <line x1={0} y1={0} x2={0} y2={-44} stroke={LINEA} strokeWidth={8} strokeLinecap="round" transform="rotate(270)" />
                  <line x1={0} y1={0} x2={0} y2={-56} stroke="#E8505B" strokeWidth={5} strokeLinecap="round" transform={`rotate(${f * 6})`} />
                  <circle r={7} fill={LINEA} />
                </Truco>
                <Truco x={1270} e={eT[2]} col="#B46CFF" l1="Cuarto oscuro" l2="y tranquilo">
                  <rect x={-80} y={-70} width={160} height={140} rx={16} fill="#2A2460" stroke={LINEA} strokeWidth={4} />
                  <circle cx={30} cy={-24} r={22} fill="#FFF3C4" />
                  <circle cx={40} cy={-32} r={19} fill="#2A2460" />
                  <text x={-40} y={40} fontFamily={F_ROTULO} fontWeight={900} fontSize={40} fill="#FFFFFF" opacity={0.6 + 0.4 * Math.sin(f / 8)}>
                    shh
                  </text>
                </Truco>
              </g>
            ) : null}
            {/* reto en familia */}
            {eF > 0.01 ? (
              <g transform={`translate(960 300) scale(${eF})`}>
                <rect x={-560} y={-170} width={1120} height={330} rx={40} fill="#FFF8EE" stroke="#2FD47A" strokeWidth={9} />
                <rect x={-220} y={-200} width={440} height={66} rx={33} fill="#2FD47A" />
                <text x={0} y={-155} textAnchor="middle" fontFamily={F_ROTULO} fontWeight={900} fontSize={36} fill="#FFFFFF" letterSpacing={3}>
                  RETO EN FAMILIA
                </text>
                <text x={0} y={-70} textAnchor="middle" fontFamily={F_ROTULO} fontWeight={900} fontSize={42} fill="#2A1C3E">
                  ¿Quién necesita más sueño en tu casa?
                </text>
                {[0, 1, 2, 3].map((k) => (
                  <g key={k} transform={`translate(${-330 + k * 220} 60)`}>
                    <Familiar f={f} tipo={k} x={0} />
                  </g>
                ))}
              </g>
            ) : null}
          </svg>
        </Lente>
      </AbsoluteFill>
      {/* logo del cierre */}
      {f >= fin.inicioF ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 50, display: "flex", justifyContent: enc > 0.5 ? "flex-start" : "center", paddingLeft: enc > 0.5 ? 70 : 0, opacity: enc > 0.4 && enc < 0.6 ? 0 : 1 }}>
          <div style={{ transform: `scale(${eLogo * (enc > 0.5 ? 0.8 : 1)})`, transformOrigin: enc > 0.5 ? "left top" : "center top", textAlign: enc > 0.5 ? "left" : "center", fontFamily: F_ROTULO, fontWeight: 900, lineHeight: 1, padding: "18px 40px 22px", borderRadius: 34, background: "rgba(22,16,44,0.82)", border: "5px solid #FFD27A" }}>
            <div style={{ fontSize: 86, color: "#FFF8EE", textShadow: "0 6px 0 rgba(30,16,40,0.45), 0 10px 30px rgba(0,0,0,0.35)" }}>¡BUENAS NOCHES!</div>
            <div style={{ fontSize: 42, color: "#FFD27A", marginTop: 12, textShadow: "0 4px 0 rgba(30,16,40,0.45)" }}>Nos vemos en el próximo «¿Qué pasaría si…?»</div>
          </div>
        </div>
      ) : null}
      {/* ronquidos */}
      {Array.from({ length: 8 }, (_, k) => (
        <Sfx key={k} a="ronquido" en={a.inicioF + 20 + k * 80} vol={k < 2 ? 0.35 : 0.22} dur={70} />
      ))}
      <Sfx a="recarga" en={cRec - 6} vol={0.5} dur={90} />
      <Sfx a="campana" en={c("cien") + 20} vol={0.35} dur={45} />
      {tips.map((x, i) => (
        <Sfx key={i} a="pop" en={x} vol={0.4} dur={20} />
      ))}
      <Sfx a="pop" en={b.inicioF + 4} vol={0.4} dur={20} />
      <Sfx a="despertar" en={r3.inicioF + 40} vol={0.45} dur={60} />
      <Sfx a="titulo" en={fin.inicioF + 2} vol={0.4} dur={90} />
    </AbsoluteFill>
  );
};
