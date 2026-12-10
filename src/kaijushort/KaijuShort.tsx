/**
 * SHORT vertical "¿Dónde te escondes del fuego?" — 1080×1920 · 30 fps · 25–32 s.
 * Basado en la ronda 3 del video largo (misma respuesta: bajo el puente; misma pista:
 * el monstruo sigue la ALARMA y la ola de calor corre a ras de calle).
 * Zonas seguras de Shorts: nada importante en los 220 px de arriba, los 420 de abajo ni
 * los 160 de la derecha → todo el texto se centra en x = 480 y vive entre y = 240 y 1490.
 * El final repite el primer fotograma (lomo encendiéndose) para que el Short haga bucle.
 */
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, CalculateMetadataFunction, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Manifiesto, leerManifiesto } from "../comun/timeline";
import { Disolver } from "../godzilla/Ronda1";
import { Accion, Gesto, Humano, ROPA_TU } from "../kaiju/Gente";
import { Efecto, Pista, PistaContext } from "../kaiju/Hud";
import { F_ROTULO, interp, lerp, rebote, suave } from "../kaiju/estilo";
import { CAMION_X, CONT_X, Cam, Escena, EstadoS, GR, REPISA, SUELO } from "./Escena";
import { TiempoS, calcularTiempoS, cueS, faseS, guionS } from "./tiempo";

export type KaijuShortProps = { manifiesto: Manifiesto | null; pista: Pista; depurar?: Cam | null };

export const metadatosKaijuShort: CalculateMetadataFunction<KaijuShortProps> = async ({ props }) => {
  const manifiesto = await leerManifiesto(staticFile(`${guionS.carpeta}/voz.json`));
  return { durationInFrames: calcularTiempoS(manifiesto).totalF, props: { ...props, manifiesto } };
};

const CX = 480; // centro de la zona segura (x)
const AMARILLO = "#FFD23A";
const VERDE = "#2FD47A";
const ROJO = "#FF3B30";
const COLOR_N = ["#E8553E", "#2E8BE6", "#E2B11E", "#A25BE0"];
const OPC = [
  { n: 1, txt: "Tras el camión", frase: "El camión era inflamable." },
  { n: 2, txt: "El contenedor", frase: "El contenedor se calienta como un horno." },
  { n: 3, txt: "Bajo el puente", frase: "Bajo el puente no llega el calor." },
  { n: 4, txt: "Sobre el puente", frase: "Encima del puente, el calor te alcanza." },
];
const ORDEN = [1, 2, 4, 3]; // orden de la revelación (la última es la correcta)
const VALIDA = 3;
const ESC_TU = 0.44;

/** Dónde está TÚ en cada opción (pies), postura y cuándo se disuelve si es la equivocada. */
const TU_EN: Record<number, { x: number; y: number; mira: number; accion: Accion; disuelve: number }> = {
  1: { x: CAMION_X + 24, y: GR - 6, mira: 1, accion: "cubrirse", disuelve: 9 },
  2: { x: CONT_X + 45, y: GR - 4, mira: 1, accion: "cubrirse", disuelve: 16 },
  3: { x: 500, y: REPISA, mira: -1, accion: "cubrirse", disuelve: 999 },
  4: { x: 540, y: SUELO, mira: -1, accion: "cubrirse", disuelve: 15 },
};
/** Encuadre de cada escondite (punto del mundo y zoom). */
const VER: Record<number, [number, number, number]> = {
  1: [CAMION_X + 150, GR - 90, 1.85],
  2: [CONT_X + 90, GR - 90, 1.95],
  3: [500, REPISA - 40, 1.9],
  4: [520, SUELO - 70, 1.9],
};

