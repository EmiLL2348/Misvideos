/**
 * ¿Sobrevivirías al KAIJU? (v2) — 1920×1080 · 30 fps · ≈ 4 min.
 * Capas separadas: escenas · voz · música (una pista por ronda, en silencio
 * durante cada cuenta) · efectos · subtítulos.
 */
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, CalculateMetadataFunction, Sequence, staticFile } from "remotion";
import { Subtitulos } from "../comun/Subtitulos";
import { Manifiesto, leerManifiesto } from "../comun/timeline";
import { Cierre } from "./Cierre";
import { Gancho0 } from "./Gancho0";
import { Pista, PistaContext } from "./Hud";
import { Ronda1 } from "./Ronda1";
import { Ronda2 } from "./Ronda2";
import { Ronda3 } from "./Ronda3";
import { Ronda4 } from "./Ronda4";
import { Ronda5 } from "./Ronda5";
import { F_TEXTO, UI, interp } from "./estilo";
import { TiempoContext, calcularTiempo, guion } from "./tiempo";

export type KaijuProps = { manifiesto: Manifiesto | null; subtitulos: boolean; pista: Pista };

export const metadatosKaiju: CalculateMetadataFunction<KaijuProps> = async ({ props }) => {
  const manifiesto = await leerManifiesto(staticFile(`${guion.carpeta}/voz.json`));
  return { durationInFrames: calcularTiempo(manifiesto).totalF, props: { ...props, manifiesto } };
};

const ESCENAS: Record<number, React.FC> = { 0: Gancho0, 1: Ronda1, 2: Ronda2, 3: Ronda3, 4: Ronda4, 5: Ronda5, 6: Cierre };

/**
 * Mezcla: la voz va a −16 LUFS; la música (−16 LUFS en su archivo) queda a
 * −12 dB bajo la voz (×0,25), sube sin voz y se CALLA en cada cuenta (solo tic-tac).
 */
const BAJO_VOZ = 0.25;
const SIN_VOZ = 0.55;

export const KaijuVideo: React.FC<KaijuProps> = ({ manifiesto, subtitulos, pista }) => {
  const tiempo = useMemo(() => calcularTiempo(manifiesto), [manifiesto]);
  const { segs, totalF } = tiempo;
  const conVoz = pista === "mezcla" || pista === "voz";
  const conMusica = pista === "mezcla" || pista === "musica";
  const bloques = [0, 1, 2, 3, 4, 5, 6].map((n) => {
    const s = segs.filter((x) => x.ronda === n);
    return { n, desde: s[0].inicioF, dur: s[s.length - 1].inicioF + s[s.length - 1].durF - s[0].inicioF };
  });
  const tramosVoz = segs.filter((s) => !s.cuenta).map((s) => [s.inicioF + s.vozF - 6, s.inicioF + s.vozF + s.vozDurF + 4]);
  const cuentas = segs.filter((s) => s.cuenta).map((s) => [s.inicioF, s.inicioF + s.durF]);
  const ganancia = (f: number) => {
    let g = SIN_VOZ;
    for (const [a, b] of tramosVoz) {
      if (f >= a - 10 && f <= b + 10) {
        const p = Math.min(interp(f, [a - 10, a], [0, 1]), interp(f, [b, b + 10], [1, 0]));
        g = Math.min(g, SIN_VOZ + (BAJO_VOZ - SIN_VOZ) * p);
      }
    }
    // silencio TOTAL de la música durante la cuenta (vuelve con el golpe de la revelación)
    for (const [a, b] of cuentas) if (f >= a - 6 && f <= b + 2) g *= interp(f, [a - 6, a, b, b + 2], [1, 0, 0, 1]);
    return g;
  };
  // pista musical por bloque: intensidad creciente
  const musica = bloques.map((b) => ({ ...b, archivo: b.n === 0 ? "musica-gancho" : b.n === 6 ? "musica-cierre" : `musica-r${b.n}` }));

  return (
    <PistaContext.Provider value={pista}>
      <TiempoContext.Provider value={tiempo}>
        <AbsoluteFill style={{ background: UI.tinta }}>
          {bloques.map((b) => {
            const Comp = ESCENAS[b.n];
            return (
              <Sequence key={b.n} from={b.desde} durationInFrames={b.dur} name={b.n === 0 ? "Gancho" : b.n === 6 ? "Cierre" : `Ronda ${b.n}`}>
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
          {conMusica
            ? musica.map((m) => (
                <Sequence key={m.n} from={m.desde} durationInFrames={m.dur + 12} name={`música ${m.archivo}`} layout="none">
                  <Audio
                    src={staticFile(`audio/kaiju/${m.archivo}.mp3`)}
                    loop={m.n !== 6}
                    volume={(fl) => {
                      const f = fl + m.desde;
                      const fundido = Math.min(interp(fl, [0, 8], [0, 1]), interp(fl, [m.dur - 4, m.dur + 12], [1, 0]));
                      const fin = m.n === 6 ? interp(f, [totalF - 40, totalF], [1, 0]) : 1;
                      return fundido * fin * ganancia(f);
                    }}
                  />
                </Sequence>
              ))
            : null}
          {subtitulos ? <Subtitulos tl={tiempo.tl} fuente={F_TEXTO} fondo="rgba(10,8,18,0.74)" color={UI.blanco} tam={40} /> : null}
        </AbsoluteFill>
      </TiempoContext.Provider>
    </PistaContext.Provider>
  );
};
