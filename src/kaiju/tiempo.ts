/**
 * Línea de tiempo maestra (en fotogramas a 30 fps) de "¿Sobrevivirías al Kaiju?" (v2).
 *
 * guion.json es la fuente única: cada tramo narrado dura
 *   max(min, entrada + audio + salida) (+ salidaExtra)
 * y cada cuenta regresiva dura EXACTAMENTE 5 s, sin narración.
 * Con el audio de edge-tts (voz.json) las animaciones se sincronizan con las
 * palabras reales; sin audio se estima a ~150 palabras por minuto.
 */
import { createContext, useContext } from "react";
import { FPS, Manifiesto, PPM_ESTIMADO, Timeline, Token, alinear, normalizar } from "../comun/timeline";
import guionJson from "./guion.json";

export const CUENTA_F = 5 * FPS;

export type Fase = "gancho" | "opciones" | "cuenta" | "revela" | "enlace" | "cierre";
type SegGuion = {
  id: string;
  ronda: number;
  fase: Fase;
  titulo: string;
  texto?: string;
  textoVoz?: string;
  min?: number;
  salidaExtra?: number;
  cuenta?: boolean;
};
type GuionG = { carpeta: string; entrada: number; salida: number; escenas: SegGuion[] };
export const guion = guionJson as unknown as GuionG;

export type Seg = SegGuion & {
  inicioF: number;
  durF: number;
  vozF: number;
  vozDurF: number;
  archivo: string | null;
  tokens: Token[];
};

export type Tiempo = { segs: Seg[]; totalF: number; conVoz: boolean; tl: Timeline };

export const calcularTiempo = (m: Manifiesto | null): Tiempo => {
  let cursor = 0;
  let conVoz = true;
  const segs: Seg[] = guion.escenas.map((e) => {
    if (e.cuenta) {
      const s: Seg = { ...e, inicioF: cursor, durF: CUENTA_F, vozF: 0, vozDurF: 0, archivo: null, tokens: [] };
      cursor += CUENTA_F;
      return s;
    }
    const toks = (e.texto ?? "").split(/\s+/).filter(Boolean);
    const voz = m?.escenas?.[e.id] ?? null;
    if (!voz) conVoz = false;
    const durVoz = voz ? voz.duracion : (toks.length / PPM_ESTIMADO) * 60;
    const tiempos = alinear(toks, voz ? voz.palabras : null, durVoz);
    const tokens = toks.map((texto, i) => ({ texto, norm: normalizar(texto), t: guion.entrada + tiempos[i].t, fin: guion.entrada + tiempos[i].fin }));
    const seg = Math.max(e.min ?? 0, guion.entrada + durVoz + guion.salida) + (e.salidaExtra ?? 0);
    const durF = Math.ceil(seg * FPS);
    const s: Seg = {
      ...e,
      inicioF: cursor,
      durF,
      vozF: Math.round(guion.entrada * FPS),
      vozDurF: Math.ceil(durVoz * FPS),
      archivo: voz ? voz.archivo : null,
      tokens,
    };
    cursor += durF;
    return s;
  });
  const narrados = segs.filter((s) => !s.cuenta);
  const tl: Timeline = {
    escenas: narrados.map((s) => ({ id: s.id, titulo: s.titulo, inicioF: s.inicioF, durF: s.durF, vozF: s.vozF, vozDurF: s.vozDurF, archivo: s.archivo, tokens: s.tokens })),
    totalF: cursor,
    conVoz,
  };
  return { segs, totalF: cursor, conVoz, tl };
};

export const TiempoContext = createContext<Tiempo>(calcularTiempo(null));

/**
 * Fases de una ronda en fotogramas LOCALES (desde el inicio de la ronda):
 * opc (opciones), cuenta, rev (consecuencias), enl (enlace), fin.
 * `cue(seg, palabra, n)` → fotograma local en que se dice esa palabra.
 */
export const useRonda = (ronda: number) => {
  const t = useContext(TiempoContext);
  const segs = t.segs.filter((s) => s.ronda === ronda);
  const ini = segs[0].inicioF;
  const de = (fase: Fase) => {
    const s = segs.find((x) => x.fase === fase);
    return s ? s.inicioF - ini : -1;
  };
  const ultimo = segs[segs.length - 1];
  const cue = (fase: Fase, pal: string, n = 1) => {
    const s = segs.find((x) => x.fase === fase)!;
    const key = normalizar(pal);
    let k = 0;
    for (const w of s.tokens) if (w.norm.startsWith(key) && ++k === n) return s.inicioF - ini + Math.round(w.t * FPS);
    throw new Error(`cue no encontrado en ronda ${ronda}/${fase}: "${pal}" #${n}`);
  };
  const finVoz = (fase: Fase) => {
    const s = segs.find((x) => x.fase === fase)!;
    return s.inicioF - ini + Math.round((s.tokens[s.tokens.length - 1]?.fin ?? 0) * FPS);
  };
  const opc = de("opciones");
  const cuenta = de("cuenta");
  const rev = de("revela");
  const enl = de("enlace");
  const fin = ultimo.inicioF + ultimo.durF - ini;
  /**
   * Tiempo de la escena: durante la cuenta la acción continúa en cámara lenta
   * (35 %), nunca se congela. Así el pie, la cola o el brillo siguen avanzando.
   */
  const LENTO = 0.35;
  const te = (f: number) => {
    if (cuenta < 0 || f < cuenta) return f;
    if (f < rev) return cuenta + (f - cuenta) * LENTO;
    return cuenta + (rev - cuenta) * LENTO + (f - rev);
  };
  return { ini, opc, cuenta, rev, enl, fin, cue, finVoz, te, segs };
};
