import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { useEscena } from "../comun/timeline";
import { Plano } from "../stallone/escenario";
import { F_CIFRA, prog } from "../downey/estilo";
import { Efecto, Rotulo } from "../downey/ui";
import { Caja, Camara, Lienzo3D, Luces, Suelo, lerp3 } from "./motor";
import { Persona } from "./personajes3d";
import { Cartel3D, Coche3D, fuente, Mazo3D, Mesa3D, Periodico3D } from "./props3d";

export const E4: React.FC = () => {
  const f = useCurrentFrame();
  const { cue, dur } = useEscena("s4");
  const c = { junio: cue("junio"), cocaina: cue("sustancias"), espiral: cue("espiral"), controles: cue("controles"), meses: cue("meses"), y1999: cue("1999"), juez: cue("juez"), tres: cue("tres") };

  // periódicos que caen sobre la mesa con gravedad y se apilan
  const MESA_Y = 0.76;
  const titulares = [
    { t: "DETENIDO", fecha: "JUNIO DE 1996", en: c.controles - 6, x: -0.12, rz: 0.12 },
    { t: "VIOLA LA CONDICIONAL", fecha: "1997", en: c.meses - 6, x: 0.08, rz: -0.1 },
    { t: "OTRA VEZ", fecha: "1999", en: c.y1999 - 6, x: 0, rz: 0.03 },
  ];
  const caidaY = (en: number, i: number) => {
    const t = (f - en) / 30;
    const reposo = MESA_Y + 0.004 + i * 0.004;
    if (t <= 0) return 1.6;
    const y = 1.6 - 0.5 * 9.8 * t * t;
    return Math.max(reposo, y);
  };
  // mazo: baja acelerando y toca el bloque
  const golpeEn = c.juez + 6;
  const golpe = f < golpeEn - 8 ? 0 : f < golpeEn ? Math.pow((f - (golpeEn - 8)) / 8, 2) : f < golpeEn + 10 ? 1 - Math.min(1, (f - golpeEn - 4) / 6) * 0.15 : 0.85;
  const vibra = f >= golpeEn && f < golpeEn + 8 ? Math.sin((f - golpeEn) * 3) * (8 - (f - golpeEn)) * 0.002 : 0;

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {/* A · control en la carretera de la costa, de noche */}
      <Plano desde={0} hasta={c.cocaina}>
        <Lienzo3D fondo="#1A2840" niebla={["#22324E", 20, 120]}>
          <Camara pos={lerp3([-2.5, 2.4, 12.5], [-2.2, 2.2, 11], Math.min(1, f / 150))} mira={[-2.8, 0.9, 1]} fov={42} />
          <Luces sol={[-10, 14, -20]} color="#BFD0F0" intensidad={0.7} cielo="#4A6488" suelo="#141A24" relleno={0.5} area={14} />
          <Suelo color="#2E3138" />
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.3, -30]}>
            <planeGeometry args={[400, 40]} />
            <meshStandardMaterial color="#1E3A5E" roughness={0.15} metalness={0.4} />
          </mesh>
          <Caja pos={[0, 0.35, -5]} tam={[120, 0.7, 0.3]} color="#7A8088" />
          {new Array(30).fill(0).map((_, i) => (
            <Caja key={i} pos={[-30 + i * 2.5, 0.006, 0]} tam={[1.2, 0.012, 0.12]} color="#E8E2C8" />
          ))}
          {/* luna */}
          <mesh position={[30, 20, -60]}>
            <sphereGeometry args={[2.2, 24, 16]} />
            <meshBasicMaterial color="#F4F1E6" fog={false} />
          </mesh>
          <Coche3D pos={[0, 0, 1.6]} color="#9AA2AC" faros />
          <Coche3D pos={[-6.5, 0, 1.6]} policia f={f} />
          {/* agente junto a la ventanilla del conductor */}
          <Persona pos={[0.5, 0, 3.1]} rotY={Math.PI} ropa="silueta" colorSilueta="#1A2030" policia brazoDer={{ frente: 0.6, abre: 0.1, codo: 1.2 }} />
        </Lienzo3D>
        <Rotulo texto="JUNIO · 1996" desde={c.junio - 4} hasta={c.cocaina} />
      </Plano>

      {/* B · las pruebas sobre una mesa (sin detalles explícitos) */}
      <Plano desde={c.cocaina} hasta={c.espiral}>
        <Lienzo3D fondo="#1E1A1C">
          <Camara pos={[0, 1.65, 1.0]} mira={[0, 0.76, 0]} fov={42} />
          <Luces sol={[0.5, 3, 1]} intensidad={2} relleno={0.5} area={3} />
          <Suelo color="#2A2426" />
          <Mesa3D pos={[0, 0, 0]} ancho={1.6} fondo={1.0} color="#3A2C26" />
          <Caja pos={[0, 0.79, 0]} tam={[0.7, 0.03, 0.45]} color="#C9CED4" metal={0.3} rug={0.4} />
          <Cartel3D pos={[0, 0.806, -0.18]} rot={[-Math.PI / 2, 0, 0]} ancho={0.6} alto={0.06} clave="evidencia" dibujar={(cx, w, h) => {
            cx.fillStyle = "#C8302C";
            cx.fillRect(0, 0, w, h);
            cx.fillStyle = "#FFF";
            cx.textAlign = "center";
            cx.font = fuente(700, h * 0.8);
            cx.fillText("EVIDENCIA", w / 2, h * 0.82);
          }} />
          {[[-0.2, 0.02], [-0.08, 0.05], [0.04, 0.0]].map(([x, z], i) => (
            <Caja key={i} pos={[x, 0.82, z]} tam={[0.09, 0.025, 0.07]} color="#F2F2F2" rug={0.6} />
          ))}
          {/* pistola genérica (silueta simple) */}
          <group position={[0.18, 0.815, 0.04]} rotation={[0, 0.4, 0]}>
            <Caja pos={[0, 0, 0]} tam={[0.16, 0.022, 0.035]} color="#2A2A2E" metal={0.7} rug={0.35} />
            <Caja pos={[-0.06, 0, 0.04]} tam={[0.04, 0.022, 0.07]} color="#2A2A2E" metal={0.7} rug={0.35} />
          </group>
        </Lienzo3D>
      </Plano>

      {/* C · titulares que caen y se apilan sobre la mesa */}
      <Plano desde={c.espiral} hasta={c.juez}>
        <Lienzo3D fondo="#202634">
          <Camara pos={[0, 1.75, 0.95]} mira={[0, 0.76, -0.1]} fov={42} />
          <Luces sol={[-1, 3, 2]} intensidad={1.2} cielo="#6A7898" suelo="#2A2018" relleno={0.5} area={3} />
          <Suelo color="#2A2420" />
          <Caja pos={[0, 1.5, -1.2]} tam={[6, 3, 0.1]} color="#3A4252" />
          <Mesa3D pos={[0, 0, 0]} ancho={1.8} fondo={1.1} color="#6A4A32" />
          <pointLight position={[-0.6, 1.4, -0.2]} color="#FFD9A0" intensity={2.5} distance={4} />
          {/* taza de café */}
          <group position={[0.62, 0.76, 0.1]}>
            <mesh position={[0, 0.05, 0]} castShadow>
              <cylinderGeometry args={[0.04, 0.035, 0.1, 20]} />
              <meshStandardMaterial color="#ECE6DA" roughness={0.3} />
            </mesh>
            <mesh position={[0.045, 0.05, 0]} rotation={[0, 0, Math.PI / 2]}>
              <torusGeometry args={[0.022, 0.006, 8, 16]} />
              <meshStandardMaterial color="#ECE6DA" roughness={0.3} />
            </mesh>
          </group>
          {titulares.map((tt, i) =>
            f >= tt.en - 1 ? <Periodico3D key={tt.t} pos={[tt.x, caidaY(tt.en, i), -0.05]} rot={[-Math.PI / 2, 0, tt.rz]} titular={tt.t} fecha={tt.fecha} /> : null,
          )}
        </Lienzo3D>
        {titulares.map((tt, i) => (
          <Efecto key={i} archivo="sello" en={tt.en + 15} vol={0.25} dur={12} />
        ))}
      </Plano>

      {/* D · el mazo golpea el bloque en la sala del tribunal */}
      <Plano desde={c.juez} hasta={dur + 10}>
        <Lienzo3D fondo="#2E241E">
          <Camara pos={[0.15 + vibra, 1.15 + vibra, 1.0]} mira={[0, 0.86, 0]} fov={40} />
          <Luces sol={[1, 4, 2]} color="#FFE2B8" intensidad={1.8} cielo="#E8C8A0" suelo="#3A2418" relleno={0.5} area={3} />
          <Suelo color="#3A2A20" />
          {new Array(8).fill(0).map((_, i) => (
            <Caja key={i} pos={[-3.5 + i, 1.6, -1.5]} tam={[0.92, 2.6, 0.08]} color="#5A4232" rug={0.6} />
          ))}
          <Caja pos={[0, 0.42, -0.1]} tam={[2.4, 0.84, 1.0]} color="#4E3424" rug={0.5} />
          <Mazo3D pos={[-0.15, 0.84, 0.15]} golpe={golpe} />
        </Lienzo3D>
        <Efecto archivo="mazo" en={golpeEn} vol={0.6} dur={25} />
        {f >= c.tres - 4 ? (
          <div style={{ position: "absolute", left: 0, right: 0, top: 120, textAlign: "center", opacity: prog(f, c.tres - 4, 12) }}>
            <span style={{ fontFamily: F_CIFRA, fontWeight: 700, fontSize: 120, color: "#FFF6E6", letterSpacing: 8, textShadow: "0 4px 18px rgba(0,0,0,0.8)" }}>3 AÑOS DE PRISIÓN</span>
          </div>
        ) : null}
      </Plano>
    </AbsoluteFill>
  );
};
