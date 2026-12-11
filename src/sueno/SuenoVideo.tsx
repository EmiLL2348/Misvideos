/**
 * ¿Qué pasaría si dejaras de dormir? — 1920×1080 · 30 fps · ≈ 3:30 (para niños de 6 a 12 años).
 * Capas: escenas (con fundido entre decorados) · HUD (reloj, Cerebrito con batería, quizzes) ·
 * voz · música por nivel de cansancio (calla en las cuentas) · efectos · subtítulos.
 */
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, CalculateMetadataFunction, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Manifiesto, leerManifiesto } from "../comun/timeline";
import { Pista, PistaContext } from "../kaiju/Hud";
import { interp, prog } from "../kaiju/estilo";
import { Grafica, Noche, Poderes } from "./Escenas1";
import { Cocina, Escuela, Recreo } from "./Escenas2";
import { Amanecer, Raro, Record } from "./Escenas3";
import { Quiz, Reloj, RotuloSeccion, Subtitulos, VentanaCerebro } from "./Hud";
import { IconoQuiz } from "./Iconos";
import { TiempoZ, calcularTiempoZ, guionZ } from "./tiempo";

export type SuenoProps = { manifiesto: Manifiesto | null; subtitulos: boolean; pista: Pista };

export const metadatosSueno: CalculateMetadataFunction<SuenoProps> = async ({ props }) => {
  const manifiesto = await leerManifiesto(staticFile(`${guionZ.carpeta}/voz.json`));
  return { durationInFrames: calcularTiempoZ(manifiesto).totalF, props: { ...props, manifiesto } };
};

type Decorado = { id: string; desde: string; hasta: string; Comp: React.FC<{ t: TiempoZ }>; filtro?: string };
const DECORADOS: Decorado[] = [
  { id: "noche", desde: "g", hasta: "g", Comp: Noche },
  { id: "grafica", desde: "s1a", hasta: "s1b", Comp: Grafica },
  { id: "poderes", desde: "s2", hasta: "s2", Comp: Poderes },
  { id: "escuela", desde: "s3a", hasta: "s3a", Comp: Escuela, filtro: "saturate(0.92)" },
  { id: "recreo", desde: "q1", hasta: "q1r", Comp: Recreo, filtro: "saturate(0.86) brightness(0.97)" },
  { id: "cocina", desde: "s4a", hasta: "q2r", Comp: Cocina, filtro: "saturate(0.78) brightness(0.95)" },
  { id: "raro", desde: "s5", hasta: "s5", Comp: Raro },
  { id: "record", desde: "s6", hasta: "s6", Comp: Record },
  { id: "amanecer", desde: "s7a", hasta: "fin", Comp: Amanecer },
];

const FUNDE = 10;
const BAJO_VOZ = 0.25; // −12 dB bajo la voz
const SIN_VOZ = 0.5;

