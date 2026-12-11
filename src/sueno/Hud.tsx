/**
 * Interfaz del video del sueño: reloj de horas despierto, ventana de Cerebrito con batería,
 * rótulos de sección, quiz A/B/C con cuenta de 3 s y ✓ verde, subtítulos y efectos.
 */
import React from "react";
import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { usarPista } from "../kaiju/Hud";
import { F_ROTULO, F_TEXTO, UI, clampI, interp, prog, rebote } from "../kaiju/estilo";
import { Cerebrito, ExprC, LINEA } from "./Personajes";
import { TiempoZ } from "./tiempo";

/** Efecto de sonido original (scripts/generar-audio-sueno.py) en un fotograma GLOBAL. */
export const Sfx: React.FC<{ a: string; en: number; vol?: number; dur?: number; vel?: number }> = ({ a, en, vol = 0.5, dur = 90, vel = 1 }) => {
  const on = usarPista("efectos");
  if (!on || !Number.isFinite(en) || en < 0) return null;
  return (
    <Sequence from={Math.round(en)} durationInFrames={Math.round(dur)} layout="none">
      <Audio src={staticFile(`audio/sueno/${a}.mp3`)} volume={vol} playbackRate={vel} />
    </Sequence>
  );
};

const sombraTxt = "0 4px 0 rgba(30,16,40,0.55), 0 8px 22px rgba(0,0,0,0.35)";

/** Reloj de esquina: hora (00:00) o "HORAS DESPIERTO" con contador. */
export const Reloj: React.FC<{ modo: "hora" | "horas"; valor: number; visible: number; alerta?: boolean }> = ({ modo, valor, visible, alerta = false }) => {
  const f = useCurrentFrame();
  if (visible <= 0.01) return null;
  const h = Math.floor(valor);
  const ang = (valor % 12) * 30;
  const angM = (valor % 1) * 360;
  const sacude = alerta ? Math.sin(f / 2) * 2 : 0;
  return (
    <div
      style={{
        position: "absolute",
        left: 40,
        top: 34,
        display: "flex",
        alignItems: "center",
        gap: 18,
        padding: "14px 30px 14px 16px",
        borderRadius: 30,
        background: "rgba(22,16,44,0.82)",
        border: `4px solid ${alerta ? "#FF6B6B" : "#FFD27A"}`,
        boxShadow: "0 10px 30px rgba(0,0,0,0.35)",
        opacity: visible,
        transform: `scale(${0.85 + 0.15 * visible}) rotate(${sacude * 0.5}deg)`,
        transformOrigin: "left top",
        zIndex: 30,
      }}
    >
      <svg width={96} height={96} viewBox="-50 -50 100 100">
        <circle r={44} fill="#FFF8EE" stroke="#FFD27A" strokeWidth={6} />
        {Array.from({ length: 12 }, (_, i) => (
          <line key={i} x1={0} y1={-36} x2={0} y2={i % 3 === 0 ? -29 : -32} stroke="#3A2A50" strokeWidth={i % 3 === 0 ? 4 : 2} transform={`rotate(${i * 30})`} strokeLinecap="round" />
        ))}
        <line x1={0} y1={4} x2={0} y2={-20} stroke="#3A2A50" strokeWidth={6} strokeLinecap="round" transform={`rotate(${ang})`} />
        <line x1={0} y1={6} x2={0} y2={-31} stroke="#E8505B" strokeWidth={4} strokeLinecap="round" transform={`rotate(${angM})`} />
        <circle r={5} fill="#3A2A50" />
      </svg>
      <div style={{ display: "flex", flexDirection: "column", lineHeight: 1 }}>
        {modo === "hora" ? (
          <>
            <span style={{ fontFamily: F_ROTULO, fontWeight: 900, fontSize: 64, color: "#FFF8EE", letterSpacing: 2 }}>{`${String(h % 24).padStart(2, "0")}:${String(Math.floor((valor % 1) * 60)).padStart(2, "0")}`}</span>
            <span style={{ fontFamily: F_ROTULO, fontWeight: 800, fontSize: 22, color: "#FFD27A", letterSpacing: 3, marginTop: 6 }}>MEDIANOCHE</span>
          </>
        ) : (
          <>
            <span style={{ fontFamily: F_ROTULO, fontWeight: 900, fontSize: 68, color: alerta ? "#FF8A8A" : "#FFF8EE" }}>{h} h</span>
            <span style={{ fontFamily: F_ROTULO, fontWeight: 800, fontSize: 22, color: "#FFD27A", letterSpacing: 3, marginTop: 6 }}>DESPIERTO</span>
          </>
        )}
      </div>
    </div>
  );
};

