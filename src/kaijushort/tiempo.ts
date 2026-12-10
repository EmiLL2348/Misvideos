/**
 * Línea de tiempo del Short (30 fps). guion.json es la fuente única:
 * tramo = max(min, entrada + audio + salida); la cuenta dura exactamente `cuentaSeg`.
 * Sin voz.json se estima a ~175 palabras por minuto (voz +28 %).
 */
import { FPS, Manifiesto, alinear, normalizar } from "../comun/timeline";
import guionJson from "./guion.json";

export type FaseS = "gancho" | "opciones" | "cuenta" | "revela" | "cta";
type SegG = { id: string; fase: FaseS; titulo: string; texto?: string; min?: number; cuenta?: boolean };
type GuionS = { carpeta: string; entrada: number; salida: number; cuentaSeg: number; escenas: SegG[] };
export const guionS = guionJson as unknown as GuionS;

export type Palabra = { texto: string; norm: string; f: number; fin: number }; // fotogramas GLOBALES
export type SegS = SegG & { inicioF: number; durF: number; vozF: number; vozDurF: number; archivo: string | null; palabras: Palabra[] };
export type TiempoS = { segs: SegS[]; totalF: number; conVoz: boolean };

const PPM = 175;

export const calcularTiempoS = (m: Manifiesto | null): TiempoS => {
  let cursor = 0;
  let conVoz = true;
  const segs = guionS.escenas.map((e): SegS => {
    if (e.cuenta) {
      const durF = Math.round(guionS.cuentaSeg * FPS);
      const s: SegS = { ...e, inicioF: cursor, durF, vozF: 0, vozDurF: 0, archivo: null, palabras: [] };
      cursor += durF;
      return s;
    }
    const toks = (e.texto ?? "").split(/\s+/).filter(Boolean);
    const voz = m?.escenas?.[e.id] ?? null;
    if (!voz) conVoz = false;
    const dur = voz ? voz.duracion : (toks.length / PPM) * 60;
    const tiempos = alinear(toks, voz ? voz.palabras : null, dur);
    const ini = cursor + guionS.entrada * FPS;
    const palabras = toks.map((texto, i) => ({ texto, norm: normalizar(texto), f: Math.round(ini + tiempos[i].t * FPS), fin: Math.round(ini + tiempos[i].fin * FPS) }));
    const durF = Math.ceil(Math.max(e.min ?? 0, guionS.entrada + dur + guionS.salida) * FPS);
    const s: SegS = { ...e, inicioF: cursor, durF, vozF: Math.round(guionS.entrada * FPS), vozDurF: Math.ceil(dur * FPS), archivo: voz ? voz.archivo : null, palabras };
    cursor += durF;
    return s;
  });
  return { segs, totalF: cursor, conVoz };
};

/** Fotograma global en que se dice `pal` (n-ésima aparición) dentro de la fase. */
export const cueS = (t: TiempoS, fase: FaseS, pal: string, n = 1) => {
  const s = t.segs.find((x) => x.fase === fase)!;
  const k0 = normalizar(pal);
  let k = 0;
  for (const w of s.palabras) if (w.norm.startsWith(k0) && ++k === n) return w.f;
  throw new Error(`cue no encontrado en ${fase}: ${pal}`);
};
export const faseS = (t: TiempoS, fase: FaseS) => t.segs.find((x) => x.fase === fase)!;
