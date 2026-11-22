import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { useEscena } from "../comun/timeline";
import { Plano } from "../stallone/escenario";
import { Efecto, Rotulo } from "../downey/ui";
import { azar, Camara, Lienzo3D, Luces, p3, Suelo, useTexturaBocanada } from "./motor";
import { alcanzar, AVANCE, mezclaB, Persona, REPOSO } from "./personajes3d";
import { Coche3D, Foco3D } from "./props3d";

export const E7: React.FC = () => {
  const f = useCurrentFrame();
  const { cue, dur } = useEscena("s7");
  const c = { gibson: cue("gibson"), y2003: cue("2003"), susan: cue("susan"), clara: cue("clara"), julio: cue("julio"), tiro: cue("tiró") };
  const tex = useTexturaBocanada();

  // A · la mano de la silueta se apoya sobre el hombro de Robert
  const XM = -0.42;
  const XR = 0.42;
  const hombroRobert: [number, number, number] = [XR - 0.215 - XM, 1.47, 0.02];
  const apoyo = p3(f, c.gibson - 10, 18);
  const brazoMel = mezclaB(REPOSO, alcanzar(1, hombroRobert), apoyo);

  // C · playa: camina hacia el agua (hacia -z) sin resbalar y lanza la bolsa
  const ini = c.julio + 6;
  const finCaminar = c.tiro - 10;
  const vel = 0.13;
  const fase = Math.max(0, Math.min(f, finCaminar) - ini) * vel;
  const z0 = 3.5;
  const zR = z0 - fase * AVANCE;
  const caminando = f > ini && f < finCaminar;
  const lanza = p3(f, c.tiro - 6, 8);
  const tL = (f - c.tiro) / 30;
  const vuelo = 0.9;
  const manoZ = zR - 0.3;
  const destinoZ = zR - 7;
  const bolsa = tL >= 0 && tL <= vuelo ? ([0.3, 1.6 + 4.2 * tL - 0.5 * 9.8 * tL * tL * 0.9, manoZ + ((destinoZ - manoZ) * tL) / vuelo] as [number, number, number]) : null;
  const tS = tL - vuelo;

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {/* A · alguien da la cara por él */}
      <Plano desde={0} hasta={c.y2003}>
        <Lienzo3D fondo="#1A2236">
          <Camara pos={[0.2, 1.5, 3.8 - Math.min(1, f / 200) * 0.4]} mira={[0, 1.2, 0]} fov={40} />
          <Luces sol={[2, 6, 4]} intensidad={0.6} cielo="#7A90C0" suelo="#141A26" relleno={0.4} area={5} />
          <Suelo color="#2A3244" />
          <Foco3D pos={[XR, 4.5, 1]} objetivo={[XR, 0, 0]} intensidad={45} />
          <Persona pos={[XR, 0, 0]} rotY={-0.25} ropa="casual" expresion="serio" />
          <Persona pos={[XM, 0, 0]} rotY={0.25} ropa="silueta" colorSilueta="#10141C" brazoDer={brazoMel} />
        </Lienzo3D>
      </Plano>

      {/* B · Susan a contraluz; «Ella fue clara» */}
      <Plano desde={c.y2003} hasta={c.julio - 34}>
        <Lienzo3D fondo="#3A2A30">
          {f < c.clara ? <Camara pos={[0, 1.4, 4.2]} mira={[0.3, 1.1, 0]} fov={40} /> : <Camara pos={[0, 1.62, 0.95 - (f - c.clara) * 0.0008]} mira={[0, 1.6, 0]} fov={36} />}
          <Luces sol={[0, 4, -4]} color="#FFD8A0" intensidad={1.4} cielo="#FFC890" suelo="#2A1A20" relleno={0.4} area={5} />
          <Suelo color="#3A2A30" />
          {f < c.clara ? (
            <>
              <sprite position={[0.6, 1.4, -2]} scale={[7, 7, 1]}>
                <spriteMaterial map={tex} color="#FFD9A0" transparent opacity={0.9} depthWrite={false} toneMapped={false} />
              </sprite>
              <pointLight position={[0.6, 1.4, -1.5]} color="#FFC880" intensity={15} distance={8} />
              <Persona pos={[0.6, 0, 0]} rotY={-0.2} mujer ropa="silueta" colorSilueta="#1E1A22" brazoDer={{ frente: 0.9, abre: 0.05, codo: 1.3 }} />
            </>
          ) : (
            <Persona pos={[0, 0, 0]} ropa="casual" expresion="serio" />
          )}
        </Lienzo3D>
      </Plano>

      {/* C · amanecer en la costa del Pacífico */}
      <Plano desde={c.julio - 34} hasta={dur + 10} fundido={20}>
        <Lienzo3D fondo="#F4C890" niebla={["#F2C89A", 40, 220]} exposicion={1.0}>
          <Camara pos={[3.2, 1.9, zR + 6]} mira={[0, 1.0, zR - 3]} fov={42} />
          <Luces sol={[-20, 8, -60]} color="#FFD8A8" intensidad={2.2} cielo="#9FC0E8" suelo="#C8A878" relleno={0.7} area={12} />
          <Suelo color="#D8BE90" rugosidad={1} />
          {/* mar desde la orilla (z = -4) hacia el horizonte */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -104]}>
            <planeGeometry args={[400, 200]} />
            <meshStandardMaterial color="#3E7AB0" roughness={0.12} metalness={0.3} />
          </mesh>
          {new Array(5).fill(0).map((_, i) => {
            const t = ((f * 0.01 + i * 0.2) % 1);
            return (
              <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, -4 - t * 3]}>
                <planeGeometry args={[200, 0.12]} />
                <meshBasicMaterial color="#FFFFFF" transparent opacity={0.5 * (1 - t)} />
              </mesh>
            );
          })}
          {/* sol en el horizonte */}
          <sprite position={[-30, 6, -180]} scale={[40, 40, 1]}>
            <spriteMaterial map={tex} color="#FFF0C8" transparent opacity={1} depthWrite={false} toneMapped={false} fog={false} />
          </sprite>
          <Coche3D pos={[-4.5, 0, 5.5]} rotY={0.4} color="#7E8894" />
          <Persona pos={[0.15, 0, zR]} rotY={Math.PI} ropa="casual" paso={caminando ? fase : undefined} brazoDer={f >= c.tiro - 6 ? { frente: 0.3 + 2.0 * lanza, abre: 0.1, codo: 0.2 } : undefined} />
          {bolsa ? (
            <mesh position={bolsa}>
              <sphereGeometry args={[0.05, 10, 8]} />
              <meshStandardMaterial color="#EDEDED" roughness={0.6} />
            </mesh>
          ) : null}
          {tS > 0 && tS < 1
            ? new Array(14).fill(0).map((_, i) => {
                const a = azar(i) * Math.PI * 2;
                const v = 1.5 + azar(i * 3) * 1.5;
                return (
                  <mesh key={i} position={[0.3 + Math.cos(a) * v * tS * 0.4, Math.max(0.05, 2.2 * tS - 4.9 * tS * tS), destinoZ + Math.sin(a) * v * tS * 0.4]}>
                    <sphereGeometry args={[0.04, 6, 4]} />
                    <meshStandardMaterial color="#E8F4FF" transparent opacity={1 - tS} />
                  </mesh>
                );
              })
            : null}
        </Lienzo3D>
        <Rotulo texto="JULIO · 2003" desde={c.julio + 4} />
        <Efecto archivo="olas" en={c.julio - 30} vol={0.3} dur={dur - c.julio + 40} />
        <Efecto archivo="sello" en={c.tiro + 27} vol={0.2} dur={12} />
      </Plano>
    </AbsoluteFill>
  );
};
