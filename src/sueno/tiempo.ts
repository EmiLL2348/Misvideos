/**
 * Línea de tiempo de "¿Qué pasaría si dejaras de dormir?" (30 fps).
 * guion.json es la fuente única: tramo = max(min, entrada + audio + salida) + salidaExtra;
 * las cuentas de los quizzes duran exactamente `cuentaSeg`.
 * Sin voz.json se estima a ~145 palabras por minuto.
 */
import { FPS, Manifiesto, alinear, normalizar } from "../comun/timeline";
import guionJson from "./guion.json";

type SegG = { id: string; sec: number; quiz?: number; titulo: string; texto?: string; min?: number; cuenta?: boolean; salidaExtra?: number };
type GuionZ = { carpeta: string; entrada: number; salida: number; cuentaSeg: number; escenas: SegG[] };
export const guionZ = guionJson as unknown as GuionZ;

export type Palabra = { texto: string; norm: string; f: number; fin: number }; // fotogramas GLOBALES
export type SegZ = SegG & { inicioF: number; durF: number; finF: number; vozF: number; vozDurF: number; archivo: string | null; palabras: Palabra[] };
export type TiempoZ = { segs: SegZ[]; totalF: number; conVoz: boolean; seg: (id: string) => SegZ; cue: (id: string, pal: string, n?: number) => number };

const PPM = 145;

export const calcularTiempoZ = (m: Manifiesto | null): TiempoZ => {
  let cursor = 0;
  let conVoz = true;
  const segs = guionZ.escenas.map((e): SegZ => {
    if (e.cuenta) {
      const durF = Math.round(guionZ.cuentaSeg * FPS);
      const s: SegZ = { ...e, inicioF: cursor, durF, finF: cursor + durF, vozF: 0, vozDurF: 0, archivo: null, palabras: [] };
      cursor += durF;
      return s;
    }
    const toks = (e.texto ?? "").split(/\s+/).filter(Boolean);
    const voz = m?.escenas?.[e.id] ?? null;
    if (!voz) conVoz = false;
    const dur = voz ? voz.duracion : (toks.length / PPM) * 60;
    const tiempos = alinear(toks, voz ? voz.palabras : null, dur);
    const ini = cursor + guionZ.entrada * FPS;
    const palabras = toks.map((texto, i) => ({ texto, norm: normalizar(texto), f: Math.round(ini + tiempos[i].t * FPS), fin: Math.round(ini + tiempos[i].fin * FPS) }));
    const durF = Math.ceil((Math.max(e.min ?? 0, guionZ.entrada + dur + guionZ.salida) + (e.salidaExtra ?? 0)) * FPS);
    const s: SegZ = { ...e, inicioF: cursor, durF, finF: cursor + durF, vozF: Math.round(guionZ.entrada * FPS), vozDurF: Math.ceil(dur * FPS), archivo: voz ? voz.archivo : null, palabras };
    cursor += durF;
    return s;
  });
  const seg = (id: string) => {
    const s = segs.find((x) => x.id === id);
    if (!s) throw new Error(`tramo no encontrado: ${id}`);
    return s;
  };
  /** Fotograma global en que se dice `pal` (n-ésima aparición; coincidencia exacta para letras sueltas). */
  const cue = (id: string, pal: string, n = 1) => {
    const s = seg(id);
    const k0 = normalizar(pal);
    let k = 0;
    for (const w of s.palabras) if ((k0.length <= 2 ? w.norm === k0 : w.norm.startsWith(k0)) && ++k === n) return w.f;
    throw new Error(`cue no encontrado en ${id}: ${pal}`);
  };
  return { segs, totalF: cursor, conVoz, seg, cue };
};