const cam = (wx: number, wy: number, z: number, sx = CX, sy = 1000): Cam => ({ wx, wy, z, sx, sy });
const mezclaCam = (a: Cam, b: Cam, p: number): Cam => ({
  wx: lerp(a.wx, b.wx, p),
  wy: lerp(a.wy, b.wy, p),
  z: Math.exp(lerp(Math.log(a.z), Math.log(b.z), p)),
  sx: lerp(a.sx, b.sx, p),
  sy: lerp(a.sy, b.sy, p),
});
/** Recorrido de cámara por fotogramas clave (suavizado). */
const recorrido = (f: number, keys: { f: number; c: Cam }[]): Cam => {
  if (f <= keys[0].f) return keys[0].c;
  for (let k = 0; k < keys.length - 1; k++) if (f < keys[k + 1].f) return mezclaCam(keys[k].c, keys[k + 1].c, suave(f, keys[k].f, keys[k + 1].f));
  return keys[keys.length - 1].c;
};

type Marcas = ReturnType<typeof marcas>;
const marcas = (tm: TiempoS) => {
  const opc = faseS(tm, "opciones").inicioF;
  const cuenta = faseS(tm, "cuenta").inicioF;
  const rev = faseS(tm, "revela").inicioF;
  const cta = faseS(tm, "cta").inicioF;
  const aparece = ["uno", "dos", "tres", "cuatro"].map((w) => cueS(tm, "opciones", w));
  const escucha = cueS(tm, "opciones", "escucha");
  const cueValida = cueS(tm, "revela", "tres");
  const inicios = [rev, cueS(tm, "revela", "contenedor") - 6, cueS(tm, "revela", "encima") - 6, cueValida - 10];
  const L = 26;
  const ventanas = ORDEN.map((n, k) => {
    const desde = inicios[k];
    const hasta = k < 3 ? inicios[k + 1] : cta;
    const v = k < 3 ? (L + 30) / Math.max(20, (hasta - desde) * 0.8) : 0.75;
    return { n, desde, hasta, v };
  });
  const grid = aparece[3] + 34;
  return { opc, cuenta, rev, cta, aparece, escucha, cueValida, ventanas, L, grid, total: tm.totalF };
};

