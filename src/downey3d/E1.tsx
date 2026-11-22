import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { useEscena } from "../comun/timeline";
import { Destello, Plano } from "../stallone/escenario";
import { Glitch } from "../downey/Escena1";
import { F_CIFRA, prog } from "../downey/estilo";
import { Efecto } from "../downey/ui";
import { CampoBatalla3D, Guantelete3D } from "./heroe3d";
import { Camara, Lienzo3D, lerp3, Luces, p3, Suelo, useTexturaCanvas } from "./motor";
import { alcanzar, Persona } from "./personajes3d";
import { Barrotes3D, Cartel3D, Explosion3D, fuente, Montanas3D } from "./props3d";

/** Pared de ficha policial con regla de estatura. */
const ParedFicha: React.FC = () => {
  // pared de 8 × 2.6 m (y de 0.9 a 3.5 m); 1 m = 400 px
  const tex = useTexturaCanvas(3200, 1040, (c) => {
    c.fillStyle = "#D5DADF";
    c.fillRect(0, 0, 3200, 1040);
    c.fillStyle = "#5A626C";
    for (let cm = 90; cm <= 350; cm += 10) {
      const y = 1040 - (cm - 90) * 4;
      c.fillRect(0, y - 2, 3200, cm % 20 === 0 ? 5 : 2);
      if (cm % 20 === 0 && cm >= 140 && cm <= 220) {
        c.font = fuente(700, 54);
        c.fillText(String(cm), 900, y - 12);
      }
    }
  }, []);
  return (
    <mesh position={[0, 2.2, -0.6]} receiveShadow>
      <planeGeometry args={[8, 2.6]} />
      <meshStandardMaterial map={tex} roughness={0.9} />
    </mesh>
  );
};

