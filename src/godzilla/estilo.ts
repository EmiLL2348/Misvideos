import { loadFont as cargarMontserrat } from "@remotion/google-fonts/Montserrat";
import { loadFont as cargarInter } from "@remotion/google-fonts/Inter";

export const F_ROTULO = cargarMontserrat("normal", { weights: ["800", "900"], subsets: ["latin", "latin-ext"] }).fontFamily;
export const F_TEXTO = cargarInter("normal", { weights: ["600", "700"], subsets: ["latin", "latin-ext"] }).fontFamily;

/**
 * Paleta fija: ciudad costera ficticia al atardecer. El sol está SIEMPRE a la
 * izquierda (sobre el mar, al oeste): la luz llega desde la izquierda y las
 * sombras caen a la derecha en todos los planos. El mar siempre queda a la izquierda.
 */
export const C = {
  cieloAlto: "#4E3A78",
  cieloMedio: "#A9628F",
  cieloBajo: "#EE9F7C",
  horizonte: "#FFD2A2",
  sol: "#FFF0C8",
  nube: "#F7B79A",
  nubeSombra: "#8E5C86",

  lejano: "#6C5B8A",
  lejanoClaro: "#8A6E96",
  edificio: "#1F4A5A",
  edificioOscuro: "#153744",
  edificioLuz: "#2F6C7E",
  edificioTecho: "#2B5D6E",
  ventana: "#F4C76C",
  ventanaApagada: "#21495A",

  asfalto: "#3A3F4E",
  asfaltoClaro: "#4A5063",
  acera: "#7A7586",
  aceraClara: "#9C93A0",
  linea: "#EDE3C8",
  concreto: "#A79C9C",
  concretoOscuro: "#7C7276",

  mar: "#2E5878",
  marClaro: "#4E86A6",
  espuma: "#D8ECF2",
  agua: "#3C79A0",

  colina: "#4E5E5A",
  colinaClara: "#6C7A68",

  ambar: "#FFB23E",
  azul: "#4FD8FF",
  azulBlanco: "#E8FCFF",

  gz: "#3A3C41",
  gzOscuro: "#24262A",
  gzClaro: "#565961",
  gzBorde: "#17181B",
  placa: "#9B968C",
  placaOscura: "#5D5A55",
  placaClara: "#C4BDAF",

  verde: "#2FD47A",
  rojo: "#FF5A4E",
  blanco: "#FFF8EE",
  tinta: "#141218",
  panel: "rgba(16,14,30,0.82)",
};

export { prog, ventana, rebote, lerp, clampI, suave, interp } from "../comun/anim";

/** Generador pseudoaleatorio con semilla fija (mulberry32): partículas y texturas deterministas. */
export const azar = (semilla: number) => {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** Vibración breve de cámara motivada por un impacto (determinista; se apaga sola). */
export const sacudida = (f: number, en: number, fuerza = 14, dur = 14) => {
  const d = f - en;
  if (d < 0 || d > dur) return { x: 0, y: 0 };
  const k = 1 - d / dur;
  return { x: Math.sin(d * 2.7) * fuerza * k * k, y: Math.cos(d * 3.3) * fuerza * 0.8 * k * k };
};

export const mezclar = (a: string, b: string, p: number) => {
  const h = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const x = h(a);
  const y = h(b);
  const q = Math.max(0, Math.min(1, p));
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * q)).join(",")})`;
};