/** Ventana redonda arriba a la derecha: Cerebrito "dentro de la cabeza de Leo" con su batería. */
export const VentanaCerebro: React.FC<{ bateria: number; expr: ExprC; visible: number; gira?: number }> = ({ bateria, expr, visible, gira = 0 }) => {
  const f = useCurrentFrame();
  if (visible <= 0.01) return null;
  return (
    <div style={{ position: "absolute", right: 36, top: 26, width: 300, height: 330, opacity: visible, transform: `scale(${0.7 + 0.3 * visible})`, transformOrigin: "right top", zIndex: 30 }}>
      <svg width={300} height={330} viewBox="-150 -180 300 330">
        <defs>
          <clipPath id="vc-clip">
            <circle cx={0} cy={30} r={112} />
          </clipPath>
          <radialGradient id="vc-fondo" cx="50%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#FFE3EF" />
            <stop offset="100%" stopColor="#F2A9C9" />
          </radialGradient>
        </defs>
        <circle cx={0} cy={30} r={118} fill="rgba(22,16,44,0.85)" />
        <circle cx={0} cy={30} r={112} fill="url(#vc-fondo)" />
        <g clipPath="url(#vc-clip)">
          <Cerebrito uid="vc" f={f} x={0} y={52} escala={0.82} expr={expr} gira={gira} brazos={expr === "feliz" ? "saludo" : "lado"} />
        </g>
        <circle cx={0} cy={30} r={112} fill="none" stroke="#FFF8EE" strokeWidth={6} />
        <g transform="translate(0 -128)">
          <rect x={-104} y={-40} width={208} height={80} rx={20} fill="rgba(22,16,44,0.88)" />
        </g>
        {/* la batería encima de la cabeza */}
        <g transform="translate(0 -112)">
          <text x={0} y={-30} textAnchor="middle" fontFamily={F_ROTULO} fontWeight={900} fontSize={20} fill="#FFF8EE" letterSpacing={2}>
            BATERÍA {Math.round(bateria)}%
          </text>
          <BateriaSimple nivel={bateria} f={f} />
        </g>
      </svg>
    </div>
  );
};

const BateriaSimple: React.FC<{ nivel: number; f: number }> = ({ nivel, f }) => {
  const n = Math.max(0, Math.min(100, nivel));
  const col = n > 50 ? "#39D26E" : n > 20 ? "#FFC83D" : "#FF4B4B";
  const parpadea = n <= 12 && Math.floor(f / 8) % 2 === 0;
  return (
    <g>
      <rect x={-80} y={-18} width={160} height={38} rx={10} fill="#1B1626" stroke="#FFFFFF" strokeWidth={4} />
      <rect x={82} y={-8} width={9} height={18} rx={3} fill="#FFFFFF" />
      <rect x={-74} y={-12} width={148 * (n / 100)} height={26} rx={6} fill={col} opacity={parpadea ? 0.2 : 1} />
    </g>
  );
};