/** Estado de la escena, cámara y protagonista en el fotograma `fr`. */
const plano = (fr: number, m: Marcas) => {
  const { opc, cuenta, rev, cta, aparece, escucha, ventanas, L } = m;
  let e: EstadoS = { t: fr, rel: -400, foco: null, giro: 0, carga: 0.3, bocaFuego: 0, alarma: false };
  let c: Cam;
  let tuAcc: Accion = "mirar";
  let tuGesto: Gesto = "miedo";
  let distorsion = 0;
  const g1 = Math.min(opc - 22, 46);
  if (fr < opc) {
    // GANCHO: primer plano del lomo que se enciende de la cola a la cabeza; luego TÚ mira arriba
    e = { ...e, carga: interp(fr, [0, g1], [0.42, 0.86]) };
    if (fr < g1) c = recorrido(fr, [
      { f: 0, c: cam(-170, 640, 2.0, CX, 1120) },
      { f: g1, c: cam(380, 430, 2.25, CX, 1080) },
    ]);
    else c = recorrido(fr, [
      { f: g1, c: cam(548, SUELO - 70, 7.6, CX, 1190) },
      { f: opc + 6, c: cam(548, SUELO - 72, 8.4, CX, 1190) },
    ]);
  } else if (fr < cuenta) {
    // OPCIONES: zoom rápido a cada escondite; luego plano general con la pista (alarma)
    e = { ...e, carga: 0.75 + Math.sin(fr / 6) * 0.04, giro: interp(fr, [escucha + 4, escucha + 46], [0, 1]), alarma: fr >= escucha };
    const general = cam(760, 640, 0.66, CX, 1000);
    const keys: { f: number; c: Cam }[] = [{ f: opc, c: cam(548, SUELO - 72, 8.4, CX, 1190) }];
    aparece.forEach((a, i) => {
      const v = VER[i + 1];
      const sig = i < 3 ? aparece[i + 1] : a + 48;
      keys.push({ f: a + 5, c: cam(v[0], v[1], v[2], CX, 1100) }, { f: Math.max(a + 10, sig - 5), c: cam(v[0], v[1], v[2] * 1.06, CX, 1100) });
    });
    keys.push({ f: aparece[3] + 52, c: general }, { f: cuenta, c: cam(740, 620, 0.7, CX, 1000) });
    c = recorrido(fr, keys);
    tuAcc = fr < aparece[0] ? "mirar" : "mirar";
    tuGesto = "alerta";
  } else if (fr < rev) {
    // CUENTA: el fuego empieza a salir de la boca; leve acercamiento
    const p = (fr - cuenta) / (rev - cuenta);
    e = { ...e, carga: 0.85 + 0.15 * p, giro: 1, alarma: true, bocaFuego: p, rel: lerp(-70, -30, p) };
    c = mezclaCam(cam(740, 620, 0.7, CX, 1000), cam(690, 430, 1.15, 420, 820), suave(fr, cuenta, cuenta + 40));
    distorsion = 3 * p;
    tuGesto = "miedo";
    tuAcc = "cubrirse";
  } else {
    // REVELACIÓN (cámara lenta) y LLAMADA FINAL
    let k = 0;
    for (let i = 0; i < ventanas.length; i++) if (fr >= ventanas[i].desde) k = i;
    const w = ventanas[k];
    let rel = -L + (Math.min(fr, cta) - w.desde) * w.v;
    if (fr >= cta) rel += (fr - cta) * 1;
    e = { ...e, carga: 1, giro: 1, alarma: true, bocaFuego: 0, rel, foco: w.n };
    distorsion = interp(rel, [0, 10, 70, 110], [0, 9, 9, 3]);
    const v = VER[w.n];
    const prev = k > 0 ? VER[ventanas[k - 1].n] : [0, 0, 1];
    const desdeC = k > 0 ? cam(prev[0], prev[1], prev[2] * 0.85, CX, 1150) : cam(690, 430, 1.15, 420, 820);
    c = mezclaCam(desdeC, cam(v[0], v[1], v[2] * 0.85, CX, 1150), suave(fr, w.desde, w.desde + 10));
    if (w.n === VALIDA) {
      // primer plano de TÚ respirando aliviado
      const cerca = suave(fr, m.cueValida + 26, m.cueValida + 50);
      c = mezclaCam(c, cam(500, REPISA - 50, 6.2, CX, 1080), cerca);
      tuAcc = rel > 40 ? "celebrar" : "cubrirse";
      tuGesto = rel > 40 ? "alivio" : "miedo";
    } else tuAcc = TU_EN[w.n].accion;
    if (fr >= cta) {
      e = { ...e, oscuro: interp(fr, [cta, cta + 14], [0, 0.55]) };
      c = mezclaCam(c, cam(660, 820, 0.86, CX, 900), suave(fr, cta, cta + 22));
      tuAcc = "mirar";
      tuGesto = "alivio";
    }
  }
  // TÚ
  let tu: React.ReactNode;
  if (e.foco === null) {
    tu = <Humano x={548} y={SUELO} escala={ESC_TU} mira={-1} ropa={ROPA_TU} accion={tuAcc} s={fr} gesto={tuGesto} tu />;
  } else {
    const p = TU_EN[e.foco];
    const av = <Humano x={p.x} y={p.y} escala={ESC_TU} mira={p.mira} ropa={ROPA_TU} accion={e.foco === VALIDA ? tuAcc : p.accion} s={fr} gesto={e.foco === VALIDA ? tuGesto : e.rel < -10 ? "alerta" : "miedo"} tu />;
    tu =
      e.foco === VALIDA ? (
        av
      ) : (
        <Disolver t={e.rel} t0={p.disuelve} x={p.x} y={p.y} alto={180 * ESC_TU}>
          {av}
        </Disolver>
      );
  }
  // vaivén de cámara en mano (nunca estática)
  c = { ...c, wx: c.wx + (Math.sin(fr / 41) * 6 + Math.sin(fr / 17) * 2) / Math.sqrt(c.z), wy: c.wy + (Math.cos(fr / 53) * 5) / Math.sqrt(c.z), z: c.z * (1 + Math.sin(fr / 71) * 0.008) };
  // sacudida en cada disparo
  if (e.rel > 0 && e.rel < 26) {
    const s = (1 - e.rel / 26) * 14;
    c = { ...c, sx: c.sx + Math.sin(fr * 2.7) * s, sy: c.sy + Math.cos(fr * 3.1) * s };
  }
  return { e, c, tu, distorsion };
};

