import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { azar, Caja, useTexturaBocanada, type V3 } from "./motor";
import { M_ORO, M_ROJO, M_ROJO_OSC } from "./personajes3d";

const GEMAS = ["#9B4DFF", "#3FA7FF", "#FF3B3B", "#3BFF8A", "#FFE23B", "#FF9A2E"];

const Gema3D: React.FC<{ pos: V3; r: number; color: string; luz: number }> = ({ pos, r, color, luz }) => {
  const tex = useTexturaBocanada();
  return (
  <group position={pos}>
    <mesh material={M_ORO}>
      <torusGeometry args={[r * 1.12, r * 0.28, 10, 24]} />
    </mesh>
    <mesh scale={[1, 1, 0.75]}>
      <sphereGeometry args={[r, 24, 18]} />
      <meshBasicMaterial color={color} toneMapped={false} />
    </mesh>
    <mesh position={[-r * 0.35, r * 0.35, r * 0.6]}>
      <sphereGeometry args={[r * 0.22, 10, 8]} />
      <meshBasicMaterial color="#FFFFFF" transparent opacity={0.8} />
    </mesh>
    <sprite scale={[r * 4 * (0.6 + 0.4 * luz), r * 4 * (0.6 + 0.4 * luz), 1]}>
      <spriteMaterial map={tex} color={color} transparent opacity={0.45 * luz} depthWrite={false} toneMapped={false} />
    </sprite>
  </group>
  );
};

/** Falange: segmento de dedo con articulación dorada; los hijos cuelgan de su punta. */
const Falange: React.FC<{ largo: number; r: number; rot?: V3; children?: React.ReactNode }> = ({ largo, r, rot = [0, 0, 0], children }) => (
  <group rotation={rot}>
    <mesh position={[0, largo / 2, 0]} material={M_ROJO} castShadow>
      <capsuleGeometry args={[r, largo - r, 6, 16]} />
    </mesh>
    <mesh position={[0, largo, 0]} material={M_ORO}>
      <sphereGeometry args={[r * 0.92, 16, 12]} />
    </mesh>
    <group position={[0, largo, 0]}>{children}</group>
  </group>
);

const Dedo3D: React.FC<{ base: V3; largos: [number, number, number]; r: number; curva: number; lado?: number; giro?: number }> = ({ base, largos, r, curva, lado = 0, giro = 0 }) => (
  <group position={base} rotation={[0, 0, giro]}>
    <Falange largo={largos[0]} r={r} rot={[curva * 0.5, 0, lado]}>
      <Falange largo={largos[1]} r={r * 0.92} rot={[curva * 0.7, 0, 0]}>
        <Falange largo={largos[2]} r={r * 0.85} rot={[curva * 0.5, 0, 0]} />
      </Falange>
    </Falange>
  </group>
);

/**
 * Guantelete de las seis gemas visto por el dorso (dedos hacia arriba, +y).
 * Mide ~1 m de ancho de palma: se usa en primer plano.
 * chasquido 0→1: el corazón gira entero hacia un lado (nunca se acorta ni desaparece);
 * relaja 0→1: vuelve a su sitio.
 */