/** Rótulo de sección (pastilla arriba al centro). */
export const RotuloSeccion: React.FC<{ texto: string; sub?: string; desde: number; hasta: number; color?: string }> = ({ texto, sub, desde, hasta, color = "#FFD27A" }) => {
  const f = useCurrentFrame();
  if (f < desde || f > hasta) return null;
  const e = rebote(f, desde, 30, 13);
  const s = 1 - interp(f, [hasta - 12, hasta], [0, 1]);
  return (
    <div style={{ position: "absolute", top: 40, left: 0, right: 0, display: "flex", justifyContent: "center", zIndex: 29, opacity: s }}>
      <div
        style={{
          transform: `translateY(${(1 - e) * -120}px) scale(${0.9 + 0.1 * e})`,
          padding: "14px 38px",
          borderRadius: 999,
          background: "rgba(22,16,44,0.86)",
          border: `4px solid ${color}`,
          textAlign: "center",
          boxShadow: "0 10px 30px rgba(0,0,0,0.3)",
        }}
      >
        <div style={{ fontFamily: F_ROTULO, fontWeight: 900, fontSize: 50, color: "#FFF8EE", letterSpacing: 1 }}>{texto}</div>
        {sub ? <div style={{ fontFamily: F_ROTULO, fontWeight: 800, fontSize: 24, color, letterSpacing: 3, marginTop: 2 }}>{sub}</div> : null}
      </div>
    </div>
  );
};

const LETRAS = ["A", "B", "C"];
const COL_Q = ["#4FA3FF", "#FF8A3D", "#B46CFF"];

/**
 * Quiz: pregunta arriba, 3 tarjetas grandes A/B/C, cuenta de 3 s con anillo y ✓ verde en la correcta.
 * `q` = tramo de pregunta, `c` = cuenta, `r` = respuesta.
 */