const Hud: React.FC<{ t: TiempoZ }> = ({ t }) => {
  const f = useCurrentFrame();
  const S = t.seg;
  const enQuiz = t.segs.some((s) => s.quiz && f >= s.inicioF - 8 && f < s.finF + 4);
  const quizFade = (() => {
    let v = 1;
    for (const q of [1, 2, 3]) {
      const a = S(`q${q}`).inicioF;
      const b = S(`q${q}r`).finF;
      v = Math.min(v, 1 - Math.min(interp(f, [a - 10, a], [0, 1]), interp(f, [b - 6, b + 6], [1, 0])));
    }
    return v;
  })();
  // reloj
  let reloj: { modo: "hora" | "horas"; valor: number; vis: number; alerta?: boolean } = { modo: "hora", valor: 0, vis: 0 };
  const g = S("g");
  if (f < g.finF) reloj = { modo: "hora", valor: interp(f, [g.inicioF, g.finF], [0, 0.12]), vis: Math.min(prog(f, 4, 12), 1 - prog(f, g.finF - 10, 10)) };
  const tramo = (a: string, b: string, h0: number, h1: number, alerta = false) => {
    const A = S(a);
    const B = S(b);
    if (f >= A.inicioF && f < B.finF) reloj = { modo: "horas", valor: interp(f, [A.inicioF + 12, A.inicioF + 60], [h0, h1]), vis: Math.min(prog(f, A.inicioF, 12), 1 - prog(f, B.finF - 10, 10)) * quizFade, alerta };
  };
  tramo("s3a", "q1r", 16, 24);
  tramo("s4a", "q2r", 24, 48);
  tramo("s5", "s5", 48, 72, true);
  // batería y Cerebrito
  let vent = { bat: 100, expr: "cansado" as "feliz" | "cansado" | "mareado" | "dormido", vis: 0, gira: 0 };
  const s3 = S("s3a");
  const s4 = S("s4a");
  const s5 = S("s5");
  const s7 = S("s7a");
  if (f >= s3.inicioF && f < S("q2r").finF) {
    const b1 = interp(f, [t.cue("s3a", "Veinticuatro"), t.cue("s3a", "Veinticuatro") + 50], [100, 60]);
    const b2 = interp(f, [t.cue("s4a", "batería"), t.cue("s4a", "batería") + 40], [60, 30]);
    vent = { bat: f < s4.inicioF ? b1 : b2, expr: "cansado", vis: Math.min(prog(f, s3.inicioF + 8, 12), quizFade), gira: 0 };
  }
  if (f >= s5.inicioF && f < s5.finF) {
    const cC = t.cue("s5", "Cerebrito");
    vent = { bat: interp(f, [t.cue("s5", "batería"), t.cue("s5", "batería") + 30], [30, 10]), expr: "mareado", vis: Math.min(prog(f, s5.inicioF, 12), 1 - prog(f, s5.finF - 10, 10)), gira: f > cC ? Math.sin((f - cC) / 5) * 25 : 0 };
  }
  if (f >= s7.inicioF && f < S("s7b").finF) {
    const cR = t.cue("s7a", "recarga");
    const cCien = t.cue("s7a", "cien");
    vent = { bat: interp(f, [cR - 6, cCien + 20], [10, 100]), expr: "dormido", vis: Math.min(prog(f, t.cue("s7a", "batería") - 10, 12), 1 - prog(f, S("s7b").finF - 10, 10)), gira: 0 };
  }
  return (
    <>
      <Reloj modo={reloj.modo} valor={reloj.valor} visible={reloj.vis} alerta={reloj.alerta} />
      <VentanaCerebro bateria={vent.bat} expr={vent.expr} visible={vent.vis} gira={vent.gira} />
      {!enQuiz ? (
        <>
          <RotuloSeccion texto="¿CUÁNTO TIENES QUE DORMIR?" sub="PARTE 1" desde={S("s1a").inicioF + 4} hasta={S("s1a").finF - 4} />
          <RotuloSeccion texto="SUPERPODERES DEL SUEÑO" sub="PARTE 2" desde={S("s2").inicioF + 4} hasta={t.cue("s2", "Uno") - 4} color="#B46CFF" />
          <RotuloSeccion texto="24 HORAS SIN DORMIR" sub="DÍA 1" desde={s3.inicioF + 6} hasta={s3.inicioF + 110} />
          <RotuloSeccion texto="48 HORAS SIN DORMIR" sub="DÍA 2" desde={s4.inicioF + 6} hasta={s4.inicioF + 100} color="#FF9F43" />
          <RotuloSeccion texto="72 HORAS SIN DORMIR" sub="DÍA 3" desde={s5.inicioF + 6} hasta={s5.inicioF + 90} color="#FF6B6B" />
          <RotuloSeccion texto="¡A DORMIR!" sub="LA SOLUCIÓN" desde={s7.inicioF + 6} hasta={s7.inicioF + 80} color="#2FD47A" />
        </>
      ) : null}
      <Quiz t={t} q="q1" c="c1" r="q1r" pregunta="En el recreo, ¿qué le pasa a Leo?" opciones={["Corre más rápido", "Se tropieza más", "Se vuelve invisible"]} correcta={1} iconos={[<IconoQuiz key="a" n="correr" />, <IconoQuiz key="b" n="tropezar" />, <IconoQuiz key="c" n="invisible" />]} />
      <Quiz t={t} q="q2" c="c2" r="q2r" pregunta="¿Qué es un microsueño?" opciones={["Un sueño chiquito de hormigas", "El cerebro se apaga unos segundos", "Una piyama miniatura"]} correcta={1} iconos={[<IconoQuiz key="a" n="hormiga" />, <IconoQuiz key="b" n="foco" />, <IconoQuiz key="c" n="piyama" />]} />
      <Quiz t={t} q="q3" c="c3" r="q3r" pregunta="¿Cuántas horas necesita dormir un niño de tu edad?" opciones={["4 horas", "6 horas", "De 9 a 12 horas"]} correcta={2} iconos={[<IconoQuiz key="a" n="h4" />, <IconoQuiz key="b" n="h6" />, <IconoQuiz key="c" n="h12" />]} />
    </>
  );
};

