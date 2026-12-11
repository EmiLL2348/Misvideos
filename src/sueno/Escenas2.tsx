/**
 * Sección 3 (24 h: escuela + quiz del recreo) y sección 4 (48 h: cocina + quiz del microsueño).
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { F_ROTULO, interp, prog, rebote, suave } from "../kaiju/estilo";
import { Lente } from "./Escenas1";
import { Globo, Sfx } from "./Hud";
import { Brazos, Cerebrito, Expr, Leo, LINEA } from "./Personajes";
import { TiempoZ } from "./tiempo";

/** Caída con gravedad desde `y0` hasta `suelo` empezando en `t0` (fotogramas); un rebote pequeño. */
export const caer = (f: number, t0: number, y0: number, suelo: number, g = 2.4) => {
  const t = f - t0;
  if (t <= 0) return { y: y0, golpe: -1 };
  const tc = Math.sqrt((2 * (suelo - y0)) / g);
  if (t < tc) return { y: y0 + 0.5 * g * t * t, golpe: -1 };
  const v = g * tc * 0.28;
  const tb = t - tc;
  const tr = (2 * v) / g;
  if (tb < tr) return { y: suelo - (v * tb - 0.5 * g * tb * tb), golpe: tc + t0 };
  return { y: suelo, golpe: tc + t0 };
};

const Nube: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="#FFFFFF">
    <ellipse cx={0} cy={0} rx={70} ry={34} />
    <ellipse cx={-50} cy={10} rx={44} ry={26} />
    <ellipse cx={54} cy={8} rx={50} ry={28} />
    <ellipse cx={10} cy={-24} rx={44} ry={30} />
  </g>
);

