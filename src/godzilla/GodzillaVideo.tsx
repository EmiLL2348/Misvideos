/**
 * ¿Sobrevivirías a GODZILLA? Tienes 5 segundos para elegir
 * 1920×1080 · 30 fps · ≈ 3:30 (la duración exacta sale del audio de la voz).
 * Capas separadas: escenas (visual) · voz · música · efectos · subtítulos.
 */
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, CalculateMetadataFunction, Sequence, staticFile } from "remotion";
import { Subtitulos } from "../comun/Subtitulos";
import { Manifiesto, leerManifiesto } from "../comun/timeline";
import { Cierre } from "./Cierre";
import { C, F_TEXTO, interp } from "./estilo";
import { Pista, PistaContext } from "./Hud";
import { Ronda1 } from "./Ronda1";
import { Ronda2 } from "./Ronda2";
import { Ronda3 } from "./Ronda3";
import { Ronda4 } from "./Ronda4";
import { Ronda5 } from "./Ronda5";
import { TiempoContext, calcularTiempo, guion } from "./tiempo";

export type GodzillaProps = { manifiesto: Manifiesto | null; subtitulos: boolean; pista: Pista };

export const metadatosGodzilla: CalculateMetadataFunction<GodzillaProps> = async ({ props }) => {
  const manifiesto = await leerManifiesto(staticFile(`${guion.carpeta}/voz.json`));
  return { durationInFrames: calcularTiempo(manifiesto).totalF, props: { ...props, manifiesto } };
};

const RONDAS: Record<number, React.FC> = { 1: Ronda1, 2: Ronda2, 3: Ronda3, 4: Ronda4, 5: Ronda5, 6: Cierre };

/** Música: −15 dB bajo la voz (≈ 0,18), plena sin voz; contenida durante las cuentas. */
const BAJO_VOZ = 0.18;
const SIN_VOZ = 0.7;
const EN_CUENTA = 0.32;

export const GodzillaVideo: React.FC<GodzillaProps> = ({ manifiesto, subtitulos, pista }) => {
  const tiempo = useMemo(() => calcularTiempo(manifiesto), [manifiesto]);
  const { segs, totalF } = tiempo;
  const conVoz = pista === "mezcla" || pista === "voz";
  const conMusica = pista === "mezcla" || pista === "musica";

  const rondas = [1, 2, 3, 4, 5, 6].map((n) => {
    const s = segs.filter((x) => x.ronda === n);
    return { n, desde: s[0].inicioF, dur: s[s.length - 1].inicioF + s[s.length - 1].durF - s[0].inicioF };
  });
  const tramosVoz = segs.filter((s) => !s.cuenta).map((s) => [s.inicioF + s.vozF - 6, s.inicioF + s.vozF + s.vozDurF + 4]);
  const cuentas = segs.filter((s) => s.cuenta).map((s) => [s.inicioF, s.inicioF + s.durF]);
  const r2c = segs.find((s) => s.id === "r2c")!;
  const fin = segs.find((s) => s.id === "fin")!;

  const ganancia = (f: number) => {
    let g = SIN_VOZ;
    for (const [a, b] of tramosVoz) {
      if (f >= a - 10 && f <= b + 10) {
        const p = Math.min(interp(f, [a - 10, a], [0, 1]), interp(f, [b, b + 10], [1, 0]));
        g = Math.min(g, SIN_VOZ + (BAJO_VOZ - SIN_VOZ) * p);
      }
    }
    for (const [a, b] of cuentas) {
      if (f >= a - 8 && f <= b + 8) g = Math.min(g, interp(f, [a - 8, a, b, b + 8], [g, EN_CUENTA, EN_CUENTA, g]));
    }
    // silencio musical breve en el enlace de la ronda 2 (zumbido azul del exterior)
    const s0 = r2c.inicioF;
    g *= Math.min(interp(f, [s0 - 15, s0], [1, 0]), 1) + interp(f, [s0 + r2c.durF - 10, s0 + r2c.durF + 15], [0, 1]);
    return g;
  };

  return (
    <PistaContext.Provider value={pista}>
      <TiempoContext.Provider value={tiempo}>
        <AbsoluteFill style={{ background: C.tinta }}>
          {rondas.map((r) => {
            const Comp = RONDAS[r.n];
            return (
              <Sequence key={r.n} from={r.desde} durationInFrames={r.dur} name={r.n === 6 ? "Cierre" : `Ronda ${r.n}`}>
                <Comp />
              </Sequence>
            );
          })}
          {conVoz
            ? segs
                .filter((s) => s.archivo)
                .map((s) => (
                  <Sequence key={s.id} from={s.inicioF + s.vozF} durationInFrames={s.vozDurF + 2} name={`voz ${s.id}`} layout="none">
                    <Audio src={staticFile(s.archivo!)} />
                  </Sequence>
                ))
            : null}
          {conMusica ? (
            <>
              <Sequence from={0} durationInFrames={fin.inicioF + 10} name="música · tensión" layout="none">
                <Audio src={staticFile("audio/godzilla/tension.mp3")} loop volume={(f) => Math.min(interp(f, [0, 12], [0.3, 1]), interp(f, [fin.inicioF - 15, fin.inicioF + 10], [1, 0])) * ganancia(f)} />
              </Sequence>
              <Sequence from={fin.inicioF - 15} durationInFrames={totalF - fin.inicioF + 15} name="música · cierre" layout="none">
                <Audio src={staticFile("audio/godzilla/cierre.mp3")} volume={(fl) => {
                  const f = fl + fin.inicioF - 15;
                  return Math.min(interp(f, [fin.inicioF - 15, fin.inicioF + 10], [0, 1]), interp(f, [totalF - 20, totalF], [1, 0])) * ganancia(f) * 1.1;
                }} />
              </Sequence>
            </>
          ) : null}
          {subtitulos ? <Subtitulos tl={tiempo.tl} fuente={F_TEXTO} fondo="rgba(12,10,26,0.74)" color={C.blanco} tam={40} /> : null}
        </AbsoluteFill>
      </TiempoContext.Provider>
    </PistaContext.Provider>
  );
};
