import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { useEscena } from "../comun/timeline";
import { Destello, Plano } from "../stallone/escenario";
import { Efecto } from "../downey/ui";
import { Caja, Camara, Lienzo3D, Luces, p3, Suelo } from "./motor";
import { alcanzar, mezclaB, Persona, REPOSO } from "./personajes3d";
import { Cartel3D, Foco3D, fuente, Mesa3D, Trofeo3D } from "./props3d";

export const E6: React.FC = () => {
  const f = useCurrentFrame();
  const { cue, dur } = useEscena("s6");
  const c = { salio: cue("salió"), globo: cue("globo"), abril: cue("abril"), despidieron: cue("despidieron"), ninguna: cue("ninguna"), contratarle: cue("contratarle") };
  // sostiene el trofeo con las dos manos a la altura del pecho
  const trofeo: [number, number, number] = [0, 1.02, 0.26];
  const bI = alcanzar(-1, [-0.07, 1.1, 0.26]);
  const bD = alcanzar(1, [0.07, 1.1, 0.26]);
  const apagon = p3(f, c.despidieron, 20);
  const policia = f >= c.abril && f < c.ninguna;
  const rojo = Math.sin(f / 3) > 0;
  const cierre = (i: number) => p3(f, c.ninguna + i * 10, 12);
  const sello = f >= c.contratarle - 8 ? Math.max(1, 2.2 - (f - (c.contratarle - 8)) * 0.15) : 0;

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {/* A · plató: el premio… y la nueva detención */}
      <Plano desde={0} hasta={c.ninguna}>
        <Lienzo3D fondo="#1E2A44">
          <Camara pos={[0.3, 1.45, 3.4 - Math.min(1, f / 200) * 0.4]} mira={[0, 1.2, 0]} fov={40} />
          <Luces sol={[2, 6, 4]} intensidad={0.9 * (1 - apagon * 0.7)} cielo="#9AB0E0" suelo="#1A2030" relleno={0.5} area={5} />
          <Suelo color="#2A3448" />
          <Caja pos={[0, 2, -1.6]} tam={[10, 4, 0.1]} color="#4A64A0" rug={0.6} emisivo="#203060" intEmisivo={0.3} />
          <Foco3D pos={[0, 4.5, 1.2]} objetivo={[0, 0, 0]} intensidad={50 * (1 - apagon)} />
          {[-2.6, -1.6, 1.6, 2.6].map((x) => (
            <group key={x} position={[x, 0, -0.6]}>
              {[0, 2.1, 4.2].map((a) => (
                <mesh key={a} position={[Math.sin(a) * 0.18, 0.55, Math.cos(a) * 0.18]} rotation={[Math.cos(a) * 0.35, 0, -Math.sin(a) * 0.35]}>
                  <cylinderGeometry args={[0.012, 0.012, 1.15, 8]} />
                  <meshStandardMaterial color="#1A1A1A" metalness={0.6} />
                </mesh>
              ))}
              <mesh position={[0, 1.2, 0]} rotation={[0.6, x > 0 ? -0.5 : 0.5, 0]}>
                <cylinderGeometry args={[0.14, 0.1, 0.25, 20]} />
                <meshStandardMaterial color="#222" metalness={0.6} roughness={0.3} emissive="#FFF4D0" emissiveIntensity={policia ? 0 : 0.2} />
              </mesh>
            </group>
          ))}
          {f < c.abril ? (
            <>
              <Persona ropa="traje" expresion="sonrisa" brazoIzq={bI} brazoDer={bD} />
              <Trofeo3D pos={trofeo} escala={1.1} globo />
            </>
          ) : (
            <Persona ropa="traje" expresion="serio" brazoIzq={mezclaB(REPOSO, { frente: 0.4, abre: 0.05, codo: 0.9 }, 1)} brazoDer={mezclaB(REPOSO, { frente: 0.4, abre: 0.05, codo: 0.9 }, 1)} cabeza={{ inclina: 0.25 }} />
          )}
          {policia ? (
            <>
              <pointLight position={[-3, 2, 2]} color="#FF2A2A" intensity={rojo ? 30 : 2} distance={12} />
              <pointLight position={[3, 2, 2]} color="#2A50FF" intensity={rojo ? 2 : 30} distance={12} />
            </>
          ) : null}
        </Lienzo3D>
        {[0, 1, 2, 3].map((i) => (
          <React.Fragment key={i}>
            <Destello en={c.abril + i * 9} dur={5} />
            <Efecto archivo="clac" en={c.abril + i * 9} vol={0.35} dur={10} />
          </React.Fragment>
        ))}
      </Plano>

      {/* B · las puertas se cierran una tras otra; la carpeta del seguro, sellada */}
      <Plano desde={c.ninguna} hasta={dur + 10}>
        <Lienzo3D fondo="#3A342E">
          <Camara pos={[0, 1.55, 3.2]} mira={[0, 1.1, -1]} fov={44} />
          <Luces sol={[1, 5, 4]} color="#FFE8C8" intensidad={1.8} cielo="#E8D8C0" suelo="#3A2A20" relleno={0.5} area={5} />
          <Suelo color="#5A4E42" />
          <Caja pos={[0, 1.6, -2.2]} tam={[8, 3.2, 0.1]} color="#E3D6BC" rug={0.9} />
          {[-1.4, 0, 1.4].map((x, i) => (
            <group key={x} position={[x, 0, -2.12]}>
              <Caja pos={[0, 1.1, 0.02]} tam={[1.0, 2.2, 0.04]} color="#2A2420" />
              {[[-0.55, 1.1, 0.1, 2.3], [0.55, 1.1, 0.1, 2.3], [0, 2.25, 1.2, 0.1]].map(([cx, cy, w, h], k) => (
                <Caja key={k} pos={[cx, cy, 0.05]} tam={[w, h, 0.1]} color="#4E3626" />
              ))}
              {/* hoja de la puerta: gira sobre la bisagra izquierda hasta cerrar */}
              <group position={[-0.5, 0, 0.06]} rotation={[0, -1.4 * (1 - cierre(i)), 0]}>
                <Caja pos={[0.5, 1.1, 0]} tam={[1.0, 2.2, 0.05]} color="#7A5A40" rug={0.6} />
                <mesh position={[0.88, 1.05, 0.04]}>
                  <sphereGeometry args={[0.035, 12, 10]} />
                  <meshStandardMaterial color="#D9B46A" metalness={1} roughness={0.3} />
                </mesh>
              </group>
            </group>
          ))}
          <Mesa3D pos={[0, 0, 1.0]} ancho={1.8} fondo={0.8} color="#3E2E22" />
          <Cartel3D pos={[0, 0.765, 1.05]} rot={[-Math.PI / 2, 0, 0.08]} ancho={0.5} alto={0.34} clave="carpeta" dibujar={(cx, w, h) => {
            cx.fillStyle = "#D8C49A";
            cx.fillRect(0, 0, w, h);
            cx.fillStyle = "#5A4A30";
            cx.font = fuente(700, 34, "texto");
            cx.fillText("SEGURO DE RODAJE", 30, 60);
            cx.fillStyle = "rgba(90,74,48,0.4)";
            for (let y = 100; y < h - 30; y += 26) cx.fillRect(30, y, w - 60, 6);
          }} />
          {sello > 0 ? (
            <group position={[0, 0.768 + (sello - 1) * 0.3, 1.08]} rotation={[-Math.PI / 2, 0, -0.18]} scale={sello}>
              <Cartel3D ancho={0.4} alto={0.1} clave="noaseg" transparente dibujar={(cx, w, h) => {
                cx.clearRect(0, 0, w, h);
                cx.strokeStyle = "#C8302C";
                cx.lineWidth = 10;
                cx.strokeRect(8, 8, w - 16, h - 16);
                cx.fillStyle = "#C8302C";
                cx.textAlign = "center";
                cx.font = fuente(700, h * 0.55);
                cx.fillText("NO ASEGURABLE", w / 2, h * 0.7);
              }} />
            </group>
          ) : null}
        </Lienzo3D>
        {[0, 1, 2].map((i) => (
          <Efecto key={i} archivo="puerta" en={c.ninguna + i * 10 + 7} vol={0.4} dur={20} />
        ))}
        <Efecto archivo="sello" en={c.contratarle} vol={0.5} dur={15} />
      </Plano>
    </AbsoluteFill>
  );
};