/** Microsueño: la pantalla se va a negro 0,5 s mientras Leo está de pie. */
const Microsueno: React.FC<{ t: TiempoZ }> = ({ t }) => {
  const f = useCurrentFrame();
  const a = t.cue("s4a", "apaga") + 10;
  if (f < a - 4 || f > a + 22) return null;
  const o = interp(f, [a - 4, a, a + 15, a + 22], [0, 1, 1, 0]);
  return <AbsoluteFill style={{ background: "#000", opacity: o, zIndex: 60 }} />;
};

export const SuenoVideo: React.FC<SuenoProps> = ({ manifiesto, subtitulos, pista }) => {
  const t = useMemo(() => calcularTiempoZ(manifiesto), [manifiesto]);
  const f = useCurrentFrame();
  const conVoz = pista === "mezcla" || pista === "voz";
  const conMusica = pista === "mezcla" || pista === "musica";
  const tramosVoz = t.segs.filter((s) => !s.cuenta).map((s) => [s.inicioF + s.vozF - 6, s.inicioF + s.vozF + s.vozDurF + 4]);
  const cuentas = t.segs.filter((s) => s.cuenta).map((s) => [s.inicioF, s.finF]);
  const ganancia = (fr: number) => {
    let g = SIN_VOZ;
    for (const [a, b] of tramosVoz) {
      if (fr >= a - 10 && fr <= b + 10) {
        const p = Math.min(interp(fr, [a - 10, a], [0, 1]), interp(fr, [b, b + 10], [1, 0]));
        g = Math.min(g, SIN_VOZ + (BAJO_VOZ - SIN_VOZ) * p);
      }
    }
    for (const [a, b] of cuentas) if (fr >= a - 6 && fr <= b + 2) g *= interp(fr, [a - 6, a, b, b + 2], [1, 0, 0, 1]);
    return g;
  };
  const musica = [
    { archivo: "musica-alegre", desde: t.seg("g").inicioF, hasta: t.seg("s2").finF },
    { archivo: "musica-cansada1", desde: t.seg("s3a").inicioF, hasta: t.seg("q1r").finF },
    { archivo: "musica-cansada2", desde: t.seg("s4a").inicioF, hasta: t.seg("q2r").finF },
    { archivo: "musica-rara", desde: t.seg("s5").inicioF, hasta: t.seg("s5").finF },
    { archivo: "musica-record", desde: t.seg("s6").inicioF, hasta: t.seg("s6").finF },
    { archivo: "musica-final", desde: t.seg("s7a").inicioF, hasta: t.totalF },
  ];
  return (
    <PistaContext.Provider value={pista}>
      <AbsoluteFill style={{ background: "#120C22" }}>
        {DECORADOS.map((d) => {
          const a = t.seg(d.desde).inicioF;
          const b = t.seg(d.hasta).finF;
          if (f < a - FUNDE || f >= b + FUNDE) return null;
          const o = Math.min(interp(f, [a - FUNDE, a + FUNDE], [0, 1]), d.id === "amanecer" ? 1 : interp(f, [b - FUNDE, b + FUNDE], [1, 0]));
          if (o <= 0) return null;
          return (
            <AbsoluteFill key={d.id} style={{ opacity: o, filter: d.filtro }}>
              <d.Comp t={t} />
            </AbsoluteFill>
          );
        })}
        <Hud t={t} />
        <Microsueno t={t} />
        {subtitulos ? <Subtitulos t={t} ocultar={(fr) => cuentas.some(([a, b]) => fr >= a && fr < b)} /> : null}
        {conVoz
          ? t.segs
              .filter((s) => s.archivo)
              .map((s) => (
                <Sequence key={s.id} from={s.inicioF + s.vozF} durationInFrames={s.vozDurF + 2} name={`voz ${s.id}`} layout="none">
                  <Audio src={staticFile(s.archivo!)} />
                </Sequence>
              ))
          : null}
        {conMusica
          ? musica.map((m, i) => {
              const dur = m.hasta - m.desde;
              const ultimo = i === musica.length - 1;
              return (
                <Sequence key={m.archivo} from={Math.max(0, m.desde - 8)} durationInFrames={dur + 20} name={`música ${m.archivo}`} layout="none">
                  <Audio
                    src={staticFile(`audio/sueno/${m.archivo}.mp3`)}
                    loop
                    volume={(fl) => {
                      const fr = fl + Math.max(0, m.desde - 8);
                      const fundido = Math.min(interp(fl, [0, 16], [0, 1]), interp(fl, [dur + 4, dur + 20], [1, 0]));
                      const fin = ultimo ? interp(fr, [t.totalF - 60, t.totalF], [1, 0]) : 1;
                      return fundido * fin * ganancia(fr);
                    }}
                  />
                </Sequence>
              );
            })
          : null}
      </AbsoluteFill>
    </PistaContext.Provider>
  );
};
