import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { useEscena } from "../comun/timeline";
import { Plano } from "../stallone/escenario";
import { Rotulo } from "../downey/ui";
import { azar, Caja, Camara, lerp3, Lienzo3D, Luces, p3, Suelo, useTexturaBocanada } from "./motor";
import { AVANCE, Persona } from "./personajes3d";
import { Coche3D, Cuadro3D, Edificios3D, Lampara3D, Mesa3D, Ventana3D } from "./props3d";

const Vapor3D: React.FC<{ pos: [number, number, number] }> = ({ pos }) => {
  const f = useCurrentFrame();
  const tex = useTexturaBocanada();
  return (
    <group position={pos}>
      {new Array(7).fill(0).map((_, i) => {
        const t = ((f * 0.8 + i * 18) % 120) / 120;
        const s = 0.6 + t * 2.2;
        return (
          <sprite key={i} position={[Math.sin(t * 4 + i) * 0.3, 0.2 + t * 3.5, 0]} scale={[s, s, 1]}>
            <spriteMaterial map={tex} color="#E8E4DE" transparent opacity={0.4 * Math.sin(t * Math.PI)} depthWrite={false} />
          </sprite>
        );
      })}
    </group>
  );
};

/** Lata de película (bobina) apoyada en el suelo. */
const Lata: React.FC<{ pos: [number, number, number]; rot?: number }> = ({ pos, rot = 0 }) => (
  <group position={pos} rotation={[0, rot, 0]}>
    <mesh position={[0, 0.02, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.17, 0.17, 0.04, 32]} />
      <meshStandardMaterial color="#9AA0A8" metalness={0.8} roughness={0.3} />
    </mesh>
    <mesh position={[0, 0.041, 0]}>
      <cylinderGeometry args={[0.05, 0.05, 0.002, 20]} />
      <meshStandardMaterial color="#3A3F46" />
    </mesh>
  </group>
);