/* ─────────────────────────── textos ─────────────────────────── */

const contorno = (px: number, color = "#000") => ({
  WebkitTextStroke: `${px}px ${color}`,
  paintOrder: "stroke fill" as const,
});

const Llama: React.FC<{ tam: number }> = ({ tam }) => (
  <svg width={tam} height={tam * 1.25} viewBox="-50 -125 100 125" style={{ display: "block" }}>
    <path d="M-40,0 Q-55,-55 -12,-92 Q-20,-55 6,-46 Q0,-90 22,-122 Q30,-70 46,-40 Q58,-14 40,0 Z" fill="#FF5A14" stroke="#000" strokeWidth={7} />
    <path d="M-20,0 Q-26,-34 0,-58 Q4,-30 20,-24 Q28,-8 18,0 Z" fill="#FFD25A" />
  </svg>
);

const Insignia: React.FC<{ n: number; tam: number; color?: string }> = ({ n, tam, color }) => (
  <div
    style={{
      width: tam,
      height: tam,
      flex: "none",
      borderRadius: tam / 2,
      background: color ?? COLOR_N[n - 1],
      border: `${Math.round(tam * 0.06)}px solid #FFF8EE`,
      boxSizing: "border-box",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: F_ROTULO,
      fontWeight: 900,
      fontSize: tam * 0.8,
      color: "#FFF8EE",
      lineHeight: 1,
      boxShadow: "0 10px 30px rgba(0,0,0,0.55)",
      ...contorno(Math.round(tam * 0.05)),
    }}
  >
    {n}
  </div>
);

const Centro: React.FC<{ top: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ top, children, style }) => (
  <div style={{ position: "absolute", left: 0, width: CX * 2, top, display: "flex", flexDirection: "column", alignItems: "center", ...style }}>{children}</div>
);

const Gancho: React.FC<{ fr: number; m: Marcas }> = ({ fr, m }) => {
  const fuera = interp(fr, [m.opc - 8, m.opc], [1, 0]);
  if (fuera <= 0) return null;
  const pulso = 1 + Math.sin(fr / 4) * 0.025;
  return (
    <Centro top={700} style={{ opacity: fuera, transform: `scale(${pulso})` }}>
      <div style={{ fontFamily: F_ROTULO, fontWeight: 900, fontSize: 104, color: "#FFF", lineHeight: 1, ...contorno(14) }}>VA A LANZAR</div>
      <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 6 }}>
        <div style={{ fontFamily: F_ROTULO, fontWeight: 900, fontSize: 158, color: "#FF9A2A", lineHeight: 1, ...contorno(16), textShadow: "0 0 40px rgba(255,120,30,0.8)" }}>FUEGO</div>
        <Llama tam={120} />
      </div>
    </Centro>
  );
};

const Opcion: React.FC<{ fr: number; m: Marcas }> = ({ fr, m }) => {
  let i = -1;
  m.aparece.forEach((a, k) => {
    if (fr >= a - 2) i = k;
  });
  if (i < 0 || fr >= m.grid) return null;
  const a = m.aparece[i];
  const p = rebote(fr, a - 2, 30, 11);
  const o = OPC[i];
  return (
    <Centro top={250} style={{ transform: `scale(${0.4 + 0.6 * p})`, opacity: Math.min(1, p * 1.5) }}>
      <Insignia n={o.n} tam={230} />
      <div style={{ marginTop: 18, fontFamily: F_ROTULO, fontWeight: 900, fontSize: 92, color: "#FFF", textTransform: "uppercase", textAlign: "center", lineHeight: 1, ...contorno(13) }}>{o.txt}</div>
    </Centro>
  );
};

