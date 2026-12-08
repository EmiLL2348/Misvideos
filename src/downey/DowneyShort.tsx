import React, { useMemo } from "react";
import { AbsoluteFill, Audio, CalculateMetadataFunction, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { FPS, Manifiesto, Timeline, leerManifiesto, normalizar } from "../comun/timeline";
import { Downey, timelineDowney } from "./Downey";
import { F_CIFRA, F_TEXTO } from "./estilo";
import guionJson from "./guion.json";

/* ============================================================
 * Short vertical (1080×1920) para YouTube Shorts / TikTok / Reels:
 * los momentos clave del vídeo de Downey, cortados en frases exactas
 * (con los tiempos reales de la voz), subtítulos grandes al ancho
 * y una sola música continua debajo.
 * ============================================================ */

export type ShortProps = { manifiesto: Manifiesto | null };

type Corte = { id: string; desde: string; saltoAtras?: number; hasta?: string; vez?: number; finEscena?: boolean; extra?: number; titulo?: string; dx?: number };

const CORTES: Corte[] = [
  { id: "s1", desde: "este", hasta: "chasquido", extra: 26, titulo: "UN CHASQUIDO" },
  { id: "s1", desde: "como", hasta: "cine", extra: 10, titulo: "DE LA CELDA…" },
  { id: "s4", desde: "1999", saltoAtras: 2, hasta: "prision", extra: 12, titulo: "LA CAÍDA" },
  { id: "s7", desde: "ese", hasta: "quedaba", extra: 22, titulo: "EL CAMBIO" },
  { id: "s8", desde: "favreau", vez: 2, hasta: "bordo", extra: 10, titulo: "NADIE LO QUERÍA", dx: 260 },
  { id: "s8", desde: "les", saltoAtras: 1, finEscena: true, titulo: "IRON MAN", dx: 160 },
  { id: "s9", desde: "2019", saltoAtras: 1, hasta: "oscar", extra: 18, titulo: "LA CIMA" },
  { id: "s10", desde: "y", hasta: "mision", extra: 24, titulo: "AHORA… DOOM" },
];
const CIERRE = 75; // tarjeta final

type Tramo = { a: number; b: number; titulo: string; dx: number };

export const calcularTramos = (tl: Timeline): Tramo[] =>
  CORTES.map((c) => {
    const e = tl.escenas.find((x) => x.id === c.id)!;
    const toks = e.tokens;
    let n = 0;
    let i = toks.findIndex((t) => normalizar(t.texto).startsWith(c.desde) && ++n === (c.vez ?? 1));
    if (i < 0) i = 0;
    i = Math.max(0, i - (c.saltoAtras ?? 0));
    const a = e.inicioF + Math.round(toks[i].t * FPS) - 6;
    let b: number;
    if (c.finEscena || !c.hasta) b = e.inicioF + e.durF - 8;
    else {
      const j = toks.findIndex((t, k) => k > i && normalizar(t.texto).startsWith(c.hasta!));
      b = e.inicioF + Math.round(toks[j >= 0 ? j : toks.length - 1].fin * FPS) + (c.extra ?? 10);
    }
    return { a: Math.max(0, a), b: Math.min(e.inicioF + e.durF, b), titulo: c.titulo ?? "", dx: c.dx ?? 0 };
  });

export const metadatosShort: CalculateMetadataFunction<ShortProps> = async ({ props }) => {
  const manifiesto = await leerManifiesto(staticFile(`${(guionJson as { carpeta?: string }).carpeta ?? "audio"}/voz.json`));
  const tramos = calcularTramos(timelineDowney(manifiesto));
  return { durationInFrames: tramos.reduce((s, t) => s + (t.b - t.a), 0) + CIERRE, props: { ...props, manifiesto } };
};

/** Subtítulos grandes, en mayúsculas, palabra activa resaltada (estilo vertical). */
const SubtitulosGrandes: React.FC<{ tl: Timeline }> = ({ tl }) => {
  const f = useCurrentFrame();
  const frases = useMemo(() => {
    const out: { palabras: { texto: string; t: number }[]; ini: number; fin: number }[] = [];
    for (const e of tl.escenas) {
      let act: { texto: string; t: number; fin: number }[] = [];
      const cerrar = () => {
        if (!act.length) return;
        out.push({ palabras: act.map((w) => ({ texto: w.texto, t: e.inicioF + w.t * FPS })), ini: e.inicioF + act[0].t * FPS, fin: e.inicioF + act[act.length - 1].fin * FPS + 6 });
        act = [];
      };
      for (const w of e.tokens) {
        act.push(w);
        if (/[.?!…:;]["»”]?$/.test(w.texto) || act.length >= 4) cerrar();
      }
      cerrar();
    }
    for (let i = 0; i < out.length - 1; i++) if (out[i + 1].ini - out[i].fin < 10) out[i].fin = out[i + 1].ini;
    return out;
  }, [tl]);
  const fr = frases.find((x) => f >= x.ini && f < x.fin);
  if (!fr) return null;
  const actual = fr.palabras.reduce((k, w, i) => (f >= w.t ? i : k), -1);
  const entra = interpolate(f, [fr.ini, fr.ini + 5], [0.85, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 30, right: 30, top: 1500, height: 330, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
      <div style={{ transform: `scale(${entra})`, fontFamily: F_TEXTO, fontWeight: 700, fontSize: 84, lineHeight: 1.12, textTransform: "uppercase", letterSpacing: 1 }}>
        {fr.palabras.map((w, i) => (
          <span key={i} style={{ color: i === actual ? "#FFD23A" : "#FFFFFF", textShadow: "0 0 2px #000, 0 6px 0 rgba(0,0,0,0.85), 0 0 24px rgba(0,0,0,0.6)", WebkitTextStroke: "3px #000", paintOrder: "stroke fill" }}>
            {w.texto.replace(/[«»"]/g, "")}{" "}
          </span>
        ))}
      </div>
    </div>
  );
};

export const DowneyShort: React.FC<ShortProps> = ({ manifiesto }) => {
  const f = useCurrentFrame();
  const tl = useMemo(() => timelineDowney(manifiesto), [manifiesto]);
  const tramos = useMemo(() => calcularTramos(tl), [tl]);
  const inicios: number[] = [];
  let acc = 0;
  for (const t of tramos) {
    inicios.push(acc);
    acc += t.b - t.a;
  }
  const total = acc + CIERRE;
  const idx = inicios.reduce((k, s, i) => (f >= s ? i : k), 0);
  const titulo = f < acc ? tramos[idx].titulo : "";
  const desdeCorte = f - inicios[idx];
  // destello breve en cada corte
  const flash = f < acc && idx > 0 ? Math.max(0, 1 - desdeCorte / 5) : 0;

  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #2A0A3A 0%, #12081E 45%, #3A0A14 100%)" }}>
      {/* vídeo original reencuadrado al centro, con más color */}
      {tramos.map((t, i) => (
        <Sequence key={i} from={inicios[i]} durationInFrames={t.b - t.a} name={`corte ${i + 1}`}>
          <Sequence from={-t.a} layout="none">
            <div style={{ position: "absolute", left: -420 - t.dx, top: 400, width: 1920, height: 1080, overflow: "hidden", filter: "saturate(1.35) contrast(1.08) brightness(1.04)" }}>
              <Downey manifiesto={manifiesto} subtitulos={false} pista="sinmusica" />
            </div>
            <SubtitulosGrandes tl={tl} />
          </Sequence>
        </Sequence>
      ))}
      {/* marco de color del vídeo */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 396, height: 8, background: "linear-gradient(90deg, #FF3B3B, #FFD23A, #3FA7FF, #9B4DFF)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1476, height: 8, background: "linear-gradient(90deg, #9B4DFF, #3FA7FF, #FFD23A, #FF3B3B)" }} />
      {/* encabezado */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 90, textAlign: "center" }}>
        <div style={{ fontFamily: F_CIFRA, fontWeight: 700, fontSize: 64, color: "#FFFFFF", letterSpacing: 4, textShadow: "0 4px 12px rgba(0,0,0,0.6)" }}>DE LA CÁRCEL A IRON MAN</div>
        {titulo ? (
          <div key={idx} style={{ display: "inline-block", marginTop: 22, padding: "10px 30px", borderRadius: 14, background: "#FFD23A", fontFamily: F_CIFRA, fontWeight: 700, fontSize: 58, color: "#1A0A24", letterSpacing: 3, transform: `scale(${interpolate(desdeCorte, [0, 6], [1.25, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })})` }}>
            {titulo}
          </div>
        ) : null}
      </div>
      <AbsoluteFill style={{ background: `rgba(255,255,255,${flash * 0.7})`, pointerEvents: "none" }} />
      {/* cierre */}
      {f >= acc ? (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", textAlign: "center", opacity: interpolate(f - acc, [0, 10], [0, 1], { extrapolateRight: "clamp" }) }}>
          <div style={{ fontFamily: F_CIFRA, fontWeight: 700, fontSize: 70, color: "#FFFFFF", letterSpacing: 4 }}>VUELVE COMO DOOM</div>
          <div style={{ fontFamily: F_CIFRA, fontWeight: 700, fontSize: 150, color: "#7CFFB0", letterSpacing: 10, textShadow: "0 0 40px rgba(124,255,176,0.5)", marginTop: 10 }}>18 · 12 · 2026</div>
          <div style={{ marginTop: 60, padding: "18px 44px", borderRadius: 60, background: "#E62117", fontFamily: F_CIFRA, fontWeight: 700, fontSize: 60, color: "#FFF", letterSpacing: 3 }}>SÍGUENOS PARA MÁS</div>
        </AbsoluteFill>
      ) : null}
      {/* música continua debajo de la voz */}
      <Audio
        src={staticFile("audio/downey/epica.mp3")}
        loop
        volume={(fr) => interpolate(fr, [0, 15, acc, acc + 15, total - 30, total], [0, 0.26, 0.26, 0.6, 0.6, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
      />
    </AbsoluteFill>
  );
};
