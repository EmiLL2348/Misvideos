import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { useEscena } from "../comun/timeline";
import { Destello, Plano } from "../stallone/escenario";
import { Efecto } from "../downey/ui";
import { azar, Caja, Camara, Lienzo3D, Luces, p3, Suelo, useTexturaBocanada } from "./motor";
import { alcanzar, ASIENTO_Y, mezclaB, Persona, REPOSO } from "./personajes3d";
import { CamaraCine3D, Cartel3D, Chispas3D, Foco3D, fuente, Mesa3D } from "./props3d";

const Silla: React.FC<{ pos: [number, number, number] }> = ({ pos }) => (
  <group position={pos}>
    <Caja pos={[0, ASIENTO_Y - 0.03, 0]} tam={[0.5, 0.06, 0.5]} color="#1E1E22" />
    <Caja pos={[0, ASIENTO_Y + 0.35, -0.24]} tam={[0.5, 0.7, 0.06]} color="#1E1E22" />
    <Caja pos={[0, (ASIENTO_Y - 0.06) / 2, 0]} tam={[0.06, ASIENTO_Y - 0.06, 0.06]} color="#2A2A2E" metal={0.7} />
  </group>
);

export const E8: React.FC = () => {
  const f = useCurrentFrame();
  const { cue, dur } = useEscena("s8");
  const c = { favreau: cue("favreau"), nego: cue("negó"), insistio: cue("insistió"), prueba: cue("prueba"), bordo: cue("bordó"), anos: cue("años"), riesgo: cue("riesgo"), salio: cue("salió") };
  const tex = useTexturaBocanada();

  // A · el director golpea la mesa: la palma llega exactamente al tablero
  const DX = 2.25;
  const golpe = p3(f, c.insistio - 10, 10);
  // insiste señalando con firmeza a la mesa
  const brazoGolpe = mezclaB({ frente: 0.5, abre: 0.2, codo: 1.6 }, { frente: 1.45, abre: 0.15, codo: 0.1 }, golpe);
  const niega = f > c.nego - 6 && f < c.nego + 30 ? Math.sin(((f - c.nego + 6) / 36) * Math.PI * 4) * 0.35 : 0;

  // C · taller
  const RX = 0.05;
  const AX = 0.72;
  const alcanza = p3(f, c.anos + 6, 20);
  const brazoPecho = mezclaB(REPOSO, alcanzar(1, [AX - 0.1 - RX, 1.32, 0.12]), alcanza);
  const T = c.salio - 6;
  const disolver = p3(f, T - 14, 18);
  const escaneo = p3(f, T, 30);
  const puesto = f >= T + 30;
  const casco = p3(f, T + 34, 12);
  const brillo = p3(f, T + 44, 10);
  const abre = p3(f, T + 48, 10);
  const abiertos = { frente: 0.1, abre: 1.35, codo: 0.1 };
  const brazoD = !puesto ? (f < T - 14 ? brazoPecho : mezclaB(brazoPecho, REPOSO, p3(f, T - 14, 14))) : mezclaB(REPOSO, abiertos, abre);
  const brazoI = puesto ? mezclaB(REPOSO, abiertos, abre) : REPOSO;
  const repulsor = p3(f, T + 54, 10);
  const E = T + 64;
  const tE = f - E;
  const temblor = tE >= 0 && tE < 14 ? Math.sin(tE * 2.6) * (14 - tE) * 0.004 : 0;

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {/* A · sala de juntas: el estudio dice que no; el director insiste */}
      <Plano desde={0} hasta={c.prueba}>
        <Lienzo3D fondo="#8A98AC">
          <Camara pos={[0.4, 1.6, 4.6]} mira={[0.4, 1.0, 0]} fov={44} />
          <Luces sol={[1, 5, 4]} intensidad={1.6} cielo="#DDE8F8" suelo="#3A3A40" relleno={0.7} area={6} />
          <Suelo color="#4A505A" />
          <Caja pos={[0, 1.6, -1.6]} tam={[10, 3.2, 0.1]} color="#8C96A4" />
          <Caja pos={[0, 2.0, -1.54]} tam={[6.5, 1.5, 0.02]} color="#CFE0F4" emisivo="#CFE0F4" intEmisivo={0.8} />
          {[-1.65, 0, 1.65].map((x) => (
            <Caja key={x} pos={[x, 2.0, -1.52]} tam={[0.06, 1.55, 0.04]} color="#5A6470" />
          ))}
          {[-1.35, -0.45, 0.45, 1.35].map((x, i) => (
            <group key={x}>
              <Silla pos={[x - 0.3, 0, -0.85]} />
              <Persona pos={[x - 0.3, 0, -0.75]} sentado ropa="silueta" colorSilueta="#1C222C" cabeza={{ giro: i === 1 ? niega : 0 }} brazoIzq={{ frente: 1.2, abre: 0.05, codo: 0.3 }} brazoDer={{ frente: 1.2, abre: 0.05, codo: 0.3 }} />
            </group>
          ))}
          <Mesa3D pos={[0, 0, -0.1]} ancho={3.7} fondo={1.0} color="#4E3A2E" />
          <Persona pos={[DX, 0, 0.3]} rotY={-0.9} ropa="silueta" colorSilueta="#161A22" gorra brazoDer={brazoGolpe} />
        </Lienzo3D>
        <Efecto archivo="mazo" en={c.insistio} vol={0.3} dur={20} />
      </Plano>

      {/* B · la prueba de cámara */}
      <Plano desde={c.prueba} hasta={c.anos}>
        <Lienzo3D fondo="#3E4A5C">
          <Camara pos={[1.4, 1.55, 3.6]} mira={[0, 1.2, 0]} fov={42} />
          <Luces sol={[-2, 5, 3]} intensidad={1.4} cielo="#B8C8E0" suelo="#2A3040" relleno={0.6} area={5} />
          <Suelo color="#33404E" />
          <Caja pos={[0, 1.8, -2]} tam={[10, 3.6, 0.1]} color="#5A6A80" />
          <Foco3D pos={[-1.5, 3.5, 2]} objetivo={[0, 1, 0]} intensidad={35} />
          <CamaraCine3D pos={[-1.6, 0, 1.6]} rotY={2.3} />
          <Persona ropa="casual" expresion={f > c.bordo ? "sonrisa" : "serio"} brazoDer={f > c.bordo ? { frente: 0.6, abre: 0.4, codo: 1.4 } : REPOSO} />
          {/* claqueta en el suelo */}
          <group position={[0.7, 0.01, 0.6]} rotation={[-Math.PI / 2, 0, 0.4]}>
            <Cartel3D ancho={0.3} alto={0.24} clave="claqueta" dibujar={(cx, w, h) => {
              cx.fillStyle = "#1A1A1A";
              cx.fillRect(0, 0, w, h);
              cx.fillStyle = "#FFF";
              for (let i = 0; i < 6; i++) cx.fillRect(i * (w / 6), 0, w / 12, h * 0.18);
              cx.font = fuente(700, h * 0.14);
              cx.fillText("PRUEBA · TOMA 1", 20, h * 0.5);
            }} />
          </group>
        </Lienzo3D>
      </Plano>

      {/* C · taller: la armadura en su soporte; se la pone; abre los brazos y estalla */}
      <Plano desde={c.anos} hasta={dur + 10}>
        <Lienzo3D fondo="#4E545E">
          <Camara pos={[0.35 + temblor * 30, 1.45 + temblor * 20, 3.9]} mira={[0.3, 1.15, 0]} fov={42} />
          <Luces sol={[1, 6, 4]} intensidad={1.5} cielo="#C8D0DC" suelo="#2A2E34" relleno={0.6} area={5} />
          <Suelo color="#5A606A" rugosidad={0.6} metal={0.2} />
          <Caja pos={[0, 2, -1.6]} tam={[10, 4, 0.1]} color="#6A707A" />
          {[0.6, 1.2, 1.8].map((y) => (
            <Caja key={y} pos={[2.3, y, -1.4]} tam={[1.6, 0.04, 0.35]} color="#3A3E46" metal={0.5} />
          ))}
          {["#9A6A3A", "#5A7A9A", "#7A7A7A", "#A04A3A"].map((col, i) => (
            <Caja key={col} pos={[1.75 + i * 0.36, 1.92, -1.4]} tam={[0.2, 0.2, 0.2]} color={col} />
          ))}
          <Foco3D pos={[0.4, 4, 1.2]} objetivo={[0.4, 0, 0]} intensidad={40} />
          {/* armadura en el soporte (se desvanece en partículas de luz) */}
          {disolver < 1 ? (
            <group scale={[1, 1 - disolver * 0.02, 1]}>
              <Caja pos={[AX, 0.02, 0]} tam={[0.6, 0.04, 0.5]} color="#2A2E34" metal={0.7} />
              <mesh position={[AX, 0.5, -0.12]}>
                <cylinderGeometry args={[0.025, 0.025, 1.0, 10]} />
                <meshStandardMaterial color="#3A3E46" metalness={0.8} />
              </mesh>
              <group visible={disolver < 0.95}>
                <Persona pos={[AX, 0.04, 0]} ropa="armadura" casco={1} brillo={p3(f, c.riesgo - 4, 18)} />
              </group>
            </group>
          ) : null}
          {/* partículas de luz que viajan del soporte a Robert */}
          {disolver > 0 && f < T + 32
            ? new Array(30).fill(0).map((_, i) => {
                const t = Math.min(1, Math.max(0, (f - (T - 14) - i * 0.7) / 22));
                if (t <= 0 || t >= 1) return null;
                const sx = AX + (azar(i) - 0.5) * 0.4;
                const sy = 0.2 + azar(i * 3) * 1.6;
                const ex = RX + (azar(i * 5) - 0.5) * 0.3;
                const ey = 0.2 + (i / 30) * 1.6;
                return (
                  <sprite key={i} position={[sx + (ex - sx) * t, sy + (ey - sy) * t + Math.sin(t * Math.PI) * 0.3, 0.2]} scale={[0.08, 0.08, 1]}>
                    <spriteMaterial map={tex} color="#BFF0FF" transparent depthWrite={false} toneMapped={false} />
                  </sprite>
                );
              })
            : null}
          {/* Robert: primero con ropa de taller; tras el destello, con la armadura puesta */}
          {puesto ? (
            <Persona pos={[RX, 0, 0]} ropa="armadura" casco={casco} brillo={brillo} brazoDer={brazoD} brazoIzq={brazoI} repulsorDer={repulsor} repulsorIzq={repulsor} />
          ) : (
            <Persona pos={[RX, 0, 0]} ropa="taller" expresion="serio" brazoDer={brazoD} brazoIzq={brazoI} />
          )}
          {/* anillo de escaneo que sube de pies a cabeza */}
          {escaneo > 0 && escaneo < 1 ? (
            <group position={[RX, 0.05 + escaneo * 1.75, 0]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.36, 0.012, 8, 48]} />
                <meshBasicMaterial color="#BFF0FF" toneMapped={false} />
              </mesh>
              <pointLight color="#9FE6FF" intensity={8} distance={2} />
            </group>
          ) : null}
          {/* aros del visor alrededor del casco */}
          {f >= T + 46 ? (
            <group position={[RX, 1.66, 0.25]} rotation={[0, 0, (f - T) * 0.03]}>
              <mesh>
                <torusGeometry args={[0.26, 0.004, 6, 64, Math.PI * 1.4]} />
                <meshBasicMaterial color="#8CDCFF" transparent opacity={p3(f, T + 46, 10)} toneMapped={false} />
              </mesh>
              <mesh rotation={[0, 0, Math.PI]}>
                <torusGeometry args={[0.32, 0.003, 6, 64, Math.PI * 0.8]} />
                <meshBasicMaterial color="#8CDCFF" transparent opacity={0.7 * p3(f, T + 46, 10)} toneMapped={false} />
              </mesh>
            </group>
          ) : null}
          {f >= T + 46 ? (
            <Cartel3D pos={[RX + 0.62, 1.72, 0.3]} ancho={0.5} alto={0.18} brillante transparente clave="hud" dibujar={(cx, w, h) => {
              cx.clearRect(0, 0, w, h);
              cx.fillStyle = "#8CDCFF";
              cx.font = fuente(700, h * 0.36);
              cx.fillText("SISTEMAS: OK", 6, h * 0.42);
              cx.fillText("ENERGÍA 100%", 6, h * 0.9);
            }} />
          ) : null}
          {/* onda expansiva: anillo en el suelo, esfera de energía y escombros con gravedad */}
          {tE >= 0 && tE < 30 ? (
            <>
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[RX, 0.02, 0]}>
                <ringGeometry args={[tE * 0.25, tE * 0.25 + 0.08, 64]} />
                <meshBasicMaterial color="#BFF0FF" transparent opacity={1 - tE / 30} toneMapped={false} />
              </mesh>
              <mesh position={[RX, 1.3, 0]}>
                <sphereGeometry args={[0.2 + tE * 0.16, 32, 20]} />
                <meshBasicMaterial color="#9FE6FF" transparent opacity={0.35 * (1 - tE / 30)} depthWrite={false} toneMapped={false} />
              </mesh>
              <pointLight position={[RX, 1.3, 0.5]} color="#BFF0FF" intensity={40 * (1 - tE / 30)} distance={10} />
            </>
          ) : null}
          <Chispas3D desde={E} origen={[RX, 1.2, 0]} n={60} colores={["#CFF4FF", "#8CDCFF", "#FFFFFF"]} fuerza={4} tam={0.018} semilla={8} />
          <Chispas3D desde={E} origen={[RX, 0.1, 0]} n={26} colores={["#4A505A", "#6E7480"]} fuerza={3} tam={0.03} semilla={9} brillo={false} vida={400} />
          <Chispas3D desde={c.anos + 4} origen={[AX + 0.1, 1.0, 0.2]} n={40} colores={["#FFE08A", "#FFB43A", "#FFF6D0"]} fuerza={2} tam={0.012} semilla={3} />
        </Lienzo3D>
        <Destello en={T + 28} dur={8} color="#E8F8FF" />
        <Destello en={E} dur={10} color="#E8F8FF" />
        <Efecto archivo="chispas" en={c.anos + 4} vol={0.25} dur={40} />
        <Efecto archivo="flash" en={c.riesgo} vol={0.3} dur={20} />
        <Efecto archivo="chispas" en={T} vol={0.3} dur={40} />
        <Efecto archivo="flash" en={E} vol={0.5} dur={20} />
        <Efecto archivo="mazo" en={E} vol={0.45} dur={25} />
      </Plano>
    </AbsoluteFill>
  );
};
