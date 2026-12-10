/**
 * Estructura común de cada ronda:
 *   opciones (la acción avanza, la pista es visible) → cuenta de 5 s (cámara lenta
 *   al 35 %, música en silencio) → revelación: la MISMA escena se repite en cámara
 *   lenta con la cámara sobre cada opción equivocada (lo que pasa si te quedas ahí)
 *   y al final la correcta con "✓ SOBREVIVES" → enlace con el gancho a la siguiente.
 *
 * Cada escena es una función pura de `Estado`: `rel` es el tiempo (en fotogramas)
 * relativo al momento clave (impacto, barrido, ataque…), y `foco` dice en qué
 * opción está el protagonista en esa repetición.
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Disolver } from "../godzilla/Ronda1";
import { Accion, Gesto, Humano, ROPA_TU } from "./Gente";
import { interp, lerp, suave } from "./estilo";
import { Aciertos, CamaraLenta, Cuenta, Efecto, Gancho, Indicador, MarcaTu, Opcion, Pin, Sobrevives, Tarjetas, Veredicto } from "./Hud";
import { useRonda } from "./tiempo";

export type Fase = "opc" | "cuenta" | "rev" | "enl";

export type Estado = {
  f: number; // fotograma local de la ronda
  t: number; // tiempo de escena (ambiente: respiración, lluvia, multitud)
  rel: number; // fotogramas relativos al momento clave
  foco: number | null; // opción en la que está el protagonista (null: aún no eligió)
  fase: Fase;
  ventana: number; // índice de la repetición en curso (-1 fuera de la revelación)
};

export type OpcionR = Opcion & {
  lugar: string;
  motivo: string;
  palabra: string; // palabra de la revelación que nombra esta opción
  nPal?: number;
  pin: [number, number, number, number]; // x, y del círculo y punta (px, py)
  foco: [number, number, number]; // cámara de la repetición: cx, cy, zoom
  tu: [number, number]; // dónde está el protagonista en esa opción (pies)
  disuelve?: number; // rel en que la simulación se disuelve (opción equivocada)
  pose?: Accion; // postura del protagonista en esa opción
  mov?: (rel: number) => { x: number; y: number; accion?: Accion; s?: number; mira?: number }; // si se desplaza
  celebra?: number; // rel a partir del cual celebra (opción válida)
  mira?: number;
  marca?: [number, number]; // dónde dibujar la marca TÚ si difiere de `tu`
  ver?: [number, number, number]; // cámara al presentar la opción (por defecto `foco`)
};

export type Camara = { cx: number; cy: number; z: number };

export type CfgRonda = {
  ronda: number;
  dificultad: "FÁCIL" | "MEDIA" | "DIFÍCIL";
  opciones: OpcionR[]; // en orden 1..5
  orden: number[]; // orden en que la voz las revela (la última es la válida)
  valida: number;
  razon: string;
  palabraValida: string; // "cuatro" en "¡El cuatro!"
  gancho?: string;
  aciertosPrevios: number;
  lead?: number; // fotogramas antes del momento clave al empezar cada repetición
  vel?: number; // velocidad de la repetición (cámara lenta)
  escalaTu?: number;
  inicioTu: (e: Estado) => { x: number; y: number; mira: number; s: number; accion: Accion; gesto?: Gesto };
  camara: (e: Estado) => Camara;
  sacudida?: (e: Estado) => { x: number; y: number };
  escena: (e: Estado, tu: React.ReactNode) => React.ReactNode;
  encima?: (e: Estado) => React.ReactNode; // capas de pantalla (lluvia, viñeta)
  sonidos?: (info: InfoRonda) => React.ReactNode;
  fondo?: string;
};

export type InfoRonda = ReturnType<typeof useRonda> & {
  ventanas: { n: number; desde: number; hasta: number }[];
  clave: number[]; // fotogramas locales en que ocurre el momento clave (intro + cada repetición)
  relDe: (f: number) => number;
  enRel: (k: number, rel: number) => number; // fotograma en que la repetición k llega a `rel`
};

const clampCam = (c: Camara): Camara => {
  const z = Math.max(1, c.z);
  const hx = 960 / z;
  const hy = 540 / z;
  return { z, cx: Math.min(1920 - hx + 200, Math.max(hx - 200, c.cx)), cy: Math.min(1080 - hy + 60, Math.max(hy - 120, c.cy)) };
};

/** Protagonista (TÚ): ropa turquesa propia y aro dorado; en la opción equivocada se disuelve (simulación) justo antes del golpe. */
export const Tu: React.FC<{ e: Estado; x: number; y: number; escala: number; ok: boolean; mira?: number; accion: Accion; s?: number; gesto?: Gesto; disuelve?: number }> = ({
  e,
  x,
  y,
  escala,
  ok,
  mira = 1,
  accion,
  s = 0,
  gesto = "miedo",
  disuelve = -6,
}) => {
  const av = <Humano x={x} y={y} escala={escala} mira={mira} ropa={ROPA_TU} accion={accion} s={s} gesto={gesto} tu />;
  if (ok || e.foco === null) return av;
  return (
    <Disolver t={e.rel} t0={disuelve} x={x} y={y} alto={180 * escala}>
      {av}
    </Disolver>
  );
};

