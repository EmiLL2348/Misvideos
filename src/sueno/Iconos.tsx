/** Iconos SVG de las opciones de los quizzes (sin emojis: se ven igual en cualquier máquina). */
import React from "react";
import { useCurrentFrame } from "remotion";
import { F_ROTULO } from "../kaiju/estilo";
import { LINEA } from "./Personajes";

export const IconoQuiz: React.FC<{ n: string }> = ({ n }) => {
  const f = useCurrentFrame();
  const w = Math.sin(f / 6);
  const caja = (hijos: React.ReactNode) => (
    <svg width={150} height={96} viewBox="-75 -48 150 96">
      {hijos}
    </svg>
  );
  switch (n) {
    case "correr":
      return caja(
        <g>
          {[0, 1, 2].map((k) => (
            <line key={k} x1={-70 + k * 6} y1={-20 + k * 18} x2={-30 + k * 6} y2={-20 + k * 18} stroke="#4FA3FF" strokeWidth={7} strokeLinecap="round" opacity={0.6} />
          ))}
          <circle cx={10} cy={-26} r={14} fill="#F4C49E" stroke={LINEA} strokeWidth={3} />
          <path d={`M 6 -12 L 0 14 M 0 14 L ${-16 + w * 8} 40 M 0 14 L ${22 - w * 8} 38 M 4 -4 L ${-18 - w * 6} 6 M 4 -4 L ${26 + w * 6} -10`} stroke={LINEA} strokeWidth={8} strokeLinecap="round" fill="none" />
        </g>
      );
    case "tropezar":
      return caja(
        <g transform={`rotate(${20 + w * 6})`}>
          <ellipse cx={-30} cy={34} rx={18} ry={8} fill="#9A8A7A" stroke={LINEA} strokeWidth={3} />
          <circle cx={24} cy={-20} r={14} fill="#F4C49E" stroke={LINEA} strokeWidth={3} />
          <path d="M 18 -6 L 0 16 M 0 16 L -26 28 M 0 16 L 14 40 M 10 4 L 40 8 M 10 4 L -10 -12" stroke={LINEA} strokeWidth={8} strokeLinecap="round" fill="none" />
          <text x={36} y={-30} fontFamily={F_ROTULO} fontWeight={900} fontSize={26} fill="#FF8A3D">!</text>
        </g>
      );
    case "invisible":
      return caja(
        <g opacity={0.45 + 0.35 * w}>
          <circle cx={0} cy={-24} r={16} fill="none" stroke="#B46CFF" strokeWidth={4} strokeDasharray="6 6" />
          <path d="M -24 40 L -24 4 Q 0 -10 24 4 L 24 40" fill="none" stroke="#B46CFF" strokeWidth={4} strokeDasharray="6 6" />
          {[0, 1, 2].map((k) => (
            <circle key={k} cx={-44 + k * 44} cy={-36 + ((f + k * 10) % 30)} r={4} fill="#B46CFF" />
          ))}
        </g>
      );
    case "hormiga":
      return caja(
        <g transform={`translate(${w * 6} 0)`}>
          <ellipse cx={-26} cy={10} rx={16} ry={12} fill="#5A3A2A" />
          <ellipse cx={0} cy={6} rx={12} ry={10} fill="#5A3A2A" />
          <circle cx={22} cy={0} r={12} fill="#5A3A2A" />
          <path d="M 26 -10 L 34 -30 M 18 -10 L 14 -30 M -26 20 L -34 36 M -10 16 L -6 36 M 2 14 L 12 34" stroke="#5A3A2A" strokeWidth={4} strokeLinecap="round" />
          <text x={34} y={-16} fontFamily={F_ROTULO} fontWeight={900} fontSize={24} fill="#4FA3FF">z</text>
        </g>
      );
    case "foco": {
      const on = Math.floor(f / 20) % 2 === 0;
      return caja(
        <g>
          <circle cx={0} cy={-8} r={30} fill={on ? "#FFE27A" : "#9A9AAA"} stroke={LINEA} strokeWidth={4} />
          <rect x={-14} y={20} width={28} height={20} rx={4} fill="#8A8A9A" stroke={LINEA} strokeWidth={3} />
          {on ? [0, 1, 2, 3, 4].map((k) => <line key={k} x1={0} y1={-46} x2={0} y2={-56} stroke="#FFC83D" strokeWidth={5} strokeLinecap="round" transform={`rotate(${-60 + k * 30} 0 -8)`} />) : null}
        </g>
      );
    }
    case "piyama":
      return caja(
        <g transform={`scale(${0.9 + 0.08 * w})`}>
          <path d="M -30 -30 L -12 -36 Q 0 -28 12 -36 L 30 -30 L 46 -6 L 30 2 L 26 -6 L 26 36 L -26 36 L -26 -6 L -30 2 L -46 -6 Z" fill="#B46CFF" stroke={LINEA} strokeWidth={3.5} strokeLinejoin="round" />
          <circle cx={0} cy={-10} r={3.5} fill="#FFFFFF" />
          <circle cx={0} cy={6} r={3.5} fill="#FFFFFF" />
          <circle cx={0} cy={22} r={3.5} fill="#FFFFFF" />
        </g>
      );
    default: {
      const h = n === "h4" ? 4 : n === "h6" ? 6 : 12;
      const col = n === "h4" ? "#4FA3FF" : n === "h6" ? "#FF8A3D" : "#B46CFF";
      return caja(
        <g>
          <circle cx={-34} cy={0} r={36} fill="#FFF8EE" stroke={col} strokeWidth={6} />
          <line x1={-34} y1={0} x2={-34} y2={-22} stroke={LINEA} strokeWidth={5} strokeLinecap="round" />
          <line x1={-34} y1={0} x2={-34 + 18 * Math.cos(f / 10)} y2={18 * Math.sin(f / 10)} stroke="#E8505B" strokeWidth={4} strokeLinecap="round" />
          <text x={30} y={16} textAnchor="middle" fontFamily={F_ROTULO} fontWeight={900} fontSize={n === "h12" ? 36 : 46} fill={col}>{n === "h12" ? "9–12" : h}</text>
        </g>
      );
    }
  }
};
