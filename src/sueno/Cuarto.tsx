/**
 * Recámara de Leo (vista frontal, 1920×1080) y Leo acostado en la cama.
 * `luz`: "noche" (lámpara cálida), "raro" (fría y morada), "amanecer" (cálida y brillante).
 */
import React from "react";
import { azar } from "../kaiju/estilo";
import { CabezaLeo, Expr, LINEA, PIEL, PIYAMA, PIYAMA_OSC } from "./Personajes";

export type Luz = "noche" | "raro" | "amanecer";

const PALETA: Record<Luz, { pared: [string, string]; piso: string; pisoOsc: string; cielo: [string, string]; manta: string; mantaOsc: string }> = {
  noche: { pared: ["#5E4B86", "#7A5E8E"], piso: "#8A5A40", pisoOsc: "#6E4430", cielo: ["#141A44", "#2C3570"], manta: "#F2A33A", mantaOsc: "#D0822A" },
  raro: { pared: ["#2F3472", "#43357A"], piso: "#4C3E66", pisoOsc: "#3A2E52", cielo: ["#0A0E2E", "#1A1E50"], manta: "#7E8CD8", mantaOsc: "#5E6AB8" },
  amanecer: { pared: ["#F4C7A0", "#FBE0BE"], piso: "#B87A50", pisoOsc: "#9A6040", cielo: ["#FFB07A", "#FFE6A8"], manta: "#FFB347", mantaOsc: "#E5922A" },
};