const Cuadricula: React.FC<{ fr: number; m: Marcas }> = ({ fr, m }) => {
  if (fr < m.grid || fr >= m.rev + 8) return null;
  const sube = suave(fr, m.cuenta - 6, m.cuenta + 10);
  const top = lerp(236, 236, sube);
  const fuera = interp(fr, [m.rev, m.rev + 8], [1, 0]);
  return (
    <div style={{ position: "absolute", left: 40, top, width: 880, display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)", gap: 16, opacity: fuera }}>
      {OPC.map((o, k) => {
        const p = rebote(fr, m.grid + k * 3, 30, 12);
        return (
          <div
            key={o.n}
            style={{
              height: 168,
              borderRadius: 26,
              background: "rgba(12,10,22,0.82)",
              border: "5px solid rgba(255,248,238,0.92)",
              display: "flex",
              alignItems: "center",
              gap: 14,
              padding: "0 14px",
              boxSizing: "border-box",
              transform: `scale(${0.5 + 0.5 * p})`,
              boxShadow: "0 12px 30px rgba(0,0,0,0.5)",
            }}
          >
            <Insignia n={o.n} tam={150} />
            <div style={{ fontFamily: F_ROTULO, fontWeight: 900, fontSize: 31, lineHeight: 1.04, color: "#FFF", textTransform: "uppercase", letterSpacing: -0.5 }}>{o.txt}</div>
          </div>
        );
      })}
    </div>
  );
};

const Cuenta: React.FC<{ fr: number; m: Marcas }> = ({ fr, m }) => {
  if (fr < m.cuenta || fr >= m.rev) return null;
  const d = fr - m.cuenta;
  const paso = (m.rev - m.cuenta) / 3;
  const k = Math.min(2, Math.floor(d / paso));
  const local = d - k * paso;
  const lat = 1 + 0.12 * Math.exp(-((local % 20) / 4));
  const entra = rebote(fr, m.cuenta + k * paso, 30, 10);
  return (
    <>
      <Centro top={624}>
        <div style={{ fontFamily: F_ROTULO, fontWeight: 900, fontSize: 46, color: "#FFF", ...contorno(8), display: "flex", alignItems: "center", gap: 12 }}>
          COMENTA TU NÚMERO
          <svg width={40} height={44} viewBox="0 0 40 44">
            <path d="M20,2 L20,30 M6,20 L20,40 L34,20" stroke="#000" strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M20,2 L20,30 M6,20 L20,40 L34,20" stroke={AMARILLO} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </Centro>
      <Centro top={1010}>
        <div style={{ fontFamily: F_ROTULO, fontWeight: 900, fontSize: 112, color: AMARILLO, lineHeight: 1, ...contorno(14) }}>¡ELIGE!</div>
        <div style={{ fontFamily: F_ROTULO, fontWeight: 900, fontSize: 330, color: "#FFF", lineHeight: 0.95, ...contorno(20), transform: `scale(${(0.6 + 0.4 * entra) * lat})`, textShadow: "0 0 60px rgba(255,90,30,0.7)" }}>{3 - k}</div>
      </Centro>
    </>
  );
};

const Veredicto: React.FC<{ fr: number; m: Marcas }> = ({ fr, m }) => {
  if (fr < m.rev || fr >= m.cta) return null;
  const k = m.ventanas.findIndex((w) => fr >= w.desde && fr < w.hasta);
  if (k < 0) return null;
  const w = m.ventanas[k];
  const o = OPC[w.n - 1];
  if (w.n === VALIDA) {
    const p = rebote(fr, m.cueValida, 30, 9);
    if (fr < m.cueValida) return null;
    return (
      <>
        <Centro top={560} style={{ transform: `scale(${0.3 + 0.7 * p})`, opacity: Math.min(1, p * 2) }}>
          <div style={{ fontFamily: F_ROTULO, fontWeight: 900, fontSize: 100, color: VERDE, lineHeight: 1, ...contorno(16), textShadow: "0 0 50px rgba(47,212,122,0.85)" }}>✓ SOBREVIVES</div>
        </Centro>
        <Centro top={740} style={{ opacity: interp(fr, [m.cueValida + 8, m.cueValida + 16], [0, 1]) }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, background: "rgba(12,10,22,0.82)", borderRadius: 24, padding: "14px 26px", border: `5px solid ${VERDE}` }}>
            <Insignia n={3} tam={120} color={VERDE} />
            <div style={{ fontFamily: F_ROTULO, fontWeight: 900, fontSize: 52, color: "#FFF", lineHeight: 1.05, maxWidth: 560 }}>{o.frase}</div>
          </div>
        </Centro>
      </>
    );
  }
  const p = rebote(fr, w.desde + 6, 30, 11);
  return (
    <Centro top={250} style={{ transform: `scale(${0.5 + 0.5 * p})`, opacity: Math.min(1, p * 1.6) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, background: "rgba(12,10,22,0.85)", borderRadius: 26, padding: "16px 24px", border: `5px solid ${ROJO}`, maxWidth: 860 }}>
        <Insignia n={o.n} tam={130} color="#4E4656" />
        <div style={{ fontFamily: F_ROTULO, fontWeight: 900, fontSize: 130, color: ROJO, lineHeight: 1, ...contorno(10) }}>✗</div>
        <div style={{ fontFamily: F_ROTULO, fontWeight: 900, fontSize: 50, color: "#FFF", lineHeight: 1.05, maxWidth: 470 }}>{o.frase}</div>
      </div>
    </Centro>
  );
};