export const E1: React.FC = () => {
  const f = useCurrentFrame();
  const { cue, dur } = useEscena("s1");
  const c = { universo: cue("universo"), chasquido: cue("chasquido"), antes: cue("antes"), recluso: cue("recluso"), celda: cue("celda"), california: cue("california"), heroe: cue("héroe"), historia: cue("historia") };
  const corte = c.antes - 2;
  const finB = c.heroe - 4;
  const chasq = p3(f, c.chasquido - 2, 3);
  const relaja = p3(f, c.chasquido + 3, 9);
  const onda = f - c.chasquido;

  // ficha policial: manos en los bordes del cartel
  const cartelPos: [number, number, number] = [0, 1.12, 0.24];
  const bI = alcanzar(-1, [-0.2, 1.1, 0.24]);
  const bD = alcanzar(1, [0.2, 1.1, 0.24]);
  const rejaX = 4 - 4 * p3(f, c.celda - 6, 16);

  // desierto
  const abre = p3(f, c.heroe - 4, 14);
  const brazos = { frente: 0.15, abre: 0.12 + 0.95 * abre, codo: 0.15 - 0.08 * abre };
  const tE = f - (c.heroe + 8);
  const temblor = tE >= 0 && tE < 16 ? Math.sin(tE * 2.4) * (16 - tE) * 0.004 : 0;

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {/* A · gancho: el guantelete y el chasquido */}
      <Plano desde={0} hasta={corte}>
        <Lienzo3D fondo="#5A3020" niebla={["#6A3A24", 10, 45]} exposicion={1.1}>
          <Camara pos={lerp3([0.25, 1.55, 3.6], [0.1, 1.6, 3.0], Math.min(1, f / Math.max(1, c.chasquido)))} mira={[0, 1.75, 0]} fov={40} />
          <Luces sol={[-3, 6, 4]} color="#FFD2A0" intensidad={2.2} cielo="#FFB070" suelo="#2A1A14" relleno={0.6} />
          <CampoBatalla3D />
          <Guantelete3D pos={[0, 1.6, 0]} rot={[0.05, 0, 0]} escala={0.62} chasquido={chasq} relaja={relaja} carga={0.6 + 0.4 * prog(f, c.universo - 6, 20)} />
          {onda >= 0 && onda < 24 ? (
            <mesh position={[-0.3, 2.0, 0.3]}>
              <torusGeometry args={[0.2 + onda * 0.25, 0.012, 8, 48]} />
              <meshBasicMaterial color="#FFF2D8" transparent opacity={0.6 * (1 - onda / 24)} toneMapped={false} />
            </mesh>
          ) : null}
        </Lienzo3D>
        <Destello en={c.chasquido + 12} dur={12} color="#FFF6E6" />
      </Plano>
      <Efecto archivo="chispas" en={0} vol={0.25} dur={60} />
      <Efecto archivo="clac" en={c.chasquido} vol={0.6} dur={10} />
      <Efecto archivo="flash" en={c.chasquido + 12} vol={0.5} dur={25} />
      <Glitch en={corte} />

      {/* B · ficha policial */}
      <Plano desde={corte} hasta={finB} fundido={2}>
        <Lienzo3D fondo="#C9CED4" exposicion={1.0}>
          <Camara pos={lerp3([0, 1.42, 3.3], [0, 1.45, 2.9], Math.min(1, (f - corte) / 120))} mira={[0, 1.3, 0]} fov={36} />
          <Luces sol={[1.5, 4, 5]} intensidad={2.2} cielo="#FFFFFF" suelo="#8A8F96" relleno={0.9} area={4} />
          <Suelo color="#8C939C" />
          <ParedFicha />
          <Persona ropa="preso" expresion="serio" brazoIzq={bI} brazoDer={bD} />
          <Cartel3D
            pos={cartelPos}
            ancho={0.44}
            alto={0.3}
            px={700}
            clave="cartel"
            dibujar={(cx, w, h) => {
              cx.fillStyle = "#14171C";
              cx.fillRect(0, 0, w, h);
              cx.strokeStyle = "#C9CDD2";
              cx.lineWidth = 6;
              cx.strokeRect(6, 6, w - 12, h - 12);
              cx.fillStyle = "#C9CDD2";
              cx.textAlign = "center";
              cx.font = fuente(500, 34);
              cx.fillText("DOWNEY JR., ROBERT", w / 2, 70);
              cx.fillStyle = "#F4F2EC";
              cx.font = fuente(700, 130);
              cx.fillText("P50522", w / 2, 230);
              cx.fillStyle = "#C9CDD2";
              cx.font = fuente(500, 36);
              cx.fillText("CALIFORNIA · 1999", w / 2, 300);
            }}
          />
          <Barrotes3D pos={[rejaX, 0, 0.9]} ancho={3.33} alto={2.6} n={10} />
          {[c.recluso + 4, c.california].map((t) => (f >= t && f < t + 6 ? <pointLight key={t} position={[0, 1.5, 2.5]} intensity={40 * (1 - (f - t) / 6)} distance={10} /> : null))}
        </Lienzo3D>
        {[c.recluso + 4, c.california].map((t) => (
          <React.Fragment key={t}>
            <Destello en={t} dur={8} />
            <Efecto archivo="flash" en={t} vol={0.35} dur={15} />
          </React.Fragment>
        ))}
        <Efecto archivo="reja" en={c.celda + 10} vol={0.5} dur={50} />
      </Plano>

      {/* C · el héroe: brazos abiertos y explosiones detrás */}
      <Plano desde={finB} hasta={dur + 10} fundido={3}>
        <Lienzo3D fondo="#7FB2E6" niebla={["#B9D2EC", 25, 140]} exposicion={1.05}>
          <Camara pos={[temblor * 40, 1.2 + temblor * 30, 4.6 - Math.min(1, (f - finB) / 150) * 0.5]} mira={[0, 1.45, 0]} fov={40} />
          <Luces sol={[6, 12, 8]} intensidad={2.8} cielo="#CFE4FF" suelo="#B79A70" relleno={0.8} area={10} />
          <Suelo color="#CDB48C" rugosidad={1} />
          <Montanas3D z={-70} />
          <Explosion3D desde={c.heroe + 8} pos={[-7, 0, -14]} escala={1.1} semilla={1} />
          <Explosion3D desde={c.heroe + 12} pos={[7, 0, -16]} escala={1.05} semilla={2} />
          <Explosion3D desde={c.heroe + 17} pos={[0.5, 0, -24]} escala={0.9} semilla={3} />
          <Persona ropa="traje" gafas expresion="serio" brazoIzq={brazos} brazoDer={brazos} />
        </Lienzo3D>
        <Efecto archivo="mazo" en={c.heroe + 8} vol={0.6} dur={30} />
        <Efecto archivo="chispas" en={c.heroe + 10} vol={0.3} dur={40} />
        {f >= c.historia - 6 ? (
          <div style={{ position: "absolute", left: 0, right: 0, top: 36, textAlign: "center", opacity: prog(f, c.historia - 6, 16), transform: `scale(${0.92 + 0.08 * prog(f, c.historia - 6, 20)})` }}>
            <span
              style={{
                fontFamily: F_CIFRA,
                fontWeight: 700,
                fontSize: 120,
                letterSpacing: 10,
                backgroundImage: `linear-gradient(100deg, #AEB8C2 0%, #DDE3E8 ${30 + ((f - c.historia) * 3) % 80}%, #FFFFFF ${36 + ((f - c.historia) * 3) % 80}%, #DDE3E8 ${42 + ((f - c.historia) * 3) % 80}%, #AEB8C2 100%)`,
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                color: "transparent",
                filter: "drop-shadow(0 4px 2px rgba(0,0,0,0.9)) drop-shadow(0 8px 22px rgba(0,0,0,0.7))",
              }}
            >
              ROBERT DOWNEY JR.
            </span>
            <div style={{ fontFamily: F_CIFRA, fontWeight: 700, fontSize: 60, color: "#F2D27A", letterSpacing: 12, marginTop: 6, textShadow: "0 4px 12px rgba(0,0,0,0.8)" }}>RECLUSO P50522</div>
          </div>
        ) : null}
      </Plano>
    </AbsoluteFill>
  );
};
