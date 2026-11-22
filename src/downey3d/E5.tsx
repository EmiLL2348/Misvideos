import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { useEscena } from "../comun/timeline";
import { Plano } from "../stallone/escenario";
import { Rotulo } from "../downey/ui";
import { azar, Caja, Camara, Lienzo3D, Luces, Suelo, useTexturaBocanada } from "./motor";
import { ASIENTO_Y, Persona } from "./personajes3d";
import { Barrotes3D, Cartel3D, fuente } from "./props3d";

const Torre: React.FC<{ pos: [number, number, number] }> = ({ pos }) => (
  <group position={pos}>
    <Caja pos={[0, 3, 0]} tam={[0.5, 6, 0.5]} color="#8A8478" />
    <Caja pos={[0, 6.4, 0]} tam={[1.6, 0.8, 1.6]} color="#6A645A" />
    <Caja pos={[0, 6.9, 0]} tam={[1.9, 0.15, 1.9]} color="#4A443C" />
    <spotLight position={[0, 6.4, 0]} intensity={20} angle={0.35} penumbra={0.5} distance={30} color="#FFF4D0" />
  </group>
);

export const E5: React.FC = () => {
  const f = useCurrentFrame();
  const { cue, dur } = useEscena("s5");
  const c = { corcoran: cue("corcoran"), mismo: cue("mismo"), peor: cue("peor") };
  const tex = useTexturaBocanada();
  const tB = f - c.mismo;

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {/* A · vista aérea de la prisión estatal al atardecer */}
      <Plano desde={0} hasta={c.mismo}>
        <Lienzo3D fondo="#E8A060" niebla={["#D89A68", 40, 160]}>
          <Camara pos={[-30 + f * 0.06, 22 - f * 0.02, 40 - f * 0.05]} mira={[0, 0, 0]} fov={40} />
          <Luces sol={[-30, 20, -10]} color="#FFC890" intensidad={2.4} cielo="#F0B888" suelo="#6A5040" relleno={0.6} area={40} />
          <Suelo color="#B8A07A" rugosidad={1} />
          <Caja pos={[0, 0.02, 0]} tam={[46, 0.04, 34]} color="#C8B48E" rug={1} />
          {/* pabellones */}
          {[[-12, -8], [0, -8], [12, -8], [-8, 6], [8, 6]].map(([x, z], i) => (
            <group key={i} position={[x, 0, z]}>
              <Caja pos={[0, 1.6, 0]} tam={[9, 3.2, 5]} color="#D8D2C6" />
              <Caja pos={[0, 3.25, 0]} tam={[9.2, 0.1, 5.2]} color="#9A948A" />
              {new Array(8).fill(0).map((_, k) => (
                <Caja key={k} pos={[-3.8 + k * 1.1, 2.2, 2.52]} tam={[0.5, 0.25, 0.02]} color="#3A3A40" />
              ))}
            </group>
          ))}
          {/* valla perimetral con postes */}
          {[[0, -17, 46, 0], [0, 17, 46, 0], [-23, 0, 34, 1], [23, 0, 34, 1]].map(([x, z, l, rot], i) => (
            <group key={i} position={[x, 0, z]} rotation={[0, rot ? Math.PI / 2 : 0, 0]}>
              <mesh position={[0, 1.6, 0]}>
                <planeGeometry args={[l, 3.2]} />
                <meshStandardMaterial color="#A8ADB2" transparent opacity={0.35} side={2} />
              </mesh>
              {new Array(Math.round(l / 3)).fill(0).map((_, k) => (
                <Caja key={k} pos={[-l / 2 + k * 3, 1.6, 0]} tam={[0.12, 3.2, 0.12]} color="#7A7E84" metal={0.5} />
              ))}
            </group>
          ))}
          <Torre pos={[-23, 0, -17]} />
          <Torre pos={[23, 0, -17]} />
          <Torre pos={[-23, 0, 17]} />
          <Torre pos={[23, 0, 17]} />
        </Lienzo3D>
        <Rotulo texto="CORCORAN · CALIFORNIA" desde={c.corcoran - 6} hasta={c.mismo} />
      </Plano>

      {/* B · la celda: sentado en el catre, cabeza baja, luz de la ventana alta */}
      <Plano desde={c.mismo} hasta={dur + 10}>
        <Lienzo3D fondo="#1A1E24">
          <Camara pos={[0.4 + tB * 0.001, 1.35, 3.6 - tB * 0.003]} mira={[-0.1, 0.8, 0]} fov={42} />
          <Luces sol={[2.5, 5, -2]} color="#DDE8F8" intensidad={1.6} cielo="#7A8AA0" suelo="#2A2A30" relleno={0.35} area={4} />
          <Suelo color="#6A6E74" />
          <Caja pos={[0, 1.5, -1.1]} tam={[6, 3, 0.1]} color="#8A9098" rug={0.95} />
          <Caja pos={[-1.8, 1.5, 0.5]} tam={[0.1, 3, 3.4]} color="#7E848C" rug={0.95} />
          {/* ventana alta con haz de luz */}
          <Caja pos={[0.8, 2.4, -1.04]} tam={[0.6, 0.35, 0.02]} color="#F4F8FF" emisivo="#E8F0FF" intEmisivo={2} />
          <mesh position={[0.6, 1.4, -0.3]} rotation={[0.45, 0, 0.1]}>
            <boxGeometry args={[0.55, 2.4, 0.3]} />
            <meshBasicMaterial color="#E8F0FF" transparent opacity={0.06} depthWrite={false} />
          </mesh>
          {/* catre de metal con colchón */}
          <group position={[-0.4, 0, -0.55]}>
            {[-0.95, 0.95].map((x) =>
              [-0.38, 0.38].map((z) => <Caja key={`${x}${z}`} pos={[x, 0.18, z]} tam={[0.05, 0.36, 0.05]} color="#4A5058" metal={0.7} />),
            )}
            <Caja pos={[0, 0.36, 0]} tam={[2, 0.06, 0.8]} color="#4A5058" metal={0.7} />
            <Caja pos={[0, ASIENTO_Y - 0.05, 0]} tam={[1.92, 0.1, 0.74]} color="#B8B2A4" rug={0.95} />
          </group>
          <Persona pos={[-0.4, 0, -0.17]} sentado ropa="preso" expresion="triste" cabeza={{ inclina: 0.35 }} brazoIzq={{ frente: 0.8, abre: 0.1, codo: 0.9 }} brazoDer={{ frente: 0.8, abre: 0.1, codo: 0.9 }} />
          {/* calendario con días tachados */}
          <Cartel3D pos={[1.3, 1.5, -1.04]} ancho={0.42} alto={0.36} clave="calendario" dibujar={(cx, w, h) => {
            cx.fillStyle = "#F4F0E6";
            cx.fillRect(0, 0, w, h);
            cx.fillStyle = "#B8302C";
            cx.fillRect(0, 0, w, h * 0.18);
            cx.fillStyle = "#FFF";
            cx.font = fuente(700, h * 0.12);
            cx.textAlign = "center";
            cx.fillText("2000", w / 2, h * 0.14);
            cx.strokeStyle = "#B8302C";
            cx.lineWidth = 4;
            for (let i = 0; i < 28; i++) {
              const x = (i % 7) * (w / 7) + 10;
              const y = h * 0.24 + Math.floor(i / 7) * (h * 0.18);
              cx.fillStyle = "#3A3A3A";
              cx.fillRect(x, y, w / 7 - 20, h * 0.12);
              if (i < 22 && azar(i) > -1) {
                cx.beginPath();
                cx.moveTo(x, y);
                cx.lineTo(x + w / 7 - 20, y + h * 0.12);
                cx.stroke();
              }
            }
          }} />
          <Barrotes3D pos={[0, 0, 1.2]} ancho={3.6} alto={2.6} n={12} />
          {/* polvo flotando en el haz de luz */}
          {new Array(18).fill(0).map((_, i) => (
            <sprite key={i} position={[0.5 + Math.sin(f / 40 + i) * 0.25, 0.6 + ((f * 0.004 + azar(i)) % 1) * 1.8, -0.3 + azar(i * 3) * 0.4]} scale={[0.02, 0.02, 1]}>
              <spriteMaterial map={tex} color="#FFFFFF" transparent opacity={0.6} depthWrite={false} />
            </sprite>
          ))}
        </Lienzo3D>
      </Plano>
    </AbsoluteFill>
  );
};