const Destello: React.FC<{ fr: number; m: Marcas }> = ({ fr, m }) => {
  const o = interp(fr, [m.cueValida - 1, m.cueValida + 1, m.cueValida + 12], [0, 0.85, 0]);
  return o > 0 ? <AbsoluteFill style={{ background: "#FFFFFF", opacity: o }} /> : null;
};

const Llamada: React.FC<{ fr: number; m: Marcas }> = ({ fr, m }) => {
  if (fr < m.cta + 4) return null;
  const p1 = rebote(fr, m.cta + 4, 30, 11);
  const p2 = rebote(fr, m.cta + 16, 30, 11);
  const bote = Math.sin((fr - m.cta) / 5) * 16;
  return (
    <>
      <Centro top={500} style={{ transform: `scale(${0.4 + 0.6 * p1})`, opacity: Math.min(1, p1 * 2) }}>
        <div style={{ fontFamily: F_ROTULO, fontWeight: 900, fontSize: 116, color: "#FFF", lineHeight: 1.02, textAlign: "center", ...contorno(14) }}>
          ¿QUIERES
          <br />
          VER MÁS?
        </div>
      </Centro>
      <Centro top={790} style={{ transform: `scale(${0.4 + 0.6 * p2})`, opacity: Math.min(1, p2 * 2) }}>
        <div style={{ fontFamily: F_ROTULO, fontWeight: 900, fontSize: 84, color: AMARILLO, lineHeight: 1, ...contorno(12), background: "rgba(12,10,22,0.6)", padding: "10px 24px", borderRadius: 20 }}>VIDEO COMPLETO</div>
      </Centro>
      {/* flecha hacia abajo a la izquierda (donde YouTube muestra el video relacionado) */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, p2 * 2) }}>
        <g transform={`translate(${-bote * 0.7},${bote})`}>
          <path d="M430,960 Q360,1120 170,1250" stroke="#000" strokeWidth={34} fill="none" strokeLinecap="round" />
          <path d="M150,1150 L150,1270 L270,1280" stroke="#000" strokeWidth={34} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M430,960 Q360,1120 170,1250" stroke={AMARILLO} strokeWidth={20} fill="none" strokeLinecap="round" />
          <path d="M150,1150 L150,1270 L270,1280" stroke={AMARILLO} strokeWidth={20} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </svg>
    </>
  );
};

/* ─────────────────────────── subtítulos ─────────────────────────── */

const CLAVES = ["fuego", "cuatro", "segundos", "escondes", "camion", "contenedor", "puente", "inflamable", "horno", "calor", "alcanza", "tres", "ronda", "cinco", "engana", "atreves", "escucha"];
const esClave = (norm: string) => CLAVES.some((c) => norm.startsWith(c));

