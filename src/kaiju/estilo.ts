import { loadFont as cargarMontserrat } from "@remotion/google-fonts/Montserrat";
import { loadFont as cargarInter } from "@remotion/google-fonts/Inter";

export const F_ROTULO = cargarMontserrat("normal", { weights: ["800", "900"], subsets: ["latin", "latin-ext"] }).fontFamily;
export const F_TEXTO = cargarInter("normal", { weights: ["600", "700"], subsets: ["latin", "latin-ext"] }).fontFamily;

export { prog, ventana, rebote, lerp, clampI, suave, interp } from "../comun/anim";

/** Colores de interfaz (iguales en todo el video). */
export const UI = {
  blanco: "#FFF8EE",
  tinta: "#0E0C16",
  panel: "rgba(14,12,24,0.84)",
  verde: "#2FD47A",
  rojo: "#FF4E45",
  oro: "#FFD27A",
  cian: "#5FE0FF",
};

/**
 * Paleta POR RONDA: cielo (3 tonos), luz principal (borde/rim del monstruo),
 * edificios, suelo y niebla atmosférica. Cada ronda tiene su propia luz.
 */
export type Paleta = {
  cielo: [string, string, string];
  luz: string; // luz de borde (rim light) y reflejos
  sol: string;
  lejano: string;
  edificio: string;
  edificioOsc: string;
  ventana: string;
  suelo: string;
  sueloClaro: string;
  acera: string;
  niebla: string;
  sombra: string;
  ambiente: string; // multiplicador de color del monstruo
};

export const PAL: Record<number, Paleta> = {
  // gancho y ronda 1: atardecer naranja
  1: {
    cielo: ["#3B2A5A", "#C8584A", "#FFB15C"],
    luz: "#FF9A4A",
    sol: "#FFE2A8",
    lejano: "#8A5A6E",
    edificio: "#3C3246",
    edificioOsc: "#271F30",
    ventana: "#FFC977",
    suelo: "#4A4049",
    sueloClaro: "#5E525A",
    acera: "#8C7A78",
    niebla: "rgba(255,150,90,0.18)",
    sombra: "rgba(20,8,16,0.55)",
    ambiente: "#B98A70",
  },
  // ronda 2: interior con luces rojas de emergencia
  2: {
    cielo: ["#1A0E14", "#3A1418", "#6A2020"],
    luz: "#FF3B30",
    sol: "#FF8A70",
    lejano: "#3A1A22",
    edificio: "#2A2228",
    edificioOsc: "#18121A",
    ventana: "#FF6A50",
    suelo: "#3A3034",
    sueloClaro: "#4C4044",
    acera: "#6A5A5C",
    niebla: "rgba(255,40,30,0.14)",
    sombra: "rgba(10,0,4,0.6)",
    ambiente: "#9A6060",
  },
  // ronda 3: noche, neones y el brillo del ataque
  3: {
    cielo: ["#05060F", "#0E1230", "#1E2450"],
    luz: "#FF7A2A",
    sol: "#DDE6FF",
    lejano: "#141A36",
    edificio: "#161A2C",
    edificioOsc: "#0C0E1A",
    ventana: "#7FD8FF",
    suelo: "#1C1E2A",
    sueloClaro: "#262A3A",
    acera: "#3A3C4C",
    niebla: "rgba(80,90,200,0.12)",
    sombra: "rgba(0,0,6,0.6)",
    ambiente: "#5A6080",
  },
  // ronda 4: tormenta con lluvia
  4: {
    cielo: ["#1C242C", "#33414C", "#55636C"],
    luz: "#BFE4FF",
    sol: "#E8F4FF",
    lejano: "#45525C",
    edificio: "#2E3840",
    edificioOsc: "#1E262C",
    ventana: "#E8D08A",
    suelo: "#2A3036",
    sueloClaro: "#3A434A",
    acera: "#5C666C",
    niebla: "rgba(170,190,205,0.2)",
    sombra: "rgba(4,8,12,0.5)",
    ambiente: "#7A8A94",
  },
  // ronda 5: amanecer en el puerto
  5: {
    cielo: ["#3E4A78", "#D98A8A", "#FFD2A0"],
    luz: "#FFC48A",
    sol: "#FFF1D0",
    lejano: "#7A7898",
    edificio: "#4A4A62",
    edificioOsc: "#33334A",
    ventana: "#FFE0A0",
    suelo: "#5A5560",
    sueloClaro: "#706A72",
    acera: "#8C8488",
    niebla: "rgba(255,200,170,0.2)",
    sombra: "rgba(20,14,30,0.5)",
    ambiente: "#B49A9A",
  },
};

/** Generador pseudoaleatorio con semilla fija (mulberry32). */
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

/** Vibración de cámara motivada por un impacto (determinista; se apaga sola). */
export const sacudida = (f: number, en: number, fuerza = 14, dur = 16) => {
  const d = f - en;
  if (d < 0 || d > dur) return { x: 0, y: 0 };
  const k = 1 - d / dur;
  return { x: Math.sin(d * 2.7) * fuerza * k * k, y: Math.cos(d * 3.3) * fuerza * 0.9 * k * k };
};

/** Suma de varias sacudidas. */
export const sacudidas = (f: number, ens: number[], fuerza = 14, dur = 16) =>
  ens.reduce((a, en) => {
    const s = sacudida(f, en, fuerza, dur);
    return { x: a.x + s.x, y: a.y + s.y };
  }, { x: 0, y: 0 });

export const mezclar = (a: string, b: string, p: number) => {
  const h = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const x = h(a);
  const y = h(b);
  const q = Math.max(0, Math.min(1, p));
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * q)).join(",")})`;
};

export type P = [number, number];

/** Cinemática inversa de dos huesos: codo/rodilla entre `a` y `b`. */
export const ik = (a: P, b: P, l1: number, l2: number, lado = 1): P => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  let d = Math.hypot(dx, dy);
  d = Math.min(d, l1 + l2 - 0.01);
  d = Math.max(d, Math.abs(l1 - l2) + 0.01);
  const ang = Math.atan2(dy, dx);
  const c = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d);
  const alfa = Math.acos(Math.max(-1, Math.min(1, c)));
  const g = ang - lado * alfa;
  return [a[0] + Math.cos(g) * l1, a[1] + Math.sin(g) * l1];
};