export const RondaBase: React.FC<{ cfg: CfgRonda }> = ({ cfg }) => {
  const f = useCurrentFrame();
  const r = useRonda(cfg.ronda);
  const lead = cfg.lead ?? 36;
  const vel = cfg.vel ?? 0.45;
  const ops = cfg.opciones;
  const NUM = ["uno", "dos", "tres", "cuatro", "cinco", "seis"];
  // "Ronda dos. … Dos, el puente": el número de la ronda aparece antes que la opción
  const aparece = ops.map((o) => r.cue("opciones", NUM[o.n - 1], o.n === cfg.ronda ? 2 : 1));
  // ventanas de repetición
  const inicios = cfg.orden.map((n, k) => {
    if (k === 0) return r.rev;
    const o = ops[n - 1];
    return Math.max(r.rev + 20, r.cue("revela", o.palabra, o.nPal ?? 1) - 8);
  });
  // cada repetición dura lo que la voz tarda en nombrar la opción: el momento clave
  // cae siempre hacia la mitad de su ventana (la cámara lenta se ajusta)
  const ventanas = cfg.orden.map((n, k) => {
    const desde = inicios[k];
    const hasta = k < inicios.length - 1 ? inicios[k + 1] : r.enl;
    const v = k < inicios.length - 1 ? Math.max(vel, lead / Math.max(16, (hasta - desde) * 0.55)) : vel;
    return { n, desde, hasta, vel: v };
  });
  const kValida = ventanas.length - 1;
  const cueValida = r.cue("revela", cfg.palabraValida);
  const teRev = r.te(r.rev);
  const relDe = (fr: number): number => {
    if (fr < r.rev) return r.te(fr) - teRev - lead;
    for (let k = ventanas.length - 1; k >= 0; k--) if (fr >= ventanas[k].desde) {
      const v = ventanas[k];
      if (k === kValida && fr >= r.enl) {
        const relFin = -lead + (r.enl - v.desde) * v.vel;
        return relFin + (fr - r.enl);
      }
      return -lead + (fr - v.desde) * v.vel;
    }
    return -lead;
  };
  const fase: Fase = f < r.cuenta ? "opc" : f < r.rev ? "cuenta" : f < r.enl ? "rev" : "enl";
  let ventana = -1;
  for (let k = 0; k < ventanas.length; k++) if (f >= ventanas[k].desde) ventana = k;
  const foco = fase === "rev" || fase === "enl" ? ventanas[Math.max(0, ventana)].n : null;
  const e: Estado = { f, t: r.te(f), rel: relDe(f), foco, fase, ventana };
  const clave = ventanas.map((v) => Math.round(v.desde + lead / v.vel));
  const enRel = (k: number, rel: number) => Math.round(ventanas[k].desde + (rel + lead) / ventanas[k].vel);
  const info: InfoRonda = { ...r, ventanas, clave, relDe, enRel };

  // cámara: al nombrar cada opción, acercamiento de ~1,3 s a ese objeto; luego plano general
  let cam = cfg.camara(e);
  if (fase === "opc" || fase === "cuenta") {
    const general = cam;
    const keys: { f: number; c: Camara }[] = [{ f: aparece[0] - 10, c: general }];
    ops.forEach((o, i) => {
      const v = o.ver ?? o.foco;
      const c = clampCam({ cx: v[0], cy: v[1], z: v[2] });
      const a = aparece[i];
      const sig = i < ops.length - 1 ? aparece[i + 1] : a + 52;
      const fin = Math.max(a + 24, Math.min(a + 46, sig - 8));
      keys.push({ f: a + 6, c }, { f: fin, c });
      if (i < ops.length - 1 && sig - fin > 26) keys.push({ f: fin + 14, c: general });
    });
    keys.push({ f: keys[keys.length - 1].f + 16, c: general });
    for (let k = 0; k < keys.length - 1; k++) {
      const A = keys[k];
      const B = keys[k + 1];
      if (f >= A.f && f < B.f) {
        const p = suave(f, A.f, B.f);
        cam = { cx: lerp(A.c.cx, B.c.cx, p), cy: lerp(A.c.cy, B.c.cy, p), z: lerp(A.c.z, B.c.z, p) };
      }
    }
  }
  if (fase === "rev" || fase === "enl") {
    const v = ventanas[ventana];
    const objetivo = (n: number): Camara => {
      const o = ops[n - 1].foco;
      return clampCam({ cx: o[0], cy: o[1], z: o[2] });
    };
    const prev = ventana > 0 ? objetivo(ventanas[ventana - 1].n) : cam;
    const act = objetivo(v.n);
    const p = suave(f, v.desde, v.desde + 12);
    cam = { cx: lerp(prev.cx, act.cx, p), cy: lerp(prev.cy, act.cy, p), z: lerp(prev.z, act.z, p) };
    if (fase === "enl") {
      const general = cfg.camara(e);
      const q = suave(f, r.enl, r.enl + 30);
      cam = { cx: lerp(cam.cx, general.cx, q), cy: lerp(cam.cy, general.cy, q), z: lerp(cam.z, general.z, q) };
    }
  }
  // vaivén suave de cámara en mano (nunca estática)
  cam = { cx: cam.cx + Math.sin(f / 53) * 7 + Math.sin(f / 23) * 2, cy: cam.cy + Math.cos(f / 61) * 5, z: cam.z * (1 + Math.sin(f / 97) * 0.006) };
  const sh = cfg.sacudida ? cfg.sacudida(e) : { x: 0, y: 0 };
  const T = `translate(${(960 + sh.x).toFixed(1)},${(540 + sh.y).toFixed(1)}) scale(${cam.z.toFixed(4)}) translate(${(-cam.cx).toFixed(1)},${(-cam.cy).toFixed(1)})`;

  // protagonista
  const esc = cfg.escalaTu ?? 0.42;
  let tu: React.ReactNode;
  let posTu: [number, number];
  if (foco === null) {
    const i = cfg.inicioTu(e);
    posTu = [i.x, i.y];
    tu = <Tu e={e} x={i.x} y={i.y} escala={esc} ok mira={i.mira} accion={i.accion} s={i.s} gesto={i.gesto ?? (fase === "cuenta" ? "miedo" : "alerta")} />;
  } else {
    const o = ops[foco - 1];
    const ok = foco === cfg.valida;
    const m = o.mov ? o.mov(e.rel) : null;
    const x = m ? m.x : o.tu[0];
    const y = m ? m.y : o.tu[1];
    posTu = m ? [x, y] : o.marca ?? o.tu;
    const celebra = ok && e.rel > (o.celebra ?? 34);
    const accion: Accion = celebra ? "celebrar" : m?.accion ?? o.pose ?? "agachado";
    const gesto: Gesto = celebra ? "alivio" : e.rel < -30 ? "alerta" : "miedo";
    tu = <Tu e={e} x={x} y={y} escala={esc} ok={ok} mira={m?.mira ?? o.mira ?? (x > 960 ? -1 : 1)} accion={accion} s={m?.s ?? e.t} gesto={gesto} disuelve={o.disuelve} />;
  }

  const marcas: Record<number, number> = {};
  ventanas.forEach((v, k) => {
    marcas[v.n] = k === kValida ? cueValida : v.desde + 16;
  });

  return (
    <AbsoluteFill style={{ background: cfg.fondo ?? "#000" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <g transform={T}>
          {cfg.escena(e, tu)}
          {ops.map((o, i) => (
            <Pin key={o.n} n={o.n} idx={i} x={o.pin[0]} y={o.pin[1]} px={o.pin[2]} py={o.pin[3]} f={f} aparece={aparece[i]} marca={marcas[o.n]} valida={cfg.valida} zoom={cam.z} />
          ))}
          {foco === null || foco === cfg.valida || e.rel < -8 ? <MarcaTu x={posTu[0]} y={posTu[1] - 190 * esc - 10} f={f} zoom={cam.z} /> : null}
        </g>
        {cfg.encima ? cfg.encima(e) : null}
      </svg>
      <Indicador ronda={cfg.ronda} dificultad={cfg.dificultad} />
      <Aciertos hechos={cfg.aciertosPrevios} suma={{ en: cueValida, n: cfg.valida }} />
      <Tarjetas opciones={ops} aparece={aparece} marcas={marcas} valida={cfg.valida} sale={r.enl + 6} />
      <Cuenta desde={r.cuenta} />
      <CamaraLenta desde={r.rev} hasta={r.enl - 4} />
      {ventanas.map((v, k) => {
        const o = ops[v.n - 1];
        if (k === kValida) return null;
        return <Veredicto key={v.n} n={v.n} idx={v.n - 1} lugar={o.lugar} motivo={o.motivo} ok={false} desde={v.desde + 10} hasta={v.hasta} />;
      })}
      <Sobrevives desde={cueValida + 4} hasta={r.enl + 12} razon={cfg.razon} />
      {cfg.gancho ? <Gancho texto={cfg.gancho} desde={r.enl + 10} hasta={r.fin - 4} /> : null}
      {/* golpe musical al revelar y al acertar */}
      <Efecto archivo="revela" en={r.rev} vol={0.55} />
      <Efecto archivo="acierto" en={cueValida} vol={0.5} />
      {ventanas.slice(0, kValida).map((v) => (
        <Efecto key={v.n} archivo="marca-no" en={v.desde + 16} vol={0.32} dur={30} />
      ))}
      {cfg.sonidos ? cfg.sonidos(info) : null}
      {/* fundido de entrada/salida de la ronda */}
      <AbsoluteFill style={{ background: "#000", opacity: Math.max(interp(f, [0, 10], [1, 0]), interp(f, [r.fin - 10, r.fin], [0, 1])), zIndex: 60, pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