// ---------------------------------------------------------------- escuela
export const Escuela: React.FC<{ t: TiempoZ }> = ({ t }) => {
  const f = useCurrentFrame();
  const s = t.seg("s3a");
  const c = (p: string, n = 1) => t.cue("s3a", p, n);
  const cVein = c("Veinticuatro");
  const cOj = c("ojeras");
  const cBos = c("bosteza");
  const cGru = c("gruñón");
  const cAten = c("atención");
  const cLap = c("lápiz");
  const cMoc = c("mochila");
  const cDul = c("dulces");
  const z = interp(f, [s.inicioF, s.finF], [1.28, 1.36]);
  const ojeras = interp(f, [cVein, cOj + 10], [0.25, 0.8]);
  const bost = Math.max(0, Math.min(interp(f, [cBos - 2, cBos + 10], [0, 1]), interp(f, [cBos + 34, cBos + 46], [1, 0])));
  let expr: Expr = "cansado";
  let brazos: Brazos = "frente";
  let mira: [number, number] = [0, 0.2];
  if (bost > 0.05) {
    expr = "bostezo";
    brazos = "bostezo";
  } else if (f >= cGru && f < cAten - 4) expr = "gruñon";
  else if (f >= cAten - 4 && f < cLap - 2) {
    expr = "confundido";
    mira = [Math.sin(f / 9) * 0.8, -0.4];
    brazos = "rascar";
  } else if (f >= cLap - 2 && f < cMoc + 24) {
    expr = "sorpresa";
    mira = f < cMoc ? [0.9, 0.7] : [-0.9, 0.7];
  } else if (f >= cDul - 4) {
    expr = "aliviado";
    mira = [0.8, -0.7];
  }
  const parpado = expr === "cansado" ? 0.42 + 0.06 * Math.sin(f / 13) : expr === "gruñon" ? 0.3 : 0.15;
  const cabeza = expr === "cansado" ? Math.sin(f / 20) * 4 : 0;
  // lápiz: rueda hasta el borde y cae
  const rueda = suave(f, cLap, cLap + 8);
  const lapX = 1180 + rueda * 110;
  const lp = caer(f, cLap + 8, 818, 1032);
  const lapRot = rueda * 160 + (f > cLap + 8 ? Math.min(f - cLap - 8, 14) * 18 : 0);
  // mochila
  const mo = caer(f, cMoc, 872, 1040, 2.6);
  const aplasta = mo.golpe > 0 ? 1 - 0.14 * Math.max(0, 1 - (f - mo.golpe) / 6) : 1;
  // pizarrón confuso
  const lio = Math.max(0, Math.min(prog(f, cAten - 4, 10), 1 - prog(f, cLap + 6, 10)));
  const dulces = prog(f, cDul - 4, 12);
  const vapor = Math.max(0, Math.min(prog(f, cGru, 6), 1 - prog(f, cAten - 6, 6)));
  return (
    <AbsoluteFill>
      <Lente z={z} cx={960} cy={760}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <rect width={1920} height={1080} fill="#CFE3D2" />
          <rect y={0} width={1920} height={70} fill="#B9D4BE" />
          <rect y={960} width={1920} height={120} fill="#B9926A" />
          <rect y={950} width={1920} height={14} fill="#8E6A4A" />
          {/* ventana */}
          <rect x={1560} y={150} width={300} height={380} rx={10} fill="#F6EEE4" stroke={LINEA} strokeWidth={4} />
          <rect x={1574} y={164} width={272} height={352} fill="#BFE2F6" />
          <Nube x={1640 + ((f * 0.4) % 300)} y={260} s={0.6} />
          <line x1={1710} y1={164} x2={1710} y2={516} stroke="#F6EEE4" strokeWidth={10} />
          {/* pizarrón */}
          <rect x={440} y={110} width={1040} height={390} rx={14} fill="#8A5A40" stroke={LINEA} strokeWidth={4} />
          <rect x={462} y={130} width={996} height={350} rx={6} fill="#2F5D4A" />
          <g fontFamily={F_ROTULO} fontWeight={800} fill="#F4F4EC">
            {["2", "+", "3", "=", "?"].map((ch, i) => (
              <text
                key={i}
                x={560 + i * 90 + Math.sin(f / 5 + i) * 26 * lio}
                y={290 + Math.cos(f / 6 + i * 2) * 30 * lio}
                fontSize={96}
                transform={`rotate(${Math.sin(f / 7 + i) * 30 * lio} ${560 + i * 90} 270)`}
                opacity={0.92}
              >
                {ch}
              </text>
            ))}
            <text x={1040 + Math.sin(f / 8) * 20 * lio} y={250} fontSize={64} opacity={0.8} transform={`rotate(${lio * Math.sin(f / 9) * 40} 1120 230)`}>
              A B C
            </text>
          </g>
          <circle cx={1290} cy={400} r={36} fill="none" stroke="#F4F4EC" strokeWidth={6} opacity={0.7} />
          {Array.from({ length: 8 }, (_, i) => (
            <line key={i} x1={1290} y1={350} x2={1290} y2={334} stroke="#F4F4EC" strokeWidth={6} opacity={0.7} transform={`rotate(${i * 45} 1290 400)`} />
          ))}
          <rect x={480} y={476} width={160} height={14} rx={4} fill="#F4F4EC" opacity={0.85} />
          {/* respaldo de la silla */}
          <rect x={870} y={700} width={180} height={150} rx={18} fill="#E28A4A" stroke={LINEA} strokeWidth={4} />
          {/* Leo sentado (piernas ocultas por el pupitre) */}
          <Leo uid="esc" f={f} x={960} y={940} escala={1} expr={expr} brazos={brazos} ojeras={ojeras} parpado={parpado} mira={mira} cabeza={cabeza} bostezo={bost} sinPiernas sombra={false} />
          {/* vapor de enojo */}
          {vapor > 0
            ? [0, 1, 2].map((k) => {
                const p = ((f + k * 9) % 27) / 27;
                return <circle key={k} cx={900 + k * 60 + Math.sin(p * 6) * 8} cy={540 - p * 90} r={14 + p * 18} fill="#FFFFFF" opacity={vapor * (1 - p) * 0.8} />;
              })
            : null}
          {/* signos de interrogación */}
          {lio > 0
            ? [0, 1].map((k) => (
                <text key={k} x={1080 + k * 70} y={540 - k * 40 + Math.sin(f / 6 + k) * 10} fontFamily={F_ROTULO} fontWeight={900} fontSize={70} fill="#FF8A3D" stroke={LINEA} strokeWidth={5} paintOrder="stroke" opacity={lio}>
                  ?
                </text>
              ))
            : null}
          {/* pupitre */}
          <rect x={640} y={830} width={640} height={30} rx={8} fill="#E8B878" stroke={LINEA} strokeWidth={4} />
          <rect x={690} y={860} width={540} height={130} rx={6} fill="#C9935A" stroke={LINEA} strokeWidth={4} />
          <rect x={660} y={860} width={26} height={180} fill="#9A6A44" stroke={LINEA} strokeWidth={3} />
          <rect x={1234} y={860} width={26} height={180} fill="#9A6A44" stroke={LINEA} strokeWidth={3} />
          <ellipse cx={960} cy={1046} rx={360} ry={14} fill="rgba(20,10,30,0.25)" />
          {/* cuaderno */}
          <g transform="translate(900 822) rotate(-4)">
            <rect x={-80} y={-12} width={160} height={14} rx={3} fill="#FFFFFF" stroke={LINEA} strokeWidth={3} />
            <rect x={-80} y={-16} width={160} height={6} rx={3} fill="#4FA3FF" />
          </g>
          {/* lápiz */}
          <g transform={`translate(${lapX} ${lp.y}) rotate(${lapRot})`}>
            <rect x={-44} y={-6} width={78} height={12} rx={3} fill="#FFC83D" stroke={LINEA} strokeWidth={3} />
            <path d="M 34 -6 L 50 0 L 34 6 Z" fill="#F4C49E" stroke={LINEA} strokeWidth={3} />
            <rect x={-52} y={-6} width={10} height={12} rx={2} fill="#FF8A9A" stroke={LINEA} strokeWidth={3} />
          </g>
          {/* mochila (cuelga del pupitre y cae) */}
          <g transform={`translate(600 ${mo.y}) scale(${2 - aplasta} ${aplasta})`}>
            {f < cMoc ? <path d="M -14 -150 Q 0 -180 40 -170" stroke={LINEA} strokeWidth={6} fill="none" /> : null}
            <rect x={-60} y={-150} width={120} height={150} rx={30} fill="#E8505B" stroke={LINEA} strokeWidth={4} />
            <rect x={-42} y={-70} width={84} height={56} rx={14} fill="#C93A46" stroke={LINEA} strokeWidth={3.5} />
            <path d="M -30 -150 Q 0 -176 30 -150" stroke={LINEA} strokeWidth={8} fill="none" />
          </g>
          {mo.golpe > 0 && f - mo.golpe < 14 ? (
            <g opacity={1 - (f - mo.golpe) / 14}>
              {[-1, 1].map((k) => (
                <path key={k} d={`M ${600 + k * 70} 1030 l ${k * 30} -16 m ${-k * 10} 26 l ${k * 32} -4`} stroke={LINEA} strokeWidth={5} strokeLinecap="round" />
              ))}
            </g>
          ) : null}
          {/* nube de pensamiento con dulces */}
          {dulces > 0 ? (
            <g transform={`translate(1320 380) scale(${dulces})`}>
              <circle cx={-190} cy={170} r={14} fill="#FFFFFF" stroke={LINEA} strokeWidth={4} />
              <circle cx={-150} cy={130} r={22} fill="#FFFFFF" stroke={LINEA} strokeWidth={4} />
              <ellipse cx={20} cy={0} rx={200} ry={120} fill="#FFFFFF" stroke={LINEA} strokeWidth={5} />
              {/* paleta */}
              <g transform={`translate(-80 ${Math.sin(f / 7) * 8}) rotate(${Math.sin(f / 9) * 10})`}>
                <rect x={-4} y={10} width={8} height={70} fill="#F6EEE4" stroke={LINEA} strokeWidth={2.5} />
                <circle r={40} fill="#FF7AB8" stroke={LINEA} strokeWidth={4} />
                <path d="M 0 0 m -28 0 a 28 28 0 1 0 56 0 a 20 20 0 1 0 -40 0 a 12 12 0 1 0 24 0" stroke="#FFFFFF" strokeWidth={6} fill="none" />
              </g>
              {/* dona */}
              <g transform={`translate(40 ${Math.sin(f / 7 + 2) * 8})`}>
                <circle r={42} fill="#E8B878" stroke={LINEA} strokeWidth={4} />
                <circle r={36} fill="#FF9EC4" />
                <circle r={14} fill="#FFFFFF" stroke={LINEA} strokeWidth={4} />
                {[0, 1, 2, 3, 4, 5].map((k) => (
                  <rect key={k} x={-3} y={-30} width={6} height={12} rx={3} fill={["#4FA3FF", "#FFE27A", "#6BD47A"][k % 3]} transform={`rotate(${k * 60 + 20})`} />
                ))}
              </g>
              {/* caramelo */}
              <g transform={`translate(150 ${Math.sin(f / 7 + 4) * 8}) rotate(${Math.sin(f / 8) * 14})`}>
                <path d="M -50 -20 L -26 0 L -50 20 Z M 50 -20 L 26 0 L 50 20 Z" fill="#FFE27A" stroke={LINEA} strokeWidth={3.5} strokeLinejoin="round" />
                <ellipse rx={30} ry={22} fill="#FFE27A" stroke={LINEA} strokeWidth={4} />
                <path d="M -14 -16 L -4 16 M 6 -18 L 14 14" stroke="#FF8A3D" strokeWidth={5} />
              </g>
            </g>
          ) : null}
        </svg>
      </Lente>
      <Sfx a="bostezo" en={cBos - 2} vol={0.55} dur={60} />
      <Sfx a="grrr" en={cGru} vol={0.3} dur={30} />
      <Sfx a="confuso" en={cAten - 4} vol={0.35} dur={45} />
      <Sfx a="rodar" en={cLap} vol={0.3} dur={14} />
      <Sfx a="tic-lapiz" en={lp.golpe > 0 ? lp.golpe : cLap + 30} vol={0.5} dur={20} />
      <Sfx a="golpe" en={mo.golpe > 0 ? mo.golpe : cMoc + 12} vol={0.55} dur={30} />
      <Sfx a="brillo" en={cDul - 4} vol={0.3} dur={60} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- recreo (quiz 1)
export const Recreo: React.FC<{ t: TiempoZ }> = ({ t }) => {
  const f = useCurrentFrame();
  const q = t.seg("q1");
  const r = t.seg("q1r");
  const rv = r.inicioF;
  const camina0 = rv + 40;
  const tropieza = rv + 78;
  const x = interp(f, [camina0, tropieza], [560, 800]);
  const camina = f >= camina0 && f < tropieza;
  const caida = f >= tropieza ? Math.min(1, Math.pow((f - tropieza) / 13, 2)) : 0;
  const golpe = tropieza + 13;
  const reb = f > golpe ? Math.max(0, Math.sin(((f - golpe) / 8) * Math.PI)) * 6 * Math.max(0, 1 - (f - golpe) / 16) : 0;
  const inclina = caida * 84 - reb;
  const esc = 0.9;
  const enSuelo = f >= golpe;
  const headX = x + Math.sin((inclina * Math.PI) / 180) * 318 * esc;
  const headY = 930 - Math.cos((inclina * Math.PI) / 180) * 318 * esc;
  const expr: Expr = enSuelo ? "confundido" : f >= tropieza ? "sorpresa" : f % 150 > 120 ? "bostezo" : "cansado";
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <defs>
          <linearGradient id="rc-cielo" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#8CC4EC" />
            <stop offset="1" stopColor="#D6ECF6" />
          </linearGradient>
        </defs>
        <rect width={1920} height={1080} fill="url(#rc-cielo)" />
        <Nube x={300 + ((f * 0.5) % 1600)} y={160} />
        <Nube x={1300 - ((f * 0.3) % 1400)} y={250} s={0.7} />
        {/* escuela al fondo */}
        <rect x={1180} y={380} width={620} height={330} fill="#E8B878" stroke={LINEA} strokeWidth={4} />
        <path d="M 1150 390 L 1490 250 L 1830 390 Z" fill="#C9605A" stroke={LINEA} strokeWidth={4} strokeLinejoin="round" />
        {[0, 1, 2, 3].map((k) => (
          <rect key={k} x={1220 + k * 140} y={440} width={90} height={80} rx={6} fill="#BFE2F6" stroke={LINEA} strokeWidth={3} />
        ))}
        <rect x={1450} y={580} width={90} height={130} rx={6} fill="#8A5A40" stroke={LINEA} strokeWidth={3} />
        {/* pasto y cerca */}
        <rect y={700} width={1920} height={380} fill="#86C86E" />
        {Array.from({ length: 25 }, (_, k) => (
          <g key={k}>
            <rect x={k * 80} y={630} width={22} height={100} rx={6} fill="#F6EEE4" stroke={LINEA} strokeWidth={3} />
          </g>
        ))}
        <rect x={0} y={656} width={1920} height={14} fill="#F6EEE4" stroke={LINEA} strokeWidth={3} />
        <rect y={730} width={1920} height={350} fill="#86C86E" />
        <path d="M 0 900 Q 600 860 1100 900 T 1920 880 L 1920 1080 L 0 1080 Z" fill="#E2C89A" />
        {/* árbol */}
        <rect x={170} y={460} width={54} height={300} rx={14} fill="#8A5A40" stroke={LINEA} strokeWidth={4} />
        <circle cx={200} cy={420} r={130} fill="#5FAE5A" stroke={LINEA} strokeWidth={4} />
        <circle cx={120} cy={480} r={80} fill="#5FAE5A" stroke={LINEA} strokeWidth={4} />
        <circle cx={290} cy={470} r={86} fill="#5FAE5A" stroke={LINEA} strokeWidth={4} />
        {/* resbaladilla */}
        <g transform="translate(1420 760)">
          <rect x={0} y={-180} width={16} height={240} fill="#5FA3E8" stroke={LINEA} strokeWidth={3} />
          <rect x={70} y={-180} width={16} height={240} fill="#5FA3E8" stroke={LINEA} strokeWidth={3} />
          {[0, 1, 2, 3].map((k) => (
            <line key={k} x1={8} y1={-150 + k * 50} x2={78} y2={-150 + k * 50} stroke={LINEA} strokeWidth={5} />
          ))}
          <path d="M 80 -180 Q 200 -120 260 40 L 230 50 Q 170 -90 70 -150 Z" fill="#FFC83D" stroke={LINEA} strokeWidth={4} />
        </g>
        {/* piedrita con la que tropieza */}
        <ellipse cx={850} cy={926} rx={26} ry={13} fill="#9A8A7A" stroke={LINEA} strokeWidth={3.5} />
        <ellipse cx={845} cy={921} rx={12} ry={5} fill="#BCAE9E" />
        {enSuelo ? <ellipse cx={(x + headX) / 2 + 40} cy={934} rx={260} ry={16} fill="rgba(20,10,30,0.25)" /> : null}
        <Leo
          uid="rec"
          f={f}
          x={x}
          y={930}
          escala={esc}
          expr={expr}
          ojeras={0.8}
          parpado={expr === "cansado" ? 0.45 : 0}
          paso={camina ? (f - camina0) / 18 : null}
          inclina={inclina + (f < camina0 ? Math.sin(f / 18) * 2 : 0)}
          brazos={f >= tropieza ? "arriba" : expr === "bostezo" ? "bostezo" : "lado"}
          bostezo={expr === "bostezo" ? Math.sin(((f % 150) - 120) / 30 * Math.PI) : 0}
          sombra={!enSuelo}
        />
        {/* estrellitas del golpe */}
        {enSuelo
          ? [0, 1, 2].map((k) => {
              const a = (f - golpe) / 7 + (k * Math.PI * 2) / 3;
              return (
                <path
                  key={k}
                  d="M 0 -12 L 3.5 -3.5 L 12 -3 L 5 3 L 7.5 12 L 0 7 L -7.5 12 L -5 3 L -12 -3 L -3.5 -3.5 Z"
                  transform={`translate(${headX + Math.cos(a) * 90} ${headY - 70 + Math.sin(a) * 24}) scale(1.6)`}
                  fill="#FFE27A"
                  stroke={LINEA}
                  strokeWidth={2}
                />
              );
            })
          : null}
        {f >= golpe && f < golpe + 30 ? (
          <text x={headX + 40} y={headY - 140} fontFamily={F_ROTULO} fontWeight={900} fontSize={80} fill="#FF8A3D" stroke={LINEA} strokeWidth={7} paintOrder="stroke" transform={`rotate(-8 ${headX} ${headY - 140})`} opacity={1 - prog(f, golpe + 20, 10)}>
            ¡BOING!
          </text>
        ) : null}
      </svg>
      <Sfx a="bostezo" en={q.inicioF + 120} vol={0.3} dur={60} />
      <Sfx a="tropiezo" en={tropieza} vol={0.4} dur={20} />
      <Sfx a="boing" en={golpe} vol={0.55} dur={40} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- cocina
const Perro: React.FC<{ f: number; x: number; y: number; ladea: number; duda: number }> = ({ f, x, y, ladea, duda }) => {
  const cola = Math.sin(f / 3) * 20;
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={0} rx={90} ry={14} fill="rgba(20,10,30,0.25)" />
      <path d={`M 50 -40 Q 100 ${-70 + cola} 96 ${-110 + cola}`} stroke="#B07A4E" strokeWidth={16} fill="none" strokeLinecap="round" />
      <ellipse cx={10} cy={-70} rx={70} ry={66} fill="#C98C5A" stroke={LINEA} strokeWidth={4} />
      <ellipse cx={-30} cy={-14} rx={24} ry={14} fill="#C98C5A" stroke={LINEA} strokeWidth={4} />
      <ellipse cx={40} cy={-14} rx={24} ry={14} fill="#C98C5A" stroke={LINEA} strokeWidth={4} />
      <g transform={`translate(-10 -160) rotate(${ladea})`}>
        <ellipse cx={-56} cy={-4} rx={22} ry={44} fill="#8A5A3A" stroke={LINEA} strokeWidth={4} transform="rotate(16 -56 -4)" />
        <ellipse cx={56} cy={-4} rx={22} ry={44} fill="#8A5A3A" stroke={LINEA} strokeWidth={4} transform="rotate(-16 56 -4)" />
        <ellipse cx={0} cy={0} rx={60} ry={54} fill="#C98C5A" stroke={LINEA} strokeWidth={4} />
        <ellipse cx={0} cy={22} rx={30} ry={22} fill="#F2D2A8" />
        <ellipse cx={0} cy={10} rx={12} ry={9} fill={LINEA} />
        <circle cx={-22} cy={-12} r={9} fill={LINEA} />
        <circle cx={22} cy={-12} r={9} fill={LINEA} />
        <circle cx={-19} cy={-15} r={3} fill="#FFFFFF" />
        <circle cx={25} cy={-15} r={3} fill="#FFFFFF" />
        <path d="M -10 30 Q 0 38 10 30" stroke={LINEA} strokeWidth={4} fill="none" />
        <ellipse cx={4} cy={40} rx={8} ry={10} fill="#FF8A9A" stroke={LINEA} strokeWidth={2.5} />
      </g>
      {duda > 0 ? (
        <text x={50} y={-250} fontFamily={F_ROTULO} fontWeight={900} fontSize={80} fill="#4FA3FF" stroke={LINEA} strokeWidth={6} paintOrder="stroke" transform={`scale(${duda})`} style={{ transformOrigin: "50px -250px" }}>
          ?
        </text>
      ) : null}
    </g>
  );
};

const Gato: React.FC<{ f: number; x: number; y: number; ofendido: number }> = ({ f, x, y, ofendido }) => {
  const cola = Math.sin(f / 10) * 16;
  const parp = (f % 90) < 3 ? 0.15 : 1;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M 40 -20 Q 100 ${-30 + cola} 84 ${-100 + cola}`} stroke="#8A8A9A" strokeWidth={14} fill="none" strokeLinecap="round" />
      <ellipse cx={0} cy={-50} rx={52} ry={52} fill="#9A9AAA" stroke={LINEA} strokeWidth={4} />
      <g transform={`translate(0 -126)`}>
        <path d={`M -42 -20 L ${-40 - ofendido * 10} -68 L -12 -38 Z`} fill="#9A9AAA" stroke={LINEA} strokeWidth={4} strokeLinejoin="round" />
        <path d={`M 42 -20 L ${40 + ofendido * 10} -68 L 12 -38 Z`} fill="#9A9AAA" stroke={LINEA} strokeWidth={4} strokeLinejoin="round" />
        <ellipse cx={0} cy={0} rx={50} ry={44} fill="#9A9AAA" stroke={LINEA} strokeWidth={4} />
        <ellipse cx={-18} cy={-4} rx={9} ry={11 * parp * (1 - 0.6 * ofendido)} fill="#7AD94A" stroke={LINEA} strokeWidth={2.5} />
        <ellipse cx={18} cy={-4} rx={9} ry={11 * parp * (1 - 0.6 * ofendido)} fill="#7AD94A" stroke={LINEA} strokeWidth={2.5} />
        {ofendido > 0.3 ? <path d="M -30 -22 L -8 -14 M 30 -22 L 8 -14" stroke={LINEA} strokeWidth={5} strokeLinecap="round" /> : null}
        <path d="M -5 10 L 5 10 L 0 16 Z" fill="#FF8A9A" />
        <path d="M 0 16 Q -8 24 -14 20 M 0 16 Q 8 24 14 20" stroke={LINEA} strokeWidth={3} fill="none" />
        {[-1, 1].map((k) => (
          <path key={k} d={`M ${k * 18} 14 l ${k * 36} -6 M ${k * 18} 18 l ${k * 36} 6`} stroke={LINEA} strokeWidth={2} />
        ))}
      </g>
      {ofendido > 0.3 ? (
        <text x={40} y={-210} fontFamily={F_ROTULO} fontWeight={900} fontSize={56} fill="#E8505B" stroke={LINEA} strokeWidth={5} paintOrder="stroke" opacity={ofendido}>
          ¿¡…!?
        </text>
      ) : null}
    </g>
  );
};

export const Cocina: React.FC<{ t: TiempoZ }> = ({ t }) => {
  const f = useCurrentFrame();
  const s = t.seg("s4a");
  const c = (p: string, n = 1) => t.cue("s4a", p, n);
  const cApaga = c("apaga");
  const cAy = c("Ay");
  const cOlv = c("olvida");
  const cZap = c("zapato");
  const cRef = c("refri");
  const cPerro = c("perro");
  const cGato = c("gato");
  const q2r = t.seg("q2r");
  const rv = q2r.inicioF;
  // Leo: camina al refri con el zapato y luego vuelve hacia el perro
  const x = interp(f, [cZap - 18, cZap + 12, cPerro - 14, cPerro + 10], [960, 1160, 1160, 960]);
  const camina = (f >= cZap - 18 && f < cZap + 12) || (f >= cPerro - 14 && f < cPerro + 10);
  const dir: 1 | -1 = f >= cRef + 26 ? -1 : 1;
  const duerme = Math.min(suave(f, cApaga - 6, cApaga + 8), 1 - suave(f, cAy - 4, cAy + 2));
  const salto = f >= cAy - 2 && f < cAy + 12 ? -Math.sin(((f - cAy + 2) / 14) * Math.PI) * 34 : 0;
  // quiz: cabeceo de sueño
  const cabeceo = f >= t.seg("q2").inicioF ? Math.max(0, Math.sin(f / 22)) * 16 : 0;
  let expr: Expr = "cansado";
  if (f >= cAy - 2 && f < cOlv) expr = "sorpresa";
  else if (f >= cZap - 18 && f < cRef + 20) expr = "aliviado";
  else if (f >= cPerro - 6 && f < s.finF) expr = "feliz";
  const brazos: Brazos = f >= cZap - 20 && f < cRef ? "zapato" : f >= cPerro - 6 && f < cGato + 30 ? "señala" : "lado";
  const parpado = Math.max(duerme, expr === "cansado" ? 0.55 : 0.15, f >= t.seg("q2").inicioF ? 0.6 + 0.3 * Math.max(0, Math.sin(f / 22)) : 0);
  const puerta = Math.min(suave(f, cZap + 6, cZap + 18), 1 - suave(f, cRef + 18, cRef + 30));
  // zapato: en la mano → vuela al refri
  const zp = suave(f, cRef - 6, cRef + 10);
  const manoX = x + 104 * 0.95;
  const manoY = 1010 - 196 * 0.95;
  const zapX = f < cRef - 6 ? manoX : interp(zp, [0, 1], [manoX, 1500]);
  const zapY = f < cRef - 6 ? manoY : interp(zp, [0, 1], [manoY, 640]) - Math.sin(zp * Math.PI) * 80;
  const zapVis = f >= cZap - 20;
  // quiz 2: Cerebrito y el foco que se apaga
  const pc = prog(f, rv + 34, 14);
  const off = f >= rv + 56 && f < rv + 80;
  return (
    <AbsoluteFill>
      <Lente z={interp(f, [s.inicioF, s.finF], [1.1, 1.16])} cx={1000} cy={760}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <rect width={1920} height={1080} fill="#BFDCD8" />
          {Array.from({ length: 30 }, (_, k) => (
            <line key={`v${k}`} x1={k * 70} y1={0} x2={k * 70} y2={640} stroke="#A8CCC6" strokeWidth={3} />
          ))}
          {Array.from({ length: 10 }, (_, k) => (
            <line key={`h${k}`} x1={0} y1={k * 70} x2={1920} y2={k * 70} stroke="#A8CCC6" strokeWidth={3} />
          ))}
          {/* alacenas */}
          <rect x={40} y={60} width={720} height={170} rx={10} fill="#F2E2C8" stroke={LINEA} strokeWidth={4} />
          {[0, 1, 2].map((k) => (
            <g key={k}>
              <rect x={60 + k * 236} y={76} width={210} height={138} rx={8} fill="#F8ECD8" stroke={LINEA} strokeWidth={3} />
              <circle cx={250 + k * 236} cy={146} r={7} fill={LINEA} />
            </g>
          ))}
          {/* ventana */}
          <rect x={220} y={270} width={360} height={250} rx={10} fill="#F6EEE4" stroke={LINEA} strokeWidth={4} />
          <rect x={234} y={284} width={332} height={222} fill="#BFE2F6" />
          <Nube x={300 + ((f * 0.4) % 260)} y={360} s={0.5} />
          <line x1={400} y1={284} x2={400} y2={506} stroke="#F6EEE4" strokeWidth={9} />
          {/* barra */}
          <rect x={0} y={640} width={780} height={30} fill="#E8D2B0" stroke={LINEA} strokeWidth={4} />
          <rect x={20} y={670} width={740} height={330} fill="#F2E2C8" stroke={LINEA} strokeWidth={4} />
          {[0, 1].map((k) => (
            <g key={k}>
              <rect x={50 + k * 360} y={700} width={320} height={270} rx={8} fill="#F8ECD8" stroke={LINEA} strokeWidth={3} />
              <rect x={190 + k * 360} y={720} width={40} height={10} rx={5} fill={LINEA} />
            </g>
          ))}
          {/* piso */}
          <rect y={1000} width={1920} height={80} fill="#E8E0D0" />
          {Array.from({ length: 24 }, (_, k) => (
            <rect key={k} x={k * 80} y={1000 + (k % 2) * 40} width={80} height={40} fill="#C8BCA8" />
          ))}
          {/* refri */}
          <ellipse cx={1540} cy={1004} rx={190} ry={14} fill="rgba(20,10,30,0.25)" />
          <rect x={1380} y={250} width={320} height={750} rx={26} fill="#E8F0F4" stroke={LINEA} strokeWidth={5} />
          {/* interior visible al abrir */}
          <rect x={1396} y={266} width={288} height={718} rx={18} fill="#F8FCFF" opacity={puerta > 0.02 ? 1 : 0} />
          {puerta > 0.02 ? (
            <g>
              {[470, 640, 810].map((yy) => (
                <rect key={yy} x={1400} y={yy} width={280} height={10} fill="#BFD8E8" />
              ))}
              <rect x={1430} y={380} width={50} height={90} rx={6} fill="#FFFFFF" stroke={LINEA} strokeWidth={3} />
              <circle cx={1600} cy={440} r={26} fill="#E8505B" stroke={LINEA} strokeWidth={3} />
              <rect x={1430} y={730} width={110} height={80} rx={10} fill="#FFC83D" stroke={LINEA} strokeWidth={3} />
            </g>
          ) : null}
          {/* zapato dentro del refri (tras guardarlo) */}
          {zp >= 1 ? <Tenis x={1500} y={630} /> : null}
          {/* puerta (bisagra a la derecha) */}
          <g transform={`translate(1700 0) scale(${1 - 1.55 * puerta} 1) translate(-1700 0)`}>
            <rect x={1380} y={250} width={320} height={750} rx={26} fill={puerta > 0.65 ? "#D8E4EA" : "#E8F0F4"} stroke={LINEA} strokeWidth={5} />
            <line x1={1380} y1={520} x2={1700} y2={520} stroke={LINEA} strokeWidth={4} />
            <rect x={1410} y={330} width={16} height={130} rx={8} fill="#9AAAB4" stroke={LINEA} strokeWidth={3} />
            <rect x={1410} y={580} width={16} height={160} rx={8} fill="#9AAAB4" stroke={LINEA} strokeWidth={3} />
            {puerta < 0.4 ? (
              <g>
                <circle cx={1560} cy={360} r={18} fill="#FF8A3D" />
                <rect x={1600} y={380} width={60} height={44} rx={4} fill="#FFFFFF" stroke={LINEA} strokeWidth={2} transform="rotate(8 1630 402)" />
              </g>
            ) : null}
          </g>
          <Gato f={f} x={300} y={640} ofendido={prog(f, cGato, 10)} />
          <Perro f={f} x={620} y={1010} ladea={f >= cGato - 4 ? interp(f, [cGato - 4, cGato + 8], [0, -22]) : Math.sin(f / 30) * 4} duda={rebote(f, cGato, 30, 9)} />
          <Leo
            uid="coc"
            f={f}
            x={x}
            y={1010 + salto}
            escala={0.95}
            dir={dir}
            expr={expr}
            ojeras={0.95}
            parpado={parpado}
            cabeza={duerme * 24 + cabeceo}
            inclina={Math.sin(f / 24) * 2.5}
            paso={camina ? (f - cZap) / 18 : null}
            brazos={brazos}
            sombra
          />
          {zapVis && zp < 1 ? <Tenis x={zapX} y={zapY} /> : null}
          {/* zzz durante el microsueño */}
          {duerme > 0.5 ? (
            <text x={x + 60} y={560 - ((f - cApaga) % 20) * 2} fontFamily={F_ROTULO} fontWeight={900} fontSize={54} fill="#FFFFFF" stroke={LINEA} strokeWidth={5} paintOrder="stroke">
              z
            </text>
          ) : null}
          {/* quiz 2: Cerebrito con el foco */}
          {pc > 0 ? (
            <g opacity={pc}>
              <rect width={1920} height={1080} fill={off ? "rgba(8,6,20,0.86)" : "rgba(8,6,20,0.7)"} />
              <g transform={`translate(960 600)`}>
                <circle r={off ? 0 : 130} fill="#FFE27A" opacity={0.25} />
                <circle cx={0} cy={0} r={62} fill={off ? "#6A6A7A" : "#FFE27A"} stroke={LINEA} strokeWidth={5} />
                <rect x={-28} y={56} width={56} height={40} rx={6} fill="#9AA0AA" stroke={LINEA} strokeWidth={4} />
                {!off ? [0, 1, 2, 3, 4, 5, 6].map((k) => <line key={k} x1={0} y1={-86} x2={0} y2={-110} stroke="#FFE27A" strokeWidth={8} strokeLinecap="round" transform={`rotate(${-90 + k * 30})`} />) : null}
              </g>
              <Cerebrito uid="q2c" f={f} x={960} y={850} escala={0.92} expr={off ? "dormido" : f >= rv + 80 && f < rv + 110 ? "sorpresa" : "cansado"} brazos={off ? "lado" : "arriba"} />
              {off ? (
                <text x={1080} y={620} fontFamily={F_ROTULO} fontWeight={900} fontSize={60} fill="#FFFFFF" opacity={0.9}>
                  ¡clic!
                </text>
              ) : null}
            </g>
          ) : null}
        </svg>
      </Lente>
      {duerme > 0 && f < cAy ? null : null}
      <Globo x={x + 70} y={440} texto="¡Me dormí sin darme cuenta!" desde={cAy} hasta={cOlv + 4} />
      <Globo x={x - 30} y={440} texto="¡Ven aquí, Michi!" desde={cPerro + 6} hasta={s.finF - 6} cola="der" />
      <Sfx a="bostezo" en={s.inicioF + 30} vol={0.4} dur={60} />
      <Sfx a="apagon" en={cApaga + 8} vol={0.45} dur={30} />
      <Sfx a="sobresalto" en={cAy - 2} vol={0.45} dur={30} />
      <Sfx a="puerta" en={cZap + 6} vol={0.45} dur={30} />
      <Sfx a="puerta" en={cRef + 20} vol={0.4} dur={30} vel={1.2} />
      <Sfx a="guau" en={cGato + 2} vol={0.4} dur={30} />
      <Sfx a="clic" en={rv + 56} vol={0.5} dur={15} />
      <Sfx a="clic" en={rv + 80} vol={0.5} dur={15} />
    </AbsoluteFill>
  );
};

const Tenis: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M -50 10 L -46 -24 Q -20 -30 -6 -18 Q 20 -8 48 -2 Q 58 4 54 14 Z" fill="#4FA3FF" stroke={LINEA} strokeWidth={3.5} strokeLinejoin="round" />
    <rect x={-52} y={10} width={108} height={12} rx={6} fill="#FFFFFF" stroke={LINEA} strokeWidth={3} />
    <path d="M -30 -20 L -20 -8 M -18 -18 L -8 -6" stroke="#FFFFFF" strokeWidth={4} />
  </g>
);
