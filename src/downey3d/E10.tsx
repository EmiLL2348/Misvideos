import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { useEscena } from "../comun/timeline";
import { Plano } from "../stallone/escenario";
import { D, F_CIFRA, prog } from "../downey/estilo";
import { Cita, Efecto, PantallaFinal } from "../downey/ui";
import { azar, Caja, Camara, Lienzo3D, lerp, lerp3, Luces, p3, Suelo, useTexturaBocanada, type V3 } from "./motor";
import { alcanzar, Encapuchado3D, manoLocal, mezclaB, Persona, REPOSO } from "./personajes3d";
import { Chispas3D, Mascara3D } from "./props3d";

const ALTAR = 0.95;

const Niebla: React.FC<{ y?: number; n?: number; color?: string }> = ({ y = 0.15, n = 14, color = "#AEE6C4" }) => {
  const f = useCurrentFrame();
  const tex = useTexturaBocanada();
  return (
    <>
      {new Array(n).fill(0).map((_, i) => (
        <sprite key={i} position={[((i * 1.7 + f * 0.01 * (1 + (i % 3))) % 16) - 8, y + (i % 3) * 0.12, -2 + (i % 4) * 1.1]} scale={[3.5, 1.2, 1]}>
          <spriteMaterial map={tex} color={color} transparent opacity={0.16} depthWrite={false} />
        </sprite>
      ))}
    </>
  );
};

const Rayo: React.FC<{ desde: V3; hasta: V3; semilla: number }> = ({ desde, hasta, semilla }) => {
  const linea = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let k = 0; k <= 10; k++) {
      const t = k / 10;
      const j = k === 0 || k === 10 ? 0 : 0.35;
      pts.push(new THREE.Vector3(lerp(desde[0], hasta[0], t) + (azar(semilla + k) - 0.5) * j, lerp(desde[1], hasta[1], t), lerp(desde[2], hasta[2], t) + (azar(semilla * 3 + k) - 0.5) * j));
    }
    return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: "#E8F6FF", toneMapped: false }));
  }, [desde[0], desde[1], desde[2], hasta[0], hasta[1], hasta[2], semilla]);
  return <primitive object={linea} />;
};