export const Quiz: React.FC<{ t: TiempoZ; q: string; c: string; r: string; pregunta: string; opciones: string[]; correcta: number; iconos: React.ReactNode[] }> = ({ t, q, c, r, pregunta, opciones, correcta, iconos }) => {
  const f = useCurrentFrame();
  const sq = t.seg(q);
  const sc = t.seg(c);
  const sr = t.seg(r);
  if (f < sq.inicioF || f >= sr.finF) return null;
  const efectos = usarPista("efectos");
  const salida = 1 - interp(f, [sr.finF - 12, sr.finF], [0, 1]);
  const ePreg = rebote(f, sq.inicioF + 2, 30, 13);
  const apar = [0, 1, 2].map((i) => t.cue(q, LETRAS[i], 1));
  const revela = sr.inicioF;
  const dentro = f - sc.inicioF;
  const enCuenta = dentro >= 0 && dentro < sc.durF;
  const n = 3 - Math.floor(dentro / 30);
  const R = 62;
  const L = 2 * Math.PI * R;
  const resto = 1 - dentro / sc.durF;
  // tras la revelación, la tarjeta correcta sube y deja libre el escenario para la explicación
  const pc = prog(f, revela + 26, 16);
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 35, opacity: salida }}>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - 0.7 * pc, background: "linear-gradient(180deg, rgba(14,10,30,0.55), rgba(14,10,30,0.15) 45%, rgba(14,10,30,0.55))" }} />
      <div style={{ position: "absolute", top: 46, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div
          style={{
            transform: `translateY(${(1 - ePreg) * -140}px)`,
            maxWidth: 1500,
            padding: "18px 44px 20px",
            borderRadius: 34,
            background: "#FFF8EE",
            border: "6px solid #FFD27A",
            boxShadow: "0 12px 0 rgba(30,16,40,0.35)",
            textAlign: "center",
          }}
        >
          <div style={{ fontFamily: F_ROTULO, fontWeight: 900, fontSize: 26, color: "#E8505B", letterSpacing: 5 }}>{q === "q3" ? "QUIZ FINAL" : `QUIZ ${q.slice(1)}`}</div>
          <div style={{ fontFamily: F_ROTULO, fontWeight: 900, fontSize: 54, color: "#2A1C3E", lineHeight: 1.1 }}>{pregunta}</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", justifyContent: "center", gap: 36 }}>
        {opciones.map((o, i) => {
          const e = rebote(f, apar[i], 30, 12);
          const ok = i === correcta;
          const pr = prog(f, revela, 10);
          const dim = ok ? 1 : 1 - 0.55 * pr;
          const pop = ok ? 1 + 0.08 * rebote(f, revela, 30, 8) * (1 - prog(f, revela + 20, 20)) + 0.04 * pr : 1 - 0.04 * pr;
          const latido = enCuenta ? 1 + 0.025 * Math.sin((dentro / 30) * Math.PI * 2 + i) : 1;
          const mx = ok ? (1 - i) * 506 * pc : 0;
          const my = ok ? -322 * pc : 0;
          const ms = ok ? 1 - 0.3 * pc : 1;
          return (
            <div
              key={i}
              style={{
                width: 470,
                height: 250,
                borderRadius: 34,
                background: ok && pr > 0 ? "#2FD47A" : "#FFF8EE",
                border: `7px solid ${ok && pr > 0 ? "#1A9E55" : COL_Q[i]}`,
                boxShadow: `0 12px 0 ${ok && pr > 0 ? "#167A43" : "rgba(30,16,40,0.4)"}`,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                opacity: Math.min(1, e * 1.5) * dim * (ok ? 1 : 1 - pc),
                transform: `translate(${mx}px, ${(1 - e) * 120 + my}px) scale(${pop * latido * ms})`,
                position: "relative",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: -26,
                  top: -30,
                  width: 92,
                  height: 92,
                  borderRadius: 999,
                  background: COL_Q[i],
                  border: "6px solid #FFF8EE",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: F_ROTULO,
                  fontWeight: 900,
                  fontSize: 56,
                  color: "#FFFFFF",
                  boxShadow: "0 6px 0 rgba(30,16,40,0.35)",
                }}
              >
                {LETRAS[i]}
              </div>
              <div style={{ height: 96, display: "flex", alignItems: "center" }}>{iconos[i]}</div>
              <div style={{ fontFamily: F_ROTULO, fontWeight: 900, fontSize: o.length > 22 ? 34 : 40, color: ok && pr > 0 ? "#FFFFFF" : "#2A1C3E", textAlign: "center", padding: "0 22px", lineHeight: 1.1 }}>{o}</div>
              {ok && pr > 0 ? (
                <div
                  style={{
                    position: "absolute",
                    right: -30,
                    top: -36,
                    width: 104,
                    height: 104,
                    borderRadius: 999,
                    background: "#FFFFFF",
                    border: "7px solid #1A9E55",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 70,
                    fontWeight: 900,
                    color: "#1A9E55",
                    fontFamily: F_ROTULO,
                    transform: `scale(${rebote(f, revela, 30, 8)})`,
                  }}
                >
                  ✓
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
      {enCuenta ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 296, display: "flex", justifyContent: "center", alignItems: "center", gap: 26 }}>
          <div style={{ position: "relative", width: 150, height: 150 }}>
            <svg width={150} height={150} viewBox="0 0 150 150">
              <circle cx={75} cy={75} r={72} fill="rgba(22,16,44,0.88)" />
              <circle cx={75} cy={75} r={R} fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth={11} />
              <circle cx={75} cy={75} r={R} fill="none" stroke={n <= 1 ? "#FF6B6B" : "#FFD27A"} strokeWidth={11} strokeDasharray={`${L * resto} ${L}`} transform="rotate(-90 75 75)" strokeLinecap="round" />
            </svg>
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F_ROTULO, fontWeight: 900, fontSize: 88, color: "#FFF8EE", transform: `scale(${interpolate(dentro % 30, [0, 6, 30], [1.25, 1, 1], clampI)})` }}>{n}</div>
          </div>
          <div style={{ fontFamily: F_ROTULO, fontWeight: 900, fontSize: 74, color: "#FFF8EE", textShadow: sombraTxt }}>¡ELIGE!</div>
        </div>
      ) : null}
      {efectos
        ? [0, 1, 2].map((i) => (
            <Sequence key={i} from={sc.inicioF + i * 30} durationInFrames={20} layout="none">
              <Audio src={staticFile(`audio/sueno/${i === 2 ? "tic-final" : "tictac"}.mp3`)} volume={0.55} />
            </Sequence>
          ))
        : null}
      <Sfx a="acierto" en={revela} vol={0.5} dur={50} />
      {apar.map((a, i) => (
        <Sfx key={i} a="pop" en={a} vol={0.35} dur={20} />
      ))}
    </div>
  );
};

/** Subtítulos por frases cortas (≤ 7 palabras, cortando en la puntuación). */
export const Subtitulos: React.FC<{ t: TiempoZ; ocultar?: (f: number) => boolean }> = ({ t, ocultar }) => {
  const f = useCurrentFrame();
  if (ocultar && ocultar(f)) return null;
  const s = t.segs.find((x) => f >= x.inicioF && f < x.finF);
  if (!s || s.palabras.length === 0) return null;
  const trozos: (typeof s.palabras)[] = [];
  let cur: typeof s.palabras = [];
  s.palabras.forEach((w, i) => {
    cur.push(w);
    const fin = /[.?!…:]["»”]?$/.test(w.texto) || (/[,;]$/.test(w.texto) && cur.length >= 3) || cur.length >= 7;
    if (fin || i === s.palabras.length - 1) {
      trozos.push(cur);
      cur = [];
    }
  });
  let idx = -1;
  for (let i = 0; i < trozos.length; i++) if (f >= trozos[i][0].f - 4) idx = i;
  if (idx < 0) return null;
  const tr = trozos[idx];
  const finTr = tr[tr.length - 1].fin + 18;
  const sig = trozos[idx + 1];
  if (f > finTr && (!sig || f < sig[0].f - 4)) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 44, display: "flex", justifyContent: "center", zIndex: 40 }}>
      <div style={{ maxWidth: 1500, padding: "10px 30px 12px", borderRadius: 18, background: "rgba(18,12,34,0.72)", textAlign: "center" }}>
        {tr.map((w, i) => (
          <span key={i} style={{ fontFamily: F_TEXTO, fontWeight: 700, fontSize: 50, color: f >= w.f ? "#FFF8EE" : "rgba(255,248,238,0.55)", lineHeight: 1.25 }}>
            {w.texto.replace(/[«»]/g, "")}{" "}
          </span>
        ))}
      </div>
    </div>
  );
};