const Subtitulos: React.FC<{ fr: number; tm: TiempoS }> = ({ fr, tm }) => {
  const trozos = useMemo(() => {
    const out: { palabras: { texto: string; norm: string }[]; ini: number; fin: number }[] = [];
    for (const s of tm.segs) {
      let act: typeof s.palabras = [];
      const cerrar = () => {
        if (!act.length) return;
        out.push({ palabras: act, ini: act[0].f - 2, fin: act[act.length - 1].fin + 10 });
        act = [];
      };
      s.palabras.forEach((w, i) => {
        act.push(w);
        const resto = s.palabras.length - i - 1;
        if (/[.?!…,:;]$/.test(w.texto)) cerrar();
        else if ((act.length >= 3 && resto !== 1) || act.length >= 4) cerrar();
      });
      cerrar();
    }
    for (let i = 0; i < out.length - 1; i++) out[i].fin = Math.min(out[i].fin, out[i + 1].ini);
    return out;
  }, [tm]);
  const t = trozos.find((x) => fr >= x.ini && fr < x.fin);
  if (!t) return null;
  const p = rebote(fr, t.ini, 30, 14);
  return (
    <div style={{ position: "absolute", left: 30, width: 900, top: 1338, display: "flex", justifyContent: "center", transform: `scale(${0.85 + 0.15 * p})` }}>
      <div style={{ fontFamily: F_ROTULO, fontWeight: 900, fontSize: 68, lineHeight: 1.1, textAlign: "center", ...contorno(13) }}>
        {t.palabras.map((w, i) => (
          <span key={i} style={{ color: esClave(w.norm) ? AMARILLO : "#FFFFFF" }}>
            {(i ? " " : "") + w.texto.toUpperCase()}
          </span>
        ))}
      </div>
    </div>
  );
};

/* ─────────────────────────── composición ─────────────────────────── */

const Cuadro: React.FC<{ fr: number; m: Marcas; depurar?: Cam | null }> = ({ fr, m, depurar }) => {
  const p = plano(fr, m);
  const { e, tu, distorsion } = p;
  const c = depurar ?? p.c;
  return (
    <AbsoluteFill style={{ background: "#05060F" }}>
      <Escena e={e} cam={c} tu={tu} calorDistorsion={distorsion} />
    </AbsoluteFill>
  );
};

const Sfx: React.FC<{ src: string; en: number; vol?: number; dur?: number; velocidad?: number }> = ({ src, en, vol = 0.5, dur = 60, velocidad = 1 }) => {
  if (!(en >= 0) || !(dur >= 1)) return null;
  return (
    <Sequence from={Math.round(en)} durationInFrames={Math.round(dur)} layout="none">
      <Audio src={staticFile(src)} volume={vol} playbackRate={velocidad} />
    </Sequence>
  );
};

