import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { useEscena } from "../comun/timeline";
import { Destello, Plano } from "../stallone/escenario";
import { Efecto, Rotulo } from "../downey/ui";
import { Caja, Camara, Lienzo3D, Luces, Suelo } from "./motor";
import { AVANCE, manoLocal, Persona } from "./personajes3d";
import { CamaraCine3D, Foco3D } from "./props3d";

export const E3: React.FC = () => {
  const f = useCurrentFrame();
  const { cue, dur } = useEscena("s3");
  const c = { chaplin: cue("chaplin"), nominacion: cue("nominación") };
  // A · el bastón: de la mano al suelo, siempre apoyado
  const bD = { frente: 0.15, abre: 0.1, codo: 0.35 };
  const mano = manoLocal(1, bD);
  const RX = 0;
  // B · alfombra roja: camina sin patinar
  const tB = Math.max(0, f - c.nominacion);
  const fase = tB / 5;
  const xR = -4 + AVANCE * fase;
  const flashes = [6, 17, 25, 38, 47, 60, 72, 85].map((d) => c.nominacion + d);

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {/* A · plató en blanco y negro: Robert caracterizado de cómico del cine mudo */}
      <Plano desde={0} hasta={c.nominacion}>
        <AbsoluteFill style={{ filter: "grayscale(1) contrast(1.08)" }}>
          <Lienzo3D fondo="#2A2A2A">
            <Camara pos={[0.6 + f * 0.002, 1.35, 4.4 - f * 0.004]} mira={[0, 1.0, 0]} fov={40} />
            <Luces sol={[2, 6, 4]} intensidad={0.9} relleno={0.35} area={5} />
            <Suelo color="#6A6A6A" />
            <Caja pos={[0, 1.8, -2]} tam={[12, 3.6, 0.1]} color="#555" rug={0.95} />
            {/* decorado: puerta y ventana de cartón */}
            <Caja pos={[1.8, 1.2, -1.9]} tam={[1.2, 2.4, 0.08]} color="#9A9A9A" />
            <Caja pos={[1.9, 1.0, -1.84]} tam={[0.55, 2.0, 0.05]} color="#4A4A4A" />
            <Caja pos={[1.6, 1.85, -1.84]} tam={[0.5, 0.45, 0.04]} color="#3A3A3A" />
            <Foco3D pos={[0.5, 4.2, 1.5]} objetivo={[0, 0, 0]} intensidad={45} />
            <CamaraCine3D pos={[-2.2, 0, 1.0]} rotY={0.9} />
            <Persona pos={[RX, 0, 0]} ropa="epoca" bombin perilla={false} expresion="sonrisa" brazoDer={bD} brazoIzq={{ frente: 0.05, abre: 0.1, codo: 0.2 }} />
            {/* bastón: desde la palma hasta el suelo */}
            <group position={[RX + mano[0], 0, mano[2] + 0.04]}>
              <mesh position={[0, (mano[1] - 0.06) / 2, 0]} castShadow>
                <cylinderGeometry args={[0.012, 0.012, mano[1] - 0.06, 10]} />
                <meshStandardMaterial color="#1A1A1A" roughness={0.4} />
              </mesh>
              <mesh position={[-0.04, mano[1] - 0.04, 0]} rotation={[0, 0, Math.PI / 2]}>
                <torusGeometry args={[0.04, 0.012, 8, 16, Math.PI]} />
                <meshStandardMaterial color="#1A1A1A" roughness={0.4} />
              </mesh>
            </group>
          </Lienzo3D>
        </AbsoluteFill>
        {/* rayas de película antigua */}
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ position: "absolute", left: ((f * 37 + i * 611) % 1920), top: 0, width: 2, height: 1080, background: "rgba(255,255,255,0.12)" }} />
        ))}
      </Plano>

      {/* B · alfombra roja: fotógrafos tras el cordón y flashes */}
      <Plano desde={c.nominacion} hasta={dur + 10}>
        <Lienzo3D fondo="#1C2230">
          <Camara pos={[xR + 0.8, 1.5, 5.2]} mira={[xR + 0.4, 1.2, 0]} fov={40} />
          <Luces sol={[3, 7, 6]} intensidad={1.8} cielo="#FFF0E0" suelo="#3A1A1A" relleno={0.6} area={12} />
          <Suelo color="#2A2A30" />
          <Caja pos={[0, 0.01, 0.2]} tam={[60, 0.02, 2.2]} color="#B5202A" rug={0.95} />
          <Caja pos={[0, 2.0, -2.6]} tam={[60, 4, 0.1]} color="#E8E0CC" rug={0.9} />
          {new Array(16).fill(0).map((_, i) => (
            <Caja key={i} pos={[-30 + i * 4, 2.0, -2.5]} tam={[0.2, 4, 0.06]} color="#D2C8B2" />
          ))}
          {/* cordón dorado entre postes */}
          {new Array(16).fill(0).map((_, i) => (
            <group key={`p${i}`} position={[-12 + i * 1.8, 0, -1.2]}>
              <mesh position={[0, 0.5, 0]} castShadow>
                <cylinderGeometry args={[0.03, 0.04, 1, 12]} />
                <meshStandardMaterial color="#D9B04A" metalness={1} roughness={0.25} />
              </mesh>
              <mesh position={[0, 0.02, 0]}>
                <cylinderGeometry args={[0.12, 0.12, 0.04, 16]} />
                <meshStandardMaterial color="#D9B04A" metalness={1} roughness={0.25} />
              </mesh>
            </group>
          ))}
          <mesh position={[1.5, 0.92, -1.2]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.015, 0.015, 28, 8]} />
            <meshStandardMaterial color="#D9B04A" metalness={1} roughness={0.3} />
          </mesh>
          {/* fotógrafos detrás del cordón */}
          {new Array(9).fill(0).map((_, i) => (
            <group key={i}>
              <Persona pos={[-11 + i * 2.6, 0, -1.9]} ropa="silueta" colorSilueta="#141A26" brazoDer={{ frente: 1.4, abre: 0.3, codo: 1.5 }} brazoIzq={{ frente: 1.2, abre: -0.1, codo: 1.6 }} />
              <Caja pos={[-11 + i * 2.6, 1.62, -1.68]} tam={[0.2, 0.14, 0.12]} color="#0E0E10" metal={0.4} rug={0.4} />
              <Caja pos={[-11 + i * 2.6 + 0.05, 1.74, -1.66]} tam={[0.08, 0.08, 0.08]} color="#DDE" emisivo={flashes.some((t) => f >= t && f < t + 4 && flashes.indexOf(t) % 9 === i) ? "#FFFFFF" : undefined} intEmisivo={8} />
            </group>
          ))}
          {flashes.map((t, i) => (f >= t && f < t + 5 ? <pointLight key={i} position={[-11 + (i % 9) * 2.6 + 0.2, 1.7, -1.5]} intensity={30 * (1 - (f - t) / 5)} distance={8} color="#FFFFFF" /> : null))}
          <Persona pos={[xR, 0.02, 0.2]} rotY={Math.PI / 2} ropa="esmoquin" paso={fase} perilla={false} />
        </Lienzo3D>
        {flashes.map((t, i) => (
          <Efecto key={i} archivo="flash" en={t} vol={0.3} dur={15} />
        ))}
        <Destello en={flashes[0]} dur={6} />
        <Rotulo texto="1993 · NOMINADO AL ÓSCAR" desde={c.nominacion + 24} />
      </Plano>
    </AbsoluteFill>
  );
};