/** Mezcla de luces entre "noche" y "amanecer" (0…1) para el cierre. */
const mix = (a: string, b: string, p: number) => {
  const h = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const x = h(a);
  const y = h(b);
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * p)).join(",")})`;
};

export const Cuarto: React.FC<{ f: number; luz: Luz; amanece?: number; lampara?: number; carita?: number; formas?: number; uid: string }> = ({ f, luz, amanece = 0, lampara = 1, carita = 0, formas = 0, uid }) => {
  const P = PALETA[luz];
  const Q = PALETA.amanecer;
  const am = luz === "noche" ? amanece : luz === "amanecer" ? 1 : 0;
  const pared0 = luz === "noche" ? mix(P.pared[0], Q.pared[0], am) : P.pared[0];
  const pared1 = luz === "noche" ? mix(P.pared[1], Q.pared[1], am) : P.pared[1];
  const piso = luz === "noche" ? mix(P.piso, Q.piso, am) : P.piso;
  const pisoOsc = luz === "noche" ? mix(P.pisoOsc, Q.pisoOsc, am) : P.pisoOsc;
  const cielo0 = luz === "noche" ? mix(P.cielo[0], Q.cielo[0], am) : P.cielo[0];
  const cielo1 = luz === "noche" ? mix(P.cielo[1], Q.cielo[1], am) : P.cielo[1];
  const r = azar(7);
  const estrellas = Array.from({ length: 22 }, () => [1300 + r() * 300, 190 + r() * 280, 1.5 + r() * 2.5, r() * 6]);
  const sol = am > 0.3;
  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-pared`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={pared0} />
          <stop offset="1" stopColor={pared1} />
        </linearGradient>
        <linearGradient id={`${uid}-cielo`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={cielo0} />
          <stop offset="1" stopColor={cielo1} />
        </linearGradient>
        <radialGradient id={`${uid}-lamp`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFD58A" stopOpacity={0.75} />
          <stop offset="0.5" stopColor="#FFB45A" stopOpacity={0.25} />
          <stop offset="1" stopColor="#FFB45A" stopOpacity={0} />
        </radialGradient>
        <clipPath id={`${uid}-vent`}>
          <rect x={1290} y={180} width={320} height={300} rx={10} />
        </clipPath>
      </defs>
      <rect width={1920} height={1080} fill={`url(#${uid}-pared)`} />
      {/* papel tapiz: puntitos y estrellitas (se mueven en "raro") */}
      {Array.from({ length: 48 }, (_, i) => {
        const cx = 60 + (i % 12) * 160 + (Math.floor(i / 12) % 2) * 80;
        const cy = 90 + Math.floor(i / 12) * 170;
        const w = formas;
        const dx = Math.sin(f / 14 + i) * 26 * w;
        const dy = Math.cos(f / 17 + i * 1.3) * 20 * w;
        const esc = 1 + w * 0.5 * Math.sin(f / 10 + i * 0.7);
        const col = luz === "raro" ? ["#7FE0FF", "#FF9EE0", "#FFE27A", "#9DFF9A"][i % 4] : "#FFFFFF";
        return i % 2 ? (
          <circle key={i} cx={cx + dx} cy={cy + dy} r={7 * esc} fill={col} opacity={luz === "raro" ? 0.35 + 0.35 * w : 0.1} />
        ) : (
          <path
            key={i}
            d="M 0 -12 L 3.5 -3.5 L 12 -3 L 5 3 L 7.5 12 L 0 7 L -7.5 12 L -5 3 L -12 -3 L -3.5 -3.5 Z"
            transform={`translate(${cx + dx} ${cy + dy}) rotate(${f * 3 * w + i * 20}) scale(${esc})`}
            fill={col}
            opacity={luz === "raro" ? 0.35 + 0.35 * w : 0.1}
          />
        );
      })}
      {/* zoclo y piso */}
      <rect x={0} y={810} width={1920} height={270} fill={piso} />
      {Array.from({ length: 9 }, (_, i) => (
        <line key={i} x1={0} y1={830 + i * 30} x2={1920} y2={830 + i * 30} stroke={pisoOsc} strokeWidth={3} opacity={0.5} />
      ))}
      <rect x={0} y={796} width={1920} height={18} fill={pisoOsc} />
      <ellipse cx={980} cy={960} rx={620} ry={70} fill={luz === "raro" ? "#6A5AA8" : "#E46A6A"} opacity={0.55} />
      <ellipse cx={980} cy={960} rx={540} ry={52} fill="none" stroke="#FFFFFF" strokeWidth={5} strokeDasharray="14 12" opacity={0.35} />
      {/* ventana */}
      <rect x={1278} y={168} width={344} height={324} rx={14} fill="#F6EEE4" stroke={LINEA} strokeWidth={4} />
      <rect x={1290} y={180} width={320} height={300} rx={10} fill={`url(#${uid}-cielo)`} />
      <g clipPath={`url(#${uid}-vent)`}>
        {estrellas.map(([x, y, rr, ph], i) => (
          <circle key={i} cx={x} cy={y} r={rr} fill="#FFFFFF" opacity={(1 - am) * (0.5 + 0.5 * Math.sin(f / 9 + ph))} />
        ))}
        {/* luna creciente limpia */}
        <g opacity={1 - am}>
          <circle cx={1530} cy={250} r={38} fill="#FFF3C4" />
          <circle cx={1548} cy={238} r={34} fill={cielo0} />
        </g>
        {sol ? <circle cx={1450} cy={470 - am * 120} r={60} fill="#FFE07A" opacity={Math.min(1, (am - 0.3) * 2)} /> : null}
        <path d="M 1290 430 Q 1360 400 1430 425 Q 1500 395 1610 420 L 1610 480 L 1290 480 Z" fill={luz === "amanecer" || am > 0.5 ? "#C98A7A" : "#22285A"} opacity={0.9} />
      </g>
      <line x1={1450} y1={180} x2={1450} y2={480} stroke="#F6EEE4" strokeWidth={10} />
      <line x1={1290} y1={330} x2={1610} y2={330} stroke="#F6EEE4" strokeWidth={10} />
      {/* cortinas */}
      <path d={`M 1250 150 L 1330 150 Q ${1316 + Math.sin(f / 30) * 4} 330 1300 520 L 1236 520 Q 1250 330 1250 150 Z`} fill="#E8667A" stroke={LINEA} strokeWidth={3.5} />
      <path d={`M 1650 150 L 1570 150 Q ${1584 + Math.sin(f / 30 + 1) * 4} 330 1600 520 L 1664 520 Q 1650 330 1650 150 Z`} fill="#E8667A" stroke={LINEA} strokeWidth={3.5} />
      <rect x={1226} y={140} width={448} height={16} rx={8} fill="#8A5A40" />
      {/* póster de planetas */}
      <g transform="translate(250 150)">
        <rect width={270} height={340} rx={10} fill="#1E2456" stroke="#F6EEE4" strokeWidth={10} />
        <circle cx={150} cy={140} r={58} fill="#F2A94A" />
        <ellipse cx={150} cy={140} rx={104} ry={20} fill="none" stroke="#FFE0A0" strokeWidth={8} transform="rotate(-18 150 140)" />
        <circle cx={70} cy={260} r={26} fill="#5FB4FF" />
        <circle cx={210} cy={270} r={16} fill="#FF7A6A" />
        <circle cx={60} cy={60} r={12} fill="#B8F07A" />
        {[0, 1, 2, 3, 4].map((k) => (
          <circle key={k} cx={30 + k * 52} cy={315} r={2.5} fill="#FFFFFF" />
        ))}
      </g>
      {/* repisa con libros y juguetes */}
      <rect x={600} y={360} width={360} height={18} rx={4} fill="#8A5A40" stroke={LINEA} strokeWidth={3} />
      {[
        ["#E85D75", 40, 96],
        ["#4FA3FF", 32, 110],
        ["#FFC83D", 36, 88],
        ["#6BD47A", 28, 104],
      ].map(([c, w, h], i) => (
        <rect key={i} x={620 + i * 44} y={360 - (h as number)} width={w as number} height={h as number} rx={4} fill={c as string} stroke={LINEA} strokeWidth={3} />
      ))}
      {/* cohete de juguete */}
      <g transform="translate(850 360)">
        <path d="M 0 0 L 0 -70 Q 20 -110 40 -70 L 40 0 Z" fill="#F6EEE4" stroke={LINEA} strokeWidth={3.5} />
        <circle cx={20} cy={-52} r={9} fill="#5FB4FF" stroke={LINEA} strokeWidth={3} />
        <path d="M 0 -20 L -16 0 L 0 0 Z M 40 -20 L 56 0 L 40 0 Z" fill="#E85D75" stroke={LINEA} strokeWidth={3} />
      </g>
      {/* osito en el piso */}
      <g transform="translate(1720 880)">
        <ellipse cx={0} cy={18} rx={56} ry={10} fill="rgba(20,10,30,0.25)" />
        <ellipse cx={0} cy={-20} rx={44} ry={40} fill="#B07A4E" stroke={LINEA} strokeWidth={3.5} />
        <circle cx={0} cy={-80} r={34} fill="#B07A4E" stroke={LINEA} strokeWidth={3.5} />
        <circle cx={-26} cy={-108} r={12} fill="#B07A4E" stroke={LINEA} strokeWidth={3.5} />
        <circle cx={26} cy={-108} r={12} fill="#B07A4E" stroke={LINEA} strokeWidth={3.5} />
        <ellipse cx={0} cy={-70} rx={14} ry={10} fill="#E8C8A0" />
        <circle cx={-12} cy={-86} r={4} fill={LINEA} />
        <circle cx={12} cy={-86} r={4} fill={LINEA} />
      </g>
      {/* buró y lámpara */}
      <g transform="translate(300 640)">
        <rect x={0} y={0} width={210} height={170} rx={8} fill="#C9895A" stroke={LINEA} strokeWidth={4} />
        <rect x={16} y={20} width={178} height={60} rx={6} fill="#B87A4E" stroke={LINEA} strokeWidth={3} />
        <circle cx={105} cy={50} r={7} fill="#F6EEE4" stroke={LINEA} strokeWidth={2} />
        <rect x={86} y={-110} width={38} height={110} fill="#5B4A7A" stroke={LINEA} strokeWidth={3.5} />
        <ellipse cx={105} cy={-2} rx={50} ry={10} fill="#5B4A7A" stroke={LINEA} strokeWidth={3.5} />
        <path d="M 30 -110 L 60 -200 L 150 -200 L 180 -110 Z" fill={lampara > 0.5 ? "#FFE3A0" : "#D8C8A8"} stroke={LINEA} strokeWidth={4} strokeLinejoin="round" />
        {carita > 0.01 ? (
          <g opacity={carita} transform={`translate(105 -150) scale(${0.6 + 0.4 * carita})`}>
            <ellipse cx={-22} cy={-8} rx={9} ry={12 * (Math.floor(f / 50) % 3 === 0 && f % 50 < 4 ? 0.2 : 1)} fill={LINEA} />
            <ellipse cx={22} cy={-8} rx={9} ry={12} fill={LINEA} />
            <circle cx={-19} cy={-12} r={3} fill="#FFFFFF" />
            <circle cx={25} cy={-12} r={3} fill="#FFFFFF" />
            <path d="M -26 14 Q 0 40 26 14" stroke={LINEA} strokeWidth={6} fill="none" strokeLinecap="round" />
            <ellipse cx={-40} cy={10} rx={9} ry={6} fill="#FF8A9A" opacity={0.7} />
            <ellipse cx={40} cy={10} rx={9} ry={6} fill="#FF8A9A" opacity={0.7} />
          </g>
        ) : null}
      </g>
      {lampara > 0.01 ? <ellipse cx={405} cy={500} rx={420} ry={360} fill={`url(#${uid}-lamp)`} opacity={lampara * (1 - am * 0.8)} style={{ mixBlendMode: "screen" }} /> : null}
    </g>
  );
};