/** Globo de diálogo HTML. */
export const Globo: React.FC<{ x: number; y: number; texto: string; desde: number; hasta: number; cola?: "izq" | "der"; tam?: number; color?: string }> = ({ x, y, texto, desde, hasta, cola = "izq", tam = 46, color = "#2A1C3E" }) => {
  const f = useCurrentFrame();
  if (f < desde || f > hasta) return null;
  const e = rebote(f, desde, 30, 11);
  const s = 1 - interp(f, [hasta - 8, hasta], [0, 1]);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -100%) scale(${e})`, transformOrigin: cola === "izq" ? "20% 120%" : "80% 120%", opacity: s, zIndex: 28 }}>
      <div style={{ position: "relative", padding: "16px 30px", borderRadius: 30, background: "#FFFFFF", border: `5px solid ${LINEA}`, fontFamily: F_ROTULO, fontWeight: 900, fontSize: tam, color, whiteSpace: "nowrap", boxShadow: "0 8px 0 rgba(30,16,40,0.25)" }}>
        {texto}
        <svg width={50} height={40} style={{ position: "absolute", bottom: -34, left: cola === "izq" ? 40 : undefined, right: cola === "der" ? 40 : undefined }} viewBox="0 0 50 40">
          <path d={cola === "izq" ? "M 4 0 L 10 36 L 40 0" : "M 46 0 L 40 36 L 10 0"} fill="#FFFFFF" stroke={LINEA} strokeWidth={5} strokeLinejoin="round" />
          <rect x={6} y={-6} width={38} height={8} fill="#FFFFFF" />
        </svg>
      </div>
    </div>
  );
};

export { UI };