export const KaijuShort: React.FC<KaijuShortProps> = ({ manifiesto, pista, depurar }) => {
  const fr = useCurrentFrame();
  const tm = useMemo(() => calcularTiempoS(manifiesto), [manifiesto]);
  const m = useMemo(() => marcas(tm), [tm]);
  const conVoz = pista === "mezcla" || pista === "voz";
  const conMusica = pista === "mezcla" || pista === "musica";
  const conEfectos = pista === "mezcla" || pista === "efectos";
  const bucle = interp(fr, [m.total - 16, m.total - 2], [0, 1]);
  // música: ~12 dB bajo la voz, sube sin voz, SILENCIO en la cuenta; vuelve con el golpe
  const tramos = tm.segs.filter((s) => !s.cuenta).map((s) => [s.inicioF + s.vozF - 4, s.inicioF + s.vozF + s.vozDurF + 4]);
  const ganancia = (f: number) => {
    let g = 0.6;
    for (const [a, b] of tramos) if (f >= a - 8 && f <= b + 8) g = Math.min(g, lerp(0.6, 0.26, Math.min(interp(f, [a - 8, a], [0, 1]), interp(f, [b, b + 8], [1, 0]))));
    g *= interp(f, [m.cuenta - 6, m.cuenta, m.rev - 1, m.rev], [1, 0, 0, 1]);
    return g * interp(f, [m.total - 20, m.total], [1, 0.5]);
  };
  return (
    <PistaContext.Provider value={pista}>
      <AbsoluteFill style={{ background: "#05060F" }}>
        <Cuadro fr={fr} m={m} depurar={depurar} />
        {depurar ? null : bucle > 0 ? (
          <AbsoluteFill style={{ opacity: bucle }}>
            <Cuadro fr={0} m={m} />
            <Gancho fr={0} m={m} />
          </AbsoluteFill>
        ) : null}
        <Destello fr={fr} m={m} />
        <Gancho fr={fr} m={m} />
        <Opcion fr={fr} m={m} />
        <Cuadricula fr={fr} m={m} />
        <Cuenta fr={fr} m={m} />
        <Veredicto fr={fr} m={m} />
        <AbsoluteFill style={{ opacity: 1 - bucle }}>
          <Llamada fr={fr} m={m} />
          <Subtitulos fr={fr} tm={tm} />
        </AbsoluteFill>
        {/* ── audio ── */}
        {conVoz
          ? tm.segs
              .filter((s) => s.archivo)
              .map((s) => (
                <Sequence key={s.id} from={s.inicioF + s.vozF} durationInFrames={s.vozDurF + 2} layout="none">
                  <Audio src={staticFile(s.archivo!)} />
                </Sequence>
              ))
          : null}
        {conMusica ? <Audio src={staticFile("audio/kaiju/musica-short.mp3")} loop volume={(f) => ganancia(f)} /> : null}
        {conEfectos ? (
          <>
            <Efecto archivo="rugido" en={0} vol={0.75} dur={100} velocidad={0.82} />
            <Efecto archivo="zumbido" en={0} vol={0.42} dur={m.rev} />
            <Efecto archivo="noche" en={0} vol={0.18} dur={m.total} />
            {m.aparece.map((a) => (
              <Sfx key={a} src="audio/whoosh.mp3" en={a - 6} vol={0.35} dur={24} />
            ))}
            <Efecto archivo="alarma-coche" en={m.escucha} vol={0.34} dur={m.cuenta - m.escucha} />
            <Efecto archivo="carga" en={m.cuenta - 20} vol={0.45} dur={m.rev - m.cuenta + 20} />
            {[0, 1, 2].map((k) => (
              <Efecto key={k} archivo={k === 2 ? "tic-final" : "tic"} en={m.cuenta + (k * (m.rev - m.cuenta)) / 3} vol={0.5} dur={30} />
            ))}
            {Array.from({ length: Math.floor((m.rev - m.cuenta) / 22) }).map((_, k) => (
              <Efecto key={k} archivo="latido" en={m.cuenta + k * 22} vol={0.7 + k * 0.03} dur={26} />
            ))}
            <Efecto archivo="revela" en={m.rev} vol={0.5} />
            {m.ventanas.map((w, k) => {
              const clave = w.desde + m.L / w.v;
              return (
                <React.Fragment key={k}>
                  <Efecto archivo="alarma-coche" en={w.desde} vol={0.2} dur={clave - w.desde} />
                  <Efecto archivo="ola-calor" en={clave - 2} vol={0.8} />
                  {w.n !== VALIDA ? <Efecto archivo="marca-no" en={w.desde + 8} vol={0.32} dur={30} /> : null}
                </React.Fragment>
              );
            })}
            <Efecto archivo="explosion" en={m.ventanas[0].desde + (m.L + 8) / m.ventanas[0].v} vol={0.8} />
            <Efecto archivo="vapor" en={m.ventanas[1].desde + (m.L + 12) / m.ventanas[1].v} vol={0.4} />
            <Efecto archivo="fuego" en={m.ventanas[2].desde + (m.L + 8) / m.ventanas[2].v} vol={0.5} />
            <Efecto archivo="golpe-short" en={m.cueValida - 1} vol={0.75} dur={70} />
            <Efecto archivo="acierto" en={m.cueValida} vol={0.5} />
            <Efecto archivo="alivio" en={m.cueValida + 30} vol={0.35} />
            <Efecto archivo="fuego" en={m.cta} vol={0.3} dur={m.total - m.cta} />
            <Efecto archivo="titulo" en={m.cta + 4} vol={0.45} />
            <Efecto archivo="zumbido" en={m.total - 18} vol={0.35} dur={18} />
          </>
        ) : null}
      </AbsoluteFill>
    </PistaContext.Provider>
  );
};