/** Cama vista de frente-lado con Leo acostado; cabeza sobre la almohada. */
export const CamaConLeo: React.FC<{
  f: number;
  luz: Luz;
  expr?: Expr;
  parpado?: number;
  ojeras?: number;
  mira?: [number, number];
  sentado?: number; // 0 acostado … 1 sentado
  respira?: number;
  uid: string;
}> = ({ f, luz, expr = "feliz", parpado = 0, ojeras = 0, mira = [0, 0], sentado = 0, respira = 1, uid }) => {
  const P = PALETA[luz];
  const resp = Math.sin(f / (expr === "dormido" ? 26 : 18)) * 4 * respira;
  const s = sentado;
  const cabX = 790 + s * 30;
  const cabY = 642 - s * 120 + resp * 0.3;
  return (
    <g>
      {/* sombra de contacto */}
      <ellipse cx={1010} cy={892} rx={440} ry={26} fill="rgba(20,10,30,0.3)" />
      {/* cabecera */}
      <rect x={600} y={480} width={60} height={410} rx={20} fill="#8A5A40" stroke={LINEA} strokeWidth={4} />
      <rect x={612} y={470} width={36} height={20} rx={10} fill="#A8714E" stroke={LINEA} strokeWidth={3} />
      {/* piecera */}
      <rect x={1380} y={620} width={50} height={270} rx={18} fill="#8A5A40" stroke={LINEA} strokeWidth={4} />
      {/* base y colchón */}
      <rect x={640} y={780} width={760} height={84} rx={14} fill="#A8714E" stroke={LINEA} strokeWidth={4} />
      <rect x={650} y={716} width={740} height={76} rx={24} fill="#F6EEE4" stroke={LINEA} strokeWidth={4} />
      {/* almohada */}
      <path d="M 660 690 Q 650 640 700 632 L 880 628 Q 930 636 920 690 Q 930 730 880 732 L 700 736 Q 652 734 660 690 Z" fill="#FFFFFF" stroke={LINEA} strokeWidth={4} />
      {/* cuerpo/brazos al sentarse */}
      {s > 0.05 ? (
        <g>
          <path d={`M ${cabX - 70} ${cabY + 210} Q ${cabX - 74} ${cabY + 100} ${cabX} ${cabY + 92} Q ${cabX + 74} ${cabY + 100} ${cabX + 70} ${cabY + 210} Z`} fill={PIYAMA} stroke={LINEA} strokeWidth={4} />
        </g>
      ) : null}
      {/* cabeza */}
      <g transform={`translate(${cabX} ${cabY}) rotate(${(1 - s) * -8}) scale(0.92)`}>
        <CabezaLeo f={f} expr={expr} parpado={parpado} ojeras={ojeras} mira={mira} uid={uid} />
      </g>
      {/* cobija con bulto del cuerpo */}
      <path
        d={`M 700 ${742 + s * 20} Q 760 ${716 - resp + s * 10} 860 ${714 - resp + s * 30} Q 1060 ${686 - resp} 1180 ${716} Q 1300 ${700} 1380 ${728} L 1392 860 Q 1020 880 676 860 Z`}
        fill={P.manta}
        stroke={LINEA}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <path d={`M 700 ${760 + s * 20} Q 900 ${740 - resp} 1100 ${730} Q 1250 ${728} 1380 ${746}`} stroke="#FFFFFF" strokeWidth={14} fill="none" opacity={0.45} />
      {[0, 1, 2, 3].map((k) => (
        <circle key={k} cx={900 + k * 120} cy={800 + (k % 2) * 20} r={14} fill={P.mantaOsc} />
      ))}
      {/* manos sobre la cobija */}
      <circle cx={860} cy={734 - resp + s * 20} r={17} fill={PIEL} stroke={LINEA} strokeWidth={3.5} />
      <circle cx={930} cy={728 - resp + s * 20} r={17} fill={PIEL} stroke={LINEA} strokeWidth={3.5} />
      <rect x={840} y={741 - resp + s * 20} width={110} height={12} rx={6} fill={PIYAMA_OSC} opacity={0.9} />
    </g>
  );
};