export const E2: React.FC = () => {
  const f = useCurrentFrame();
  const { cue, dur } = useEscena("s2");
  const c = { y1965: cue("1965"), hijo: cue("hijo"), drogas: cue("excesos"), ocho: cue("niño") };
  const frio = p3(f, c.drogas - 10, 70);
  const tB = f - c.hijo;

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {/* A · Nueva York, 1965: calle con taxis y vapor */}
      <Plano desde={0} hasta={c.hijo}>
        <Lienzo3D fondo="#E8B27A" niebla={["#D9A57A", 30, 160]}>
          <Camara pos={[-6 + f * 0.03, 3.2, 17]} mira={[-3 + f * 0.03, 5, -10]} fov={50} />
          <Luces sol={[-20, 14, 10]} color="#FFD2A0" intensidad={2.6} cielo="#9FB8E0" suelo="#5A4A40" relleno={0.7} area={30} />
          <Suelo color="#45484E" />
          <Caja pos={[0, 0.08, -6.2]} tam={[200, 0.16, 4]} color="#9C9488" />
          <Caja pos={[0, 0.08, 7]} tam={[200, 0.16, 4]} color="#9C9488" />
          {new Array(16).fill(0).map((_, i) => (
            <Caja key={i} pos={[-60 + i * 8, 0.005, 0.5]} tam={[3, 0.01, 0.15]} color="#E9E2C8" />
          ))}
          <Edificios3D semilla={21} x0={-60} x1={70} z={-8.4} altoMin={10} altoMax={26} color="#8A4E3A" ventanas="#FFE6B0" encendidas={0.3} />
          <Edificios3D semilla={8} x0={-80} x1={90} z={-30} altoMin={20} altoMax={50} color="#6A6478" ventanas="#FBE3A8" encendidas={0.25} />
          <Coche3D pos={[-20 + ((f * 0.18) % 60), 0, -1.6]} rotY={0} color="#E8B91E" faros />
          <Coche3D pos={[30 - ((f * 0.14) % 70), 0, 2.4]} rotY={Math.PI} color="#E8B91E" faros />
          <Vapor3D pos={[-3, 0, 0.2]} />
          <Vapor3D pos={[9, 0, 1.2]} />
          {[-9, 2, 13].map((x) => (
            <Persona key={x} pos={[x + (x > 0 ? -1 : 1) * AVANCE * (f / 6), 0.16, -5.4]} ropa="silueta" colorSilueta="#2A2630" paso={f / 6 + x} rotY={x > 0 ? -Math.PI / 2 : Math.PI / 2} />
          ))}
        </Lienzo3D>
        <Rotulo texto="NUEVA YORK · 1965" desde={c.y1965 - 4} hasta={c.hijo} />
      </Plano>

      {/* B · piso bohemio: el padre filma; Robert niño sentado en el suelo entre latas de película */}
      <Plano desde={c.hijo} hasta={dur + 10}>
        <Lienzo3D fondo="#2A2420" exposicion={1.0 - 0.15 * frio}>
          <Camara pos={lerp3([0.8, 1.45, 4.6], [0.4, 1.3, 3.8], Math.min(1, tB / 200))} mira={[0.3, 0.8, 0]} fov={42} />
          <Luces sol={[-3, 5, 4]} color={frio > 0.5 ? "#C8D4E8" : "#FFDDB0"} intensidad={1.6 - 0.5 * frio} cielo="#F0D4B0" suelo="#5A4030" relleno={0.6} area={5} />
          <Suelo color="#7A5638" rugosidad={0.7} />
          {/* paredes */}
          <Caja pos={[0, 1.6, -1.6]} tam={[10, 3.2, 0.1]} color="#B88E68" rug={0.95} />
          <Caja pos={[-3.2, 1.6, 0.5]} tam={[0.1, 3.2, 5]} color="#A88060" rug={0.95} />
          <Ventana3D pos={[-1.9, 1.7, -1.54]} ancho={1.3} alto={1.3} cielo={frio > 0.5 ? ["#3A4A6A", "#7A8AA8"] : ["#9FC0E8", "#F2C892"]} />
          <Cuadro3D pos={[0.1, 1.9, -1.53]} color="#4E6680" />
          <Cuadro3D pos={[0.9, 1.75, -1.53]} color="#8A3E38" tam={[0.5, 0.6]} />
          <Lampara3D pos={[2.6, 0, -1.2]} luz={1.4 - 0.8 * frio} />
          <Mesa3D pos={[1.9, 0, -1.0]} ancho={1.1} fondo={0.55} />
          {/* copa y cenicero sobre la mesa */}
          <group position={[1.65, 0.76, -1.0]}>
            <mesh position={[0, 0.005, 0]}>
              <cylinderGeometry args={[0.035, 0.035, 0.01, 16]} />
              <meshStandardMaterial color="#E8F0F4" transparent opacity={0.6} roughness={0.05} />
            </mesh>
            <mesh position={[0, 0.06, 0]}>
              <cylinderGeometry args={[0.006, 0.006, 0.1, 8]} />
              <meshStandardMaterial color="#E8F0F4" transparent opacity={0.6} roughness={0.05} />
            </mesh>
            <mesh position={[0, 0.14, 0]}>
              <cylinderGeometry args={[0.045, 0.025, 0.08, 16]} />
              <meshStandardMaterial color="#C88A3A" transparent opacity={0.75} roughness={0.05} />
            </mesh>
          </group>
          <mesh position={[2.15, 0.775, -1.0]} castShadow>
            <cylinderGeometry args={[0.07, 0.06, 0.03, 20]} />
            <meshStandardMaterial color="#5A5E66" metalness={0.6} roughness={0.4} />
          </mesh>
          {/* el padre filmando (silueta) con la cámara al hombro */}
          <Persona
            pos={[1.3, 0, 0.1]}
            rotY={-0.6}
            ropa="silueta"
            colorSilueta="#2A221E"
            brazoDer={{ frente: 1.5, abre: 0.25, codo: 1.9 }}
            brazoIzq={{ frente: 1.3, abre: -0.1, codo: 1.6 }}
            cabeza={{ inclina: 0.15 }}
          />
          <group position={[1.3, 0, 0.1]} rotation={[0, -0.6, 0]}>
            <group position={[0.02, 1.6, 0.2]}>
              <Caja pos={[0, 0, 0]} tam={[0.14, 0.16, 0.3]} color="#1A1A1E" metal={0.4} rug={0.4} />
              <mesh position={[0, 0, 0.2]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.04, 0.05, 0.12, 16]} />
                <meshStandardMaterial color="#111" metalness={0.7} roughness={0.2} />
              </mesh>
              {[-0.07, 0.07].map((z) => (
                <mesh key={z} position={[0, 0.13, z]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.07, 0.07, 0.025, 20]} />
                  <meshStandardMaterial color="#222" metalness={0.5} roughness={0.4} />
                </mesh>
              ))}
            </group>
          </group>
          {/* Robert niño sentado en el suelo con las latas */}
          <Persona pos={[-0.6, 0, 0.6]} rotY={0.35} nino suelo ropa="nino" expresion={f > c.ocho ? "triste" : "neutral"} perilla={false} brazoIzq={{ frente: 0.5, abre: 0.15, codo: 0.4 }} brazoDer={{ frente: 0.5, abre: 0.15, codo: 0.4 }} />
          {[[-1.3, 0.9], [-1.05, 1.15], [0.1, 1.2], [-0.2, 1.45]].map(([x, z], i) => (
            <Lata key={i} pos={[x, 0, z]} rot={azar(i) * 3} />
          ))}
          <Lata pos={[-1.18, 0.04, 1.0]} rot={1} />
        </Lienzo3D>
      </Plano>
    </AbsoluteFill>
  );
};