export const Guantelete3D: React.FC<{ pos?: V3; rot?: V3; escala?: number; chasquido?: number; relaja?: number; carga?: number }> = ({ pos = [0, 0, 0], rot = [0, 0, 0], escala = 1, chasquido = 0, relaja = 0, carga = 1 }) => {
  const f = useCurrentFrame();
  const giro = (chasquido < 1 ? chasquido : 1 - relaja) * -0.55;
  const pulgar = (chasquido < 1 ? chasquido : 1 - relaja) * 0.35;
  // arcos de energía que recorren el guante (cambian cada 2 fotogramas)
  const arcos = useMemo(() => {
    const s = Math.floor(f / 2);
    return new Array(5).fill(0).map((_, i) => {
      const pts: THREE.Vector3[] = [];
      let x = (azar(s * 13 + i) - 0.5) * 0.8;
      let y = -1.6 + azar(s * 7 + i) * 0.8;
      for (let k = 0; k < 8; k++) {
        pts.push(new THREE.Vector3(x, y, 0.2 + azar(s + k + i * 3) * 0.08));
        x += (azar(s * 3 + k * 5 + i) - 0.5) * 0.35;
        y += 0.18 + azar(s * 11 + k + i) * 0.2;
      }
      const g = new THREE.BufferGeometry().setFromPoints(pts);
      const m = new THREE.LineBasicMaterial({ color: GEMAS[i % 6], transparent: true, opacity: 0.95 * carga, toneMapped: false });
      return new THREE.Line(g, m);
    });
  }, [Math.floor(f / 2), carga]);
  return (
    <group position={pos} rotation={rot} scale={escala}>
      {/* antebrazo */}
      <mesh position={[0, -1.35, -0.05]} material={M_ROJO} castShadow>
        <cylinderGeometry args={[0.52, 0.58, 1.6, 32]} />
      </mesh>
      {[-0.85, -1.35].map((y) => (
        <mesh key={y} position={[0, y, -0.05]} material={M_ORO}>
          <cylinderGeometry args={[0.55, 0.57, 0.16, 32]} />
        </mesh>
      ))}
      {/* dorso de la mano */}
      <mesh position={[0, 0, 0]} material={M_ROJO} castShadow scale={[1, 1, 0.42]}>
        <boxGeometry args={[1.05, 1.15, 0.8]} />
      </mesh>
      <mesh position={[0, -0.02, 0.17]} material={M_ORO} castShadow>
        <boxGeometry args={[0.66, 0.78, 0.04]} />
      </mesh>
      <mesh position={[0, -0.62, 0]} material={M_ROJO_OSC} scale={[1, 1, 0.5]}>
        <cylinderGeometry args={[0.55, 0.55, 0.14, 32]} />
      </mesh>
      {/* dedos: índice, corazón (el que chasquea), anular, meñique */}
      <Dedo3D base={[-0.36, 0.55, 0]} largos={[0.44, 0.3, 0.24]} r={0.145} curva={0.12} lado={0.06} />
      <Dedo3D base={[-0.12, 0.58, 0.03]} largos={[0.48, 0.33, 0.25]} r={0.15} curva={0.1} giro={giro} />
      <Dedo3D base={[0.13, 0.56, 0]} largos={[0.45, 0.31, 0.24]} r={0.145} curva={0.12} lado={-0.04} />
      <Dedo3D base={[0.37, 0.5, 0]} largos={[0.36, 0.25, 0.2]} r={0.125} curva={0.14} lado={-0.12} />
      {/* pulgar */}
      <group position={[-0.5, -0.1, 0.06]} rotation={[0, 0, 0.85 + pulgar]}>
        <Falange largo={0.4} r={0.15}>
          <Falange largo={0.32} r={0.13} rot={[0.1, 0, -0.2]} />
        </Falange>
      </group>
      {/* gemas */}
      <Gema3D pos={[-0.38, 0.45, 0.2]} r={0.075} color={GEMAS[0]} luz={carga} />
      <Gema3D pos={[-0.12, 0.47, 0.22]} r={0.075} color={GEMAS[1]} luz={carga} />
      <Gema3D pos={[0.14, 0.45, 0.2]} r={0.075} color={GEMAS[2]} luz={carga} />
      <Gema3D pos={[0.39, 0.4, 0.18]} r={0.065} color={GEMAS[3]} luz={carga} />
      <Gema3D pos={[-0.62, 0.12, 0.2]} r={0.075} color={GEMAS[4]} luz={carga} />
      <Gema3D pos={[0, -0.05, 0.22]} r={0.15} color={GEMAS[5]} luz={carga} />
      <pointLight position={[0, 0.1, 0.8]} color="#FFC890" intensity={3 * carga} distance={4} />
      {arcos.map((l, i) => (
        <primitive key={i} object={l} />
      ))}
    </group>
  );
};

/** Campo de batalla: cielo de humo naranja, ruinas, fuegos y brasas que suben. */
export const CampoBatalla3D: React.FC = () => {
  const f = useCurrentFrame();
  const tex = useTexturaBocanada();
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[300, 300]} />
        <meshStandardMaterial color="#3A2A22" roughness={1} />
      </mesh>
      {new Array(22).fill(0).map((_, i) => {
        const x = (azar(i) - 0.5) * 60;
        const z = -8 - azar(i * 3) * 40;
        const w = 1 + azar(i * 5) * 4;
        const h = 1 + azar(i * 7) * 8;
        return <Caja key={i} pos={[x, h / 2, z]} tam={[w, h, w * 0.8]} rot={[0, azar(i * 9) * 2, (azar(i * 11) - 0.5) * 0.3]} color={i % 2 ? "#2A1E1A" : "#3A2A24"} rug={1} />;
      })}
      {[[-9, -14], [7, -18], [-3, -26], [14, -30], [-16, -24]].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          {[0, 1, 2, 3, 4].map((k) => (
            <sprite key={k} position={[Math.sin(f / 5 + k * 2 + i) * 0.3, 0.5 + k * 0.45 + ((f * 0.03 + k * 0.2) % 0.4), 0]} scale={[2.2 - k * 0.35, 2.2 - k * 0.35, 1]}>
              <spriteMaterial map={tex} color={k < 2 ? "#FFD080" : "#FF7A30"} transparent opacity={0.9 - k * 0.12} depthWrite={false} toneMapped={false} />
            </sprite>
          ))}
          <pointLight position={[0, 1.5, 0]} color="#FF8A30" intensity={25} distance={18} />
        </group>
      ))}
      {new Array(60).fill(0).map((_, i) => {
        const vida = 140 + (i % 5) * 20;
        const t = ((f + i * 37) % vida) / vida;
        return (
          <mesh key={`b${i}`} position={[(azar(i * 13) - 0.5) * 30 + Math.sin(f / 15 + i) * 0.5, t * 14, -4 - azar(i * 17) * 20]}>
            <sphereGeometry args={[0.04, 6, 4]} />
            <meshBasicMaterial color="#FFC060" transparent opacity={Math.sin(t * Math.PI)} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};
