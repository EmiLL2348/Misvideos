import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { useEscena } from "../comun/timeline";
import { Destello, Plano } from "../stallone/escenario";
import { D, F_CIFRA, prog } from "../downey/estilo";
import { Cita, Contador, Efecto, Rotulo } from "../downey/ui";
import { CampoBatalla3D, Guantelete3D } from "./heroe3d";
import { azar, Caja, Camara, Lienzo3D, Luces, p3, Suelo, useTexturaBocanada } from "./motor";
import { alcanzar, manoLocal, mezclaB, Persona, REPOSO } from "./personajes3d";
import { Cartel3D, Chispas3D, Edificios3D, fuente, Mesa3D, Trofeo3D } from "./props3d";

const GEMAS = ["#9B4DFF", "#3FA7FF", "#FF3B3B", "#3BFF8A", "#FFE23B", "#FF9A2E"];

export const E9: React.FC = () => {
  const f = useCurrentFrame();
  const { cue, dur } = useEscena("s9");
  const c = { mayo: cue("mayo"), recaudo: cue("recaudó"), m585: cue("585"), m50: cue("50"), y2015: cue("2015"), indulto: cue("indultó"), y2019: cue("2019"), chasquido: cue("chasquido"), y2024: cue("2024"), oscar: cue("óscar"), devolviste: cue("devolviste") };
  const tex = useTexturaBocanada();
  const bombillas = Math.floor(f / 1.4);

  // 2019: levanta el guantelete (plano general)
  const sube = p3(f, c.y2019 + 6, 16) * (1 - p3(f, c.chasquido + 30, 30));
  const brazoSnap = mezclaB(REPOSO, { frente: 2.6, abre: 0.25, codo: 0.25 }, sube);
  const mano = manoLocal(1, brazoSnap);
  // gala: sostiene la estatuilla con las dos manos
  const bI = alcanzar(-1, [-0.06, 1.08, 0.25]);
  const bD = alcanzar(1, [0.06, 1.08, 0.25]);

  const sello = f >= c.indulto - 8 ? Math.max(1, 2.2 - (f - (c.indulto - 8)) * 0.15) : 0;

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {/* A · estreno: marquesina, cola de público y taquilla */}
      <Plano desde={0} hasta={c.y2015}>
        <Lienzo3D fondo="#2A3E66" niebla={["#3A4E78", 30, 140]}>
          <Camara pos={[-1 + f * 0.004, 2.2, 13 - f * 0.01]} mira={[0, 3.6, 0]} fov={44} />
          <Luces sol={[-6, 12, 8]} color="#C8D4F0" intensidad={0.8} cielo="#6A80B0" suelo="#20242C" relleno={0.6} area={14} />
          <Suelo color="#4A4E56" />
          <Edificios3D semilla={12} x0={-50} x1={50} z={-6} altoMin={12} altoMax={30} color="#3E4E70" ventanas="#FFE6B0" encendidas={0.35} />
          {/* fachada del cine */}
          <Caja pos={[0, 4, -4.5]} tam={[12, 8, 3]} color="#5A3E30" />
          <Caja pos={[0, 1.4, -2.98]} tam={[3, 2.8, 0.04]} color="#FFF0C8" emisivo="#FFDCA0" intEmisivo={1.2} />
          <pointLight position={[0, 1.5, -1.5]} color="#FFD9A0" intensity={12} distance={8} />
          <Cartel3D pos={[0, 5.0, -2.9]} ancho={8} alto={1.6} px={1600} brillante clave="marquesina" dibujar={(cx, w, h) => {
            cx.fillStyle = "#3A2A22";
            cx.fillRect(0, 0, w, h);
            cx.fillStyle = "#F4EEDE";
            cx.fillRect(60, 50, w - 120, h - 100);
            cx.fillStyle = "#1C1C1C";
            cx.textAlign = "center";
            cx.font = fuente(700, h * 0.42);
            cx.fillText("IRON MAN · MAYO 2008", w / 2, h * 0.66);
          }} />
          {new Array(44).fill(0).map((_, i) => {
            const t = i / 44;
            const per = 2 * (8 + 1.6);
            let d = t * per;
            let x = 0;
            let y = 0;
            if (d < 8) [x, y] = [-4 + d, 0.8];
            else if ((d -= 8) < 1.6) [x, y] = [4, 0.8 - d];
            else if ((d -= 1.6) < 8) [x, y] = [4 - d, -0.8];
            else [x, y] = [-4, -0.8 + (d - 8)];
            const lit = i < bombillas;
            return (
              <mesh key={i} position={[x, 5 + y, -2.85]}>
                <sphereGeometry args={[0.06, 10, 8]} />
                <meshBasicMaterial color={lit ? "#FFF3C8" : "#5A4A3A"} toneMapped={!lit} />
              </mesh>
            );
          })}
          {new Array(10).fill(0).map((_, i) => (
            <Persona key={i} pos={[2.2 + i * 0.55, 0, -1.8 + (i % 2) * 0.2]} rotY={-Math.PI / 2} ropa="silueta" colorSilueta="#1C2230" escala={0.97 + (i % 3) * 0.03} />
          ))}
        </Lienzo3D>
        {f >= c.recaudo - 6 ? (
          <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", justifyContent: "center", opacity: prog(f, c.recaudo - 6, 12) }}>
            <div style={{ padding: "10px 40px", background: "rgba(14,16,22,0.82)", borderRadius: 18, border: `4px solid ${D.dorado}` }}>
              <Contador desde={c.recaudo} hasta={c.m585 + 20} valor={585000000} tam={110} />
            </div>
          </div>
        ) : null}
        {f >= c.m50 - 6 ? (
          <div style={{ position: "absolute", left: 0, right: 0, top: 760, display: "flex", justifyContent: "center", opacity: prog(f, c.m50 - 6, 12) }}>
            <div style={{ padding: "8px 30px", background: D.dorado, borderRadius: 14, fontFamily: F_CIFRA, fontWeight: 700, fontSize: 56, color: "#1C1C1C", letterSpacing: 2 }}>$50.000.000 · UNA SOLA PELÍCULA</div>
          </div>
        ) : null}
      </Plano>

      {/* B · el indulto: carpeta oficial sobre la mesa y sello */}
      <Plano desde={c.y2015} hasta={c.y2019}>
        <Lienzo3D fondo="#C7B79C">
          <Camara pos={[0, 1.6, 1.1]} mira={[0, 0.76, 0]} fov={42} />
          <Luces sol={[1, 4, 2]} color="#FFF0D8" intensidad={1.8} cielo="#F0E0C8" suelo="#6A5A42" relleno={0.6} area={3} />
          <Suelo color="#7A6A52" />
          <Mesa3D pos={[0, 0, 0]} ancho={1.8} fondo={1.0} color="#4A3424" />
          <Cartel3D pos={[0, 0.765, 0.02]} rot={[-Math.PI / 2, 0, -0.06]} ancho={0.5} alto={0.34} clave="carpeta-indulto" dibujar={(cx, w, h) => {
            cx.fillStyle = "#E6DCC4";
            cx.fillRect(0, 0, w, h);
            cx.fillStyle = "#5A4A30";
            cx.font = fuente(700, 32, "texto");
            cx.fillText("ESTADO DE CALIFORNIA", 30, 56);
            cx.fillStyle = "rgba(90,74,48,0.35)";
            for (let y = 100; y < h - 30; y += 26) cx.fillRect(30, y, w - 60, 6);
          }} />
          {sello > 0 ? (
            <group position={[0, 0.768 + (sello - 1) * 0.3, 0.06]} rotation={[-Math.PI / 2, 0, -0.18]} scale={sello}>
              <Cartel3D ancho={0.38} alto={0.1} transparente clave="indulto" dibujar={(cx, w, h) => {
                cx.clearRect(0, 0, w, h);
                cx.strokeStyle = "#2E6A3A";
                cx.lineWidth = 10;
                cx.strokeRect(8, 8, w - 16, h - 16);
                cx.fillStyle = "#2E6A3A";
                cx.textAlign = "center";
                cx.font = fuente(700, h * 0.55);
                cx.fillText("INDULTO · 2015", w / 2, h * 0.7);
              }} />
            </group>
          ) : null}
        </Lienzo3D>
        <Efecto archivo="sello" en={c.indulto} vol={0.5} dur={15} />
        <Rotulo texto="2015" desde={c.y2015} hasta={c.y2019} />
      </Plano>

      {/* C · 2019: el chasquido (plano general → primer plano del guantelete → plano general) */}
      <Plano desde={c.y2019} hasta={c.y2024}>
        <Lienzo3D fondo="#5A3020" niebla={["#6A3A24", 10, 45]}>
          <Camara pos={[0.3, 1.5, 4.2]} mira={[0, 1.3, 0]} fov={42} />
          <Luces sol={[-3, 6, 4]} color="#FFD2A0" intensidad={2.2} cielo="#FFB070" suelo="#2A1A14" relleno={0.6} />
          <CampoBatalla3D />
          <Persona ropa="armadura" danada brillo={0.7} expresion="serio" brazoDer={brazoSnap} />
          {/* gemas en la mano levantada */}
          <group position={[mano[0], mano[1] - 0.04, mano[2] + 0.05]}>
            {GEMAS.map((col, i) => (
              <mesh key={col} position={[-0.03 + (i % 3) * 0.03, Math.floor(i / 3) * 0.03, 0]}>
                <sphereGeometry args={[0.012, 8, 6]} />
                <meshBasicMaterial color={col} toneMapped={false} />
              </mesh>
            ))}
            <sprite scale={[0.35 * sube, 0.35 * sube, 1]}>
              <spriteMaterial map={tex} color="#FFC890" transparent opacity={0.7} depthWrite={false} toneMapped={false} />
            </sprite>
          </group>
          {/* polvo que flota tras el chasquido */}
          {f > c.chasquido + 14
            ? new Array(50).fill(0).map((_, i) => {
                const t = (f - c.chasquido - 14) / 60;
                return (
                  <sprite key={i} position={[(azar(i) - 0.5) * 6, 0.3 + azar(i * 3) * 2.5 + t * 0.8, (azar(i * 5) - 0.5) * 3]} scale={[0.08, 0.08, 1]}>
                    <spriteMaterial map={tex} color="#E8D8C8" transparent opacity={0.6 * Math.min(1, t)} depthWrite={false} />
                  </sprite>
                );
              })
            : null}
        </Lienzo3D>
        <Rotulo texto="2019" desde={c.y2019 + 4} hasta={c.chasquido - 10} />
      </Plano>
      <Plano desde={c.chasquido - 10} hasta={c.chasquido + 14} fundido={2}>
        <Lienzo3D fondo="#5A3020" niebla={["#6A3A24", 10, 45]} exposicion={1.1}>
          <Camara pos={[0.1, 1.6, 3.0 - (f - c.chasquido + 10) * 0.005]} mira={[0, 1.75, 0]} fov={40} />
          <Luces sol={[-3, 6, 4]} color="#FFD2A0" intensidad={2.2} cielo="#FFB070" suelo="#2A1A14" relleno={0.6} />
          <CampoBatalla3D />
          <Guantelete3D pos={[0, 1.6, 0]} escala={0.62} chasquido={p3(f, c.chasquido - 2, 3)} relaja={p3(f, c.chasquido + 3, 9)} carga={1} />
        </Lienzo3D>
      </Plano>
      <Destello en={c.chasquido + 12} dur={14} color="#FFF6E6" />
      <Efecto archivo="clac" en={c.chasquido} vol={0.6} dur={10} />
      <Efecto archivo="flash" en={c.chasquido + 12} vol={0.5} dur={25} />

      {/* D · gala: estatuilla dorada, confeti que se posa en el suelo */}
      <Plano desde={c.y2024} hasta={dur + 10}>
        <Lienzo3D fondo="#3A0E12">
          <Camara pos={[0.2, 1.5, 3.6 - Math.min(1, (f - c.y2024) / 200) * 0.4]} mira={[0, 1.25, 0]} fov={40} />
          <Luces sol={[1, 6, 4]} color="#FFE8C8" intensidad={1.4} cielo="#FFD8C0" suelo="#3A1A14" relleno={0.5} area={5} />
          <Suelo color="#4A2E22" />
          {/* telón rojo plisado */}
          {new Array(30).fill(0).map((_, i) => (
            <mesh key={i} position={[-6 + i * 0.4, 2.5, -1.8 + (i % 2) * 0.08]}>
              <cylinderGeometry args={[0.22, 0.22, 5, 12]} />
              <meshStandardMaterial color={i % 2 ? "#8E1C24" : "#A8222C"} roughness={0.75} />
            </mesh>
          ))}
          <spotLight position={[0, 5, 2]} intensity={45} angle={0.35} penumbra={0.6} castShadow color="#FFF0D8" />
          <Persona ropa="esmoquin" gafas expresion="sonrisa" brazoIzq={bI} brazoDer={bD} />
          <Trofeo3D pos={[0, 1.02, 0.25]} escala={1.0} />
          <Chispas3D desde={c.oscar} origen={[0, 3.5, 0.6]} n={90} colores={["#F2B45A", "#FFF4E2", "#E8B64A", "#7FB6E0"]} fuerza={2.4} tam={0.02} brillo={false} vida={9999} semilla={4} />
        </Lienzo3D>
        <Rotulo texto="2024" desde={c.y2024 + 4} />
        <Cita texto="Me devolviste a la vida" desde={c.devolviste - 4} y={60} />
      </Plano>
    </AbsoluteFill>
  );
};