export const E10: React.FC = () => {
  const f = useCurrentFrame();
  const { cue, dur } = useEscena("s10");
  const c = { saga: cue("saga"), doom: cue("doom"), villano: cue("villano"), nueva: cue("nueva"), creeis: cue("creéis"), contadnoslo: cue("contádnoslo") };
  const finalIni = dur - 150;

  // A · coge la máscara del altar y se la acerca a la cara (las manos siempre en sus bordes)
  const coger = p3(f, c.saga - 30, 18);
  const sube = p3(f, c.saga - 4, Math.max(10, c.doom - 10 - (c.saga - 4)));
  const reposo: V3 = [0, ALTAR + 0.03, 0.26];
  const cara: V3 = [0, 1.66, 0.2];
  const mPos = lerp3(reposo, cara, sube);
  const mRot = lerp(-Math.PI / 2, 0, sube);
  const bI = mezclaB(REPOSO, alcanzar(-1, [mPos[0] - 0.105, mPos[1], mPos[2]]), coger);
  const bD = mezclaB(REPOSO, alcanzar(1, [mPos[0] + 0.105, mPos[1], mPos[2]]), coger);

  // B · trono: levanta la mano y detiene un rayo
  const mano = p3(f, c.doom + 14, 14);
  const rayoEn = Math.max(c.doom + 30, c.villano - 2);
  const H = manoLocal(1, { frente: 0.4 + 2.2 * mano, abre: 0.2 + 0.25 * mano, codo: 0.3 + 0.3 * mano });
  const t = f - rayoEn;

  return (
    <AbsoluteFill style={{ background: D.negro }}>
      <Plano desde={0} hasta={c.doom - 2}>
        <Lienzo3D fondo="#1A2E22" niebla={["#1E3A28", 6, 26]}>
          <Camara pos={[0.25, 1.5, 3.3 - sube * 0.6]} mira={[0, 1.25 + sube * 0.2, 0]} fov={40} />
          <Luces sol={[1.5, 5, 3]} color="#C8F0D8" intensidad={1.3} cielo="#7AC8A0" suelo="#0E1A12" relleno={0.5} area={4} />
          <Suelo color="#24392C" />
          <Caja pos={[0, 2, -1.5]} tam={[10, 4, 0.1]} color="#2E4A38" rug={0.95} />
          {new Array(6).fill(0).map((_, i) => (
            <Caja key={i} pos={[-4 + i * 1.6, 2, -1.44]} tam={[0.04, 4, 0.04]} color="#1E3226" />
          ))}
          <Persona ropa="traje" expresion="serio" brazoIzq={bI} brazoDer={bD} />
          {/* altar de piedra delante de él */}
          <Caja pos={[0, ALTAR / 2, 0.42]} tam={[1.4, ALTAR, 0.5]} color="#7A847E" rug={0.9} />
          <Caja pos={[0, ALTAR - 0.02, 0.42]} tam={[1.5, 0.05, 0.56]} color="#8A948E" rug={0.85} />
          <Mascara3D pos={mPos} rot={[mRot, 0, 0]} ojos={sube * 0.8} />
          {coger >= 1
            ? [-1, 1].map((s) => (
                <mesh key={s} position={[mPos[0] + s * 0.112, mPos[1] - 0.02, mPos[2] + 0.02]} scale={[0.85, 1.15, 0.6]}>
                  <sphereGeometry args={[0.05, 14, 10]} />
                  <meshStandardMaterial color="#C58A64" roughness={0.65} />
                </mesh>
              ))
            : null}
          <pointLight position={[0, 1.8, 1.2]} color="#7CFFB0" intensity={2 + 6 * sube} distance={5} />
          <Niebla />
        </Lienzo3D>
      </Plano>

      {/* B · salón del trono: el encapuchado detiene un rayo; ejército de autómatas al fondo */}
      <Plano desde={c.doom - 2} hasta={c.creeis}>
        <Lienzo3D fondo="#0E1A12" niebla={["#12241A", 8, 40]}>
          <Camara pos={[0.4, 1.4, 4.4 - Math.max(0, f - c.doom) * 0.003]} mira={[0.2, 1.4, 0]} fov={42} />
          <Luces sol={[-2, 6, 3]} color="#B8F0D0" intensidad={1.1} cielo="#5AA078" suelo="#08100B" relleno={0.4} area={8} />
          <Suelo color="#16241B" rugosidad={0.5} metal={0.3} />
          {[-4, -2.4, 2.4, 4].map((x) => (
            <mesh key={x} position={[x, 3, -3 + Math.abs(x) * 0.3]} castShadow>
              <cylinderGeometry args={[0.35, 0.42, 6, 20]} />
              <meshStandardMaterial color="#2A3A30" roughness={0.9} />
            </mesh>
          ))}
          {/* trono */}
          <group position={[0, 0, -1.1]}>
            <Caja pos={[0, 0.3, 0]} tam={[1.6, 0.6, 1.0]} color="#3A4A40" />
            <Caja pos={[0, 1.8, -0.45]} tam={[1.5, 3.0, 0.2]} color="#33443A" />
            <Caja pos={[0, 3.3, -0.4]} tam={[1.7, 0.12, 0.25]} color="#6BE09A" emisivo="#6BE09A" intEmisivo={2} />
          </group>
          {/* autómatas en filas con ojos verdes */}
          {[0, 1].map((fila) =>
            new Array(8).fill(0).map((_, i) => {
              const x = -6.5 + i * 1.85 + fila * 0.9;
              if (Math.abs(x) < 1.4) return null;
              const z = -4 - fila * 1.8;
              return (
                <group key={`${fila}-${i}`}>
                  <Persona pos={[x, 0, z]} ropa="silueta" colorSilueta="#28342C" pelo={false} perilla={false} />
                  {[-1, 1].map((s) => (
                    <mesh key={s} position={[x + s * 0.04, 1.665, z + 0.11]}>
                      <boxGeometry args={[0.035, 0.012, 0.01]} />
                      <meshBasicMaterial color="#8CFFB8" toneMapped={false} />
                    </mesh>
                  ))}
                </group>
              );
            }),
          )}
          <Encapuchado3D ojos={p3(f, c.doom + 4, 14)} mano={mano} />
          {t >= 0 && t < 16 ? (
            <>
              <Rayo desde={[3.5, 7, -2]} hasta={[H[0], H[1], H[2]]} semilla={Math.floor(t / 2)} />
              <pointLight position={[H[0], H[1] + 0.3, H[2] + 0.4]} color="#DFF6FF" intensity={50 * (1 - t / 16)} distance={12} />
              <mesh position={H}>
                <torusGeometry args={[0.2 + t * 0.06, 0.01, 6, 40]} />
                <meshBasicMaterial color="#A0FFC8" transparent opacity={1 - t / 16} toneMapped={false} />
              </mesh>
            </>
          ) : null}
          <Chispas3D desde={rayoEn} origen={H} n={40} colores={["#E8FFF0", "#8CFFB8", "#FFFFFF"]} fuerza={2.5} tam={0.015} semilla={11} />
          <Niebla color="#9AD8B0" />
        </Lienzo3D>
        <AbsoluteFill style={{ background: `rgba(225,245,255,${Math.max(0, 1 - Math.abs(f - rayoEn) / 5) * 0.6})`, pointerEvents: "none" }} />
        <Cita texto="Nueva máscara, misma misión" desde={c.nueva - 4} y={70} color="#E6F4EA" />
      </Plano>
      <Efecto archivo="reja" en={c.doom} vol={0.35} dur={40} />
      <Efecto archivo="flash" en={rayoEn} vol={0.45} dur={20} />

      {/* C · fecha y pantalla final */}
      <Plano desde={c.creeis} hasta={dur + 10}>
        <AbsoluteFill style={{ background: D.negro }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: f >= finalIni ? 160 : 420, textAlign: "center", opacity: prog(f, c.creeis + 2, 16) }}>
          <span style={{ fontFamily: F_CIFRA, fontWeight: 700, fontSize: 150, color: D.acero, letterSpacing: 18, textShadow: "0 0 30px rgba(154,164,173,0.35)" }}>18 · 12 · 2026</span>
        </div>
        <PantallaFinal desde={finalIni} boton={Math.min(c.contadnoslo, finalIni)} />
      </Plano>
    </AbsoluteFill>
  );
};
