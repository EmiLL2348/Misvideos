import React from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { F_CIFRA, F_CITA, F_TEXTO } from "../downey/estilo";
import { azar, Caja, useTexturaBocanada, useTexturaCanvas, type V3 } from "./motor";
import { M_ACERO, M_ACERO_OSC, M_ORO } from "./personajes3d";

/* ---------------- muebles ---------------- */
export const Mesa3D: React.FC<{ pos: V3; ancho?: number; fondo?: number; alto?: number; color?: string; rotY?: number }> = ({ pos, ancho = 1.6, fondo = 0.8, alto = 0.76, color = "#5A3E2C", rotY = 0 }) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <Caja pos={[0, alto - 0.025, 0]} tam={[ancho, 0.05, fondo]} color={color} rug={0.55} />
    {[-1, 1].map((sx) =>
      [-1, 1].map((sz) => <Caja key={`${sx}${sz}`} pos={[sx * (ancho / 2 - 0.06), (alto - 0.05) / 2, sz * (fondo / 2 - 0.06)]} tam={[0.05, alto - 0.05, 0.05]} color={color} rug={0.6} />),
    )}
  </group>
);

export const Lampara3D: React.FC<{ pos: V3; luz?: number; color?: string }> = ({ pos, luz = 1.5, color = "#FFD9A0" }) => (
  <group position={pos}>
    <Caja pos={[0, 0.015, 0]} tam={[0.3, 0.03, 0.3]} color="#2A2420" />
    <mesh position={[0, 0.8, 0]} castShadow>
      <cylinderGeometry args={[0.015, 0.015, 1.6, 10]} />
      <meshStandardMaterial color="#2A2420" metalness={0.5} roughness={0.4} />
    </mesh>
    <mesh position={[0, 1.62, 0]}>
      <cylinderGeometry args={[0.14, 0.22, 0.25, 24, 1, true]} />
      <meshStandardMaterial color="#F3E2C0" emissive={color} emissiveIntensity={0.9} side={THREE.DoubleSide} />
    </mesh>
    <pointLight position={[0, 1.55, 0]} color={color} intensity={luz} distance={6} castShadow={false} />
  </group>
);

export const Ventana3D: React.FC<{ pos: V3; ancho?: number; alto?: number; cielo?: [string, string]; rotY?: number }> = ({ pos, ancho = 1.4, alto = 1.3, cielo = ["#9FC0E8", "#F2C892"], rotY = 0 }) => {
  const tex = useTexturaCanvas(64, 128, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0, cielo[0]);
    g.addColorStop(1, cielo[1]);
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 128);
  }, [cielo[0], cielo[1]]);
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <mesh>
        <planeGeometry args={[ancho, alto]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      {[[0, alto / 2, ancho + 0.1, 0.06], [0, -alto / 2, ancho + 0.1, 0.06], [-ancho / 2, 0, 0.06, alto], [ancho / 2, 0, 0.06, alto], [0, 0, 0.04, alto]].map(([x, y, w, h], i) => (
        <Caja key={i} pos={[x, y, 0.02]} tam={[w, h, 0.06]} color="#6A4A32" />
      ))}
    </group>
  );
};

export const Cuadro3D: React.FC<{ pos: V3; tam?: [number, number]; color: string }> = ({ pos, tam = [0.5, 0.65], color }) => (
  <group position={pos}>
    <Caja pos={[0, 0, 0]} tam={[tam[0] + 0.06, tam[1] + 0.06, 0.03]} color="#F0E6CF" />
    <Caja pos={[0, 0, 0.012]} tam={[tam[0], tam[1], 0.012]} color={color} rug={0.8} />
  </group>
);

/* ---------------- textos sobre planos ---------------- */
export const Cartel3D: React.FC<{ pos?: V3; rot?: V3; ancho: number; alto: number; px?: number; dibujar: (c: CanvasRenderingContext2D, w: number, h: number) => void; clave: string; brillante?: boolean; transparente?: boolean }> = ({ pos = [0, 0, 0], rot = [0, 0, 0], ancho, alto, px = 512, dibujar, clave, brillante, transparente }) => {
  const w = px;
  const h = Math.round((px * alto) / ancho);
  const tex = useTexturaCanvas(w, h, (c) => dibujar(c, w, h), [clave]);
  return (
    <mesh position={pos} rotation={rot} castShadow receiveShadow>
      <planeGeometry args={[ancho, alto]} />
      {brillante ? <meshBasicMaterial map={tex} toneMapped={false} transparent={transparente} /> : <meshStandardMaterial map={tex} roughness={0.85} transparent={transparente} alphaTest={transparente ? 0.05 : 0} />}
    </mesh>
  );
};

export const fuente = (peso: number, tam: number, fam: "cifra" | "cita" | "texto" = "cifra") => `${fam === "cita" ? "italic " : ""}${peso} ${tam}px ${fam === "cifra" ? F_CIFRA : fam === "cita" ? F_CITA : F_TEXTO}, sans-serif`;

/** Portada de periódico ficticio. */
export const Periodico3D: React.FC<{ pos: V3; rot?: V3; titular: string; fecha: string }> = ({ pos, rot = [-Math.PI / 2, 0, 0], titular, fecha }) => (
  <Cartel3D
    pos={pos}
    rot={rot}
    ancho={0.56}
    alto={0.38}
    px={900}
    clave={titular + fecha}
    dibujar={(c, w, h) => {
      c.fillStyle = "#EDE6D4";
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#151515";
      c.textAlign = "center";
      c.font = fuente(700, 58, "cita");
      c.fillText("La Gaceta de California", w / 2, 70);
      c.fillRect(30, 90, w - 60, 5);
      c.font = fuente(600, 20, "texto");
      c.textAlign = "left";
      c.fillText("EDICIÓN DE LA MAÑANA", 34, 118);
      c.textAlign = "right";
      c.fillText(fecha, w - 34, 118);
      c.fillRect(30, 128, w - 60, 2);
      c.textAlign = "center";
      let t = 96;
      c.font = fuente(700, t);
      while (c.measureText(titular).width > w - 80 && t > 30) {
        t -= 4;
        c.font = fuente(700, t);
      }
      c.fillText(titular, w / 2, 140 + t);
      const y0 = 170 + t;
      c.fillStyle = "#7A7A76";
      c.fillRect(34, y0, 300, h - y0 - 30);
      c.fillStyle = "#2A2A2A";
      c.beginPath();
      c.arc(184, y0 + 90, 50, 0, Math.PI * 2);
      c.fill();
      c.fillRect(110, y0 + 150, 150, h - y0 - 180);
      c.fillStyle = "rgba(20,20,20,0.6)";
      for (let i = 0; i < 6; i++) c.fillRect(48 + i * 50, y0, 10, h - y0 - 30);
      c.fillStyle = "#8A847A";
      for (let col = 0; col < 3; col++) for (let y = y0; y < h - 34; y += 14) c.fillRect(360 + col * 175, y, 155, 6);
    }}
  />
);

/* ---------------- coches ---------------- */
export const Coche3D: React.FC<{ pos: V3; rotY?: number; color?: string; policia?: boolean; f?: number; faros?: boolean }> = ({ pos, rotY = 0, color = "#8A929C", policia, f = 0, faros }) => {
  const rojo = Math.sin(f / 3) > 0;
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <Caja pos={[0, 0.5, 0]} tam={[4.3, 0.55, 1.8]} color={policia ? "#F0F0F0" : color} metal={0.6} rug={0.25} />
      {policia ? <Caja pos={[0, 0.42, 0]} tam={[4.32, 0.3, 1.82]} color="#151A24" metal={0.5} rug={0.3} /> : null}
      {/* cabina con lunas inclinadas */}
      <mesh position={[-0.2, 0.98, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1, 1, 1]} castShadow>
        <cylinderGeometry args={[1.0, 1.45, 0.5, 4, 1]} />
        <meshStandardMaterial color="#1C2430" metalness={0.9} roughness={0.08} />
      </mesh>
      <mesh position={[-0.2, 1.24, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <cylinderGeometry args={[0.98, 1.0, 0.03, 4, 1]} />
        <meshStandardMaterial color={policia ? "#F0F0F0" : color} metalness={0.6} roughness={0.25} />
      </mesh>
      {[-1.35, 1.35].map((x) =>
        [-0.85, 0.85].map((z) => (
          <group key={`${x}${z}`}>
          <mesh position={[x, 0.34, z]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.34, 0.34, 0.26, 24]} />
            <meshStandardMaterial color="#121214" roughness={0.8} />
          </mesh>
          <mesh position={[x, 0.34, z * 1.16]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.2, 0.2, 0.02, 20]} />
            <meshStandardMaterial color="#B8BEC6" metalness={1} roughness={0.25} />
          </mesh>
          </group>
        )),
      )}
      {[-0.6, 0.6].map((z) => (
        <Caja key={z} pos={[2.16, 0.56, z]} tam={[0.04, 0.12, 0.3]} color="#FFF4D0" emisivo={faros || policia ? "#FFF0C0" : undefined} intEmisivo={2} />
      ))}
      {policia ? (
        <group position={[-0.15, 1.28, 0]}>
          <Caja pos={[0, 0, -0.35]} tam={[0.3, 0.1, 0.6]} color="#FF2A2A" emisivo="#FF2020" intEmisivo={rojo ? 5 : 0.3} />
          <Caja pos={[0, 0, 0.35]} tam={[0.3, 0.1, 0.6]} color="#2A60FF" emisivo="#2050FF" intEmisivo={rojo ? 0.3 : 5} />
          <pointLight position={[0, 0.3, 0]} color={rojo ? "#FF3030" : "#3060FF"} intensity={8} distance={14} />
        </group>
      ) : null}
    </group>
  );
};

/* ---------------- prisión ---------------- */
export const Barrotes3D: React.FC<{ pos: V3; ancho: number; alto: number; n: number; rotY?: number }> = ({ pos, ancho, alto, n, rotY = 0 }) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <Caja pos={[0, alto, 0]} tam={[ancho + 0.1, 0.08, 0.08]} color="#3F4853" metal={0.8} rug={0.4} />
    <Caja pos={[0, 0.04, 0]} tam={[ancho + 0.1, 0.08, 0.08]} color="#3F4853" metal={0.8} rug={0.4} />
    {new Array(n).fill(0).map((_, i) => (
      <mesh key={i} position={[-ancho / 2 + (i * ancho) / (n - 1), alto / 2, 0]} castShadow material={M_ACERO_OSC}>
        <cylinderGeometry args={[0.022, 0.022, alto, 12]} />
      </mesh>
    ))}
  </group>
);

export const Mazo3D: React.FC<{ pos: V3; golpe: number }> = ({ pos, golpe }) => (
  <group position={pos}>
    <mesh position={[0, 0.03, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.16, 0.17, 0.06, 32]} />
      <meshStandardMaterial color="#6A4428" roughness={0.45} />
    </mesh>
    {/* el mazo gira sobre el extremo del mango hasta tocar el bloque */}
    <group position={[0.42, 0.2, 0]} rotation={[0, 0, 0.9 * (1 - golpe)]}>
      <mesh position={[-0.2, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.018, 0.022, 0.42, 12]} />
        <meshStandardMaterial color="#7A4E2E" roughness={0.45} />
      </mesh>
      <mesh position={[-0.42, -0.06, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.06, 0.2, 24]} />
        <meshStandardMaterial color="#7A4E2E" roughness={0.4} />
      </mesh>
      <mesh position={[-0.42, -0.06, 0]}>
        <cylinderGeometry args={[0.062, 0.062, 0.03, 24]} />
        <meshStandardMaterial color="#D9B46A" metalness={0.8} roughness={0.3} />
      </mesh>
    </group>
  </group>
);

/** Estatuilla dorada genérica (sin logos). Base en y = 0. */
export const Trofeo3D: React.FC<{ pos?: V3; escala?: number; globo?: boolean }> = ({ pos = [0, 0, 0], escala = 1, globo }) => (
  <group position={pos} scale={escala}>
    <mesh position={[0, 0.03, 0]} castShadow>
      <cylinderGeometry args={[0.05, 0.055, 0.06, 24]} />
      <meshStandardMaterial color="#1A1A1A" roughness={0.3} metalness={0.4} />
    </mesh>
    {globo ? (
      <>
        <mesh position={[0, 0.1, 0]} material={M_ORO} castShadow>
          <cylinderGeometry args={[0.012, 0.03, 0.08, 16]} />
        </mesh>
        <mesh position={[0, 0.19, 0]} material={M_ORO} castShadow>
          <sphereGeometry args={[0.06, 24, 18]} />
        </mesh>
      </>
    ) : (
      <>
        <mesh position={[0, 0.17, 0]} material={M_ORO} castShadow>
          <capsuleGeometry args={[0.022, 0.18, 6, 12]} />
        </mesh>
        <mesh position={[0, 0.29, 0]} material={M_ORO} castShadow>
          <sphereGeometry args={[0.022, 16, 12]} />
        </mesh>
      </>
    )}
  </group>
);

export const CamaraCine3D: React.FC<{ pos: V3; rotY?: number }> = ({ pos, rotY = 0 }) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    {[0, 2.1, 4.2].map((a) => (
      <mesh key={a} position={[Math.sin(a) * 0.25, 0.6, Math.cos(a) * 0.25]} rotation={[Math.cos(a) * 0.4, 0, -Math.sin(a) * 0.4]} castShadow>
        <cylinderGeometry args={[0.015, 0.015, 1.25, 8]} />
        <meshStandardMaterial color="#1A1A1A" metalness={0.6} roughness={0.4} />
      </mesh>
    ))}
    <Caja pos={[0, 1.3, 0]} tam={[0.28, 0.26, 0.45]} color="#1C1C20" metal={0.4} rug={0.4} />
    <mesh position={[0, 1.3, 0.3]} rotation={[Math.PI / 2, 0, 0]} castShadow>
      <cylinderGeometry args={[0.07, 0.09, 0.18, 20]} />
      <meshStandardMaterial color="#111" metalness={0.7} roughness={0.2} />
    </mesh>
    {[-0.12, 0.12].map((z) => (
      <mesh key={z} position={[0, 1.55, z]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.13, 0.13, 0.04, 24]} />
        <meshStandardMaterial color="#222" metalness={0.5} roughness={0.4} />
      </mesh>
    ))}
  </group>
);

/** Foco de estudio con haz de luz visible. */
export const Foco3D: React.FC<{ pos: V3; objetivo: V3; color?: string; intensidad?: number; haz?: boolean }> = ({ pos, objetivo, color = "#FFF1D6", intensidad = 30, haz = true }) => {
  const t = React.useMemo(() => {
    const o = new THREE.Object3D();
    o.position.set(...objetivo);
    return o;
  }, [objetivo[0], objetivo[1], objetivo[2]]);
  const dir = new THREE.Vector3(objetivo[0] - pos[0], objetivo[1] - pos[1], objetivo[2] - pos[2]);
  const largo = dir.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir.clone().normalize());
  const e = new THREE.Euler().setFromQuaternion(q);
  return (
    <group>
      <primitive object={t} />
      <spotLight position={pos} target={t} color={color} intensity={intensidad} angle={0.38} penumbra={0.6} distance={largo * 2} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0005} />
      {haz ? (
        <mesh position={[(pos[0] + objetivo[0]) / 2, (pos[1] + objetivo[1]) / 2, (pos[2] + objetivo[2]) / 2]} rotation={[e.x, e.y, e.z]}>
          <coneGeometry args={[largo * 0.4, largo, 32, 1, true]} />
          <meshBasicMaterial color={color} transparent opacity={0.07} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      ) : null}
    </group>
  );
};

/* ---------------- máscara de acero suelta ---------------- */
export const Mascara3D: React.FC<{ pos?: V3; rot?: V3; ojos?: number; escala?: number }> = ({ pos = [0, 0, 0], rot = [0, 0, 0], ojos = 0, escala = 1 }) => (
  <group position={pos} rotation={rot} scale={escala}>
    <mesh material={M_ACERO} scale={[0.9, 1.15, 0.95]} castShadow>
      <sphereGeometry args={[0.12, 32, 24, Math.PI / 2 - 1, 2, 0.35, 2.3]} />
    </mesh>
    <mesh material={M_ACERO} scale={[0.9, 1.15, 0.95]}>
      <sphereGeometry args={[0.118, 32, 24, Math.PI / 2 - 1, 2, 0.35, 2.3]} />
      <meshStandardMaterial color="#4A5058" side={THREE.BackSide} metalness={0.8} roughness={0.5} />
    </mesh>
    <mesh position={[0, 0.045, 0.105]} material={M_ACERO_OSC}>
      <boxGeometry args={[0.17, 0.022, 0.02]} />
    </mesh>
    {[-1, 1].map((s) => (
      <mesh key={s} position={[s * 0.042, 0.015, 0.11]}>
        <boxGeometry args={[0.05, 0.016, 0.01]} />
        <meshStandardMaterial color="#071008" emissive="#7CFFB0" emissiveIntensity={4 * ojos} />
      </mesh>
    ))}
    <mesh position={[0, -0.02, 0.118]} material={M_ACERO} rotation={[0.2, 0, 0]}>
      <coneGeometry args={[0.018, 0.06, 4]} />
    </mesh>
    <mesh position={[0, -0.07, 0.108]}>
      <boxGeometry args={[0.06, 0.008, 0.01]} />
      <meshStandardMaterial color="#1A1D20" />
    </mesh>
    {[[-0.075, 0.06], [0.075, 0.06], [-0.08, -0.05], [0.08, -0.05]].map(([x, y], i) => (
      <mesh key={i} position={[x, y, 0.09]} material={M_ACERO}>
        <sphereGeometry args={[0.008, 8, 6]} />
      </mesh>
    ))}
  </group>
);

/* ---------------- efectos ---------------- */
/** Partículas con gravedad que caen y se posan en el suelo (y = suelo). */
export const Chispas3D: React.FC<{ desde: number; origen: V3; n?: number; colores: string[]; fuerza?: number; suelo?: number; tam?: number; semilla?: number; brillo?: boolean; vida?: number }> = ({ desde, origen, n = 40, colores, fuerza = 3, suelo = 0, tam = 0.02, semilla = 0, brillo = true, vida = 90 }) => {
  const f = useCurrentFrame();
  const t = (f - desde) / 30;
  if (t < 0 || f - desde > vida) return null;
  const g = 9.8;
  return (
    <group>
      {new Array(n).fill(0).map((_, i) => {
        const a = azar(i + semilla) * Math.PI * 2;
        const el = 0.3 + azar(i * 3 + semilla) * 1.0;
        const vel = fuerza * (0.5 + azar(i * 7 + semilla));
        const vx = Math.cos(a) * Math.cos(el) * vel;
        const vz = Math.sin(a) * Math.cos(el) * vel;
        const vy = Math.sin(el) * vel;
        // tiempo en tocar el suelo
        const h0 = origen[1] - suelo;
        const tSuelo = (vy + Math.sqrt(vy * vy + 2 * g * h0)) / g;
        const tt = Math.min(t, tSuelo);
        const x = origen[0] + vx * tt;
        const z = origen[2] + vz * tt;
        const y = Math.max(suelo + tam, origen[1] + vy * tt - 0.5 * g * tt * tt);
        const apaga = brillo ? Math.max(0, 1 - Math.max(0, t - tSuelo) * 1.5) : 1;
        if (apaga <= 0) return null;
        const col = colores[i % colores.length];
        return (
          <mesh key={i} position={[x, y, z]}>
            <sphereGeometry args={[tam, 6, 4]} />
            <meshStandardMaterial color={col} emissive={brillo ? col : "#000"} emissiveIntensity={brillo ? 3 * apaga : 0} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Columna de explosión: fogonazo y humo que sube y se abre en abanico (sprites suaves). */
export const Explosion3D: React.FC<{ desde: number; pos: V3; escala?: number; semilla?: number }> = ({ desde, pos, escala = 1, semilla = 0 }) => {
  const f = useCurrentFrame();
  const tex = useTexturaBocanada();
  const t = (f - desde) / 30;
  if (t < 0) return null;
  const crece = 1 - Math.pow(1 - Math.min(1, t / 1.3), 3);
  return (
    <group position={pos} scale={escala}>
      {t < 1 ? <pointLight color="#FFB060" intensity={80 * (1 - t)} distance={50} position={[0, 1.5, 0]} /> : null}
      {new Array(46).fill(0).map((_, i) => {
        const a = (azar(i * 7 + semilla) - 0.5) * 1.25;
        const d = (0.1 + 0.9 * azar(i * 11 + semilla)) * 8 * crece;
        const r = (1.4 + 2.6 * azar(i * 5 + semilla)) * (0.35 + 0.65 * crece);
        const x = Math.sin(a) * d + (azar(i * 13 + semilla) - 0.5) * 1;
        const y = Math.cos(a) * d * 1.1 + t * 0.4 + 0.5;
        const z = (azar(i * 17 + semilla) - 0.5) * 2;
        const tono = azar(i * 19 + semilla);
        const fuego = Math.max(0, 1 - t * 1.6) * (d < 3 ? 1 : 0.3);
        const color = new THREE.Color(tono < 0.3 ? "#6A5C4E" : tono < 0.7 ? "#8E806E" : "#B0A28E").lerp(new THREE.Color("#FFB050"), fuego);
        return (
          <sprite key={i} position={[x, y, z]} scale={[r, r, r]}>
            <spriteMaterial map={tex} color={color} transparent opacity={0.85} depthWrite={false} toneMapped={fuego < 0.2} />
          </sprite>
        );
      })}
    </group>
  );
};

/* ---------------- ciudad ---------------- */
export const Edificios3D: React.FC<{ semilla?: number; x0: number; x1: number; z: number; altoMin?: number; altoMax?: number; color?: string; ventanas?: string; encendidas?: number }> = ({ semilla = 1, x0, x1, z, altoMin = 8, altoMax = 26, color = "#4A5670", ventanas = "#FFE2A8", encendidas = 0.35 }) => {
  const piezas: { x: number; w: number; h: number; d: number }[] = [];
  let x = x0;
  let i = 0;
  while (x < x1) {
    const w = 3 + azar(i + semilla) * 5;
    piezas.push({ x: x + w / 2, w, h: altoMin + azar(i * 3 + semilla) * (altoMax - altoMin), d: 3 + azar(i * 5 + semilla) * 4 });
    x += w + 0.4;
    i++;
  }
  const tex = useTexturaCanvas(128, 256, (c) => {
    c.fillStyle = color;
    c.fillRect(0, 0, 128, 256);
    for (let yy = 8; yy < 256; yy += 22)
      for (let xx = 8; xx < 128; xx += 20) {
        c.fillStyle = azar(xx * 13 + yy * 7 + semilla) < encendidas ? ventanas : "rgba(0,0,0,0.35)";
        c.fillRect(xx, yy, 11, 13);
      }
  }, [color, ventanas, encendidas, semilla]);
  return (
    <group>
      {piezas.map((p, k) => (
        <mesh key={k} position={[p.x, p.h / 2, z - p.d / 2]} receiveShadow>
          <boxGeometry args={[p.w, p.h, p.d]} />
          <meshStandardMaterial map={tex} emissiveMap={tex} emissive="#FFFFFF" emissiveIntensity={0.25} roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
};

export const Montanas3D: React.FC<{ z?: number; color?: string; nieve?: boolean; semilla?: number }> = ({ z = -60, color = "#7C8CA0", nieve = true, semilla = 3 }) => (
  <group>
    {new Array(9).fill(0).map((_, i) => {
      const x = -80 + i * 20 + (azar(i + semilla) - 0.5) * 8;
      const h = 14 + azar(i * 3 + semilla) * 16;
      const r = 12 + azar(i * 5 + semilla) * 8;
      return (
        <group key={i} position={[x, 0, z - azar(i * 7 + semilla) * 15]}>
          <mesh position={[0, h / 2, 0]}>
            <coneGeometry args={[r, h, 7]} />
            <meshStandardMaterial color={color} roughness={1} flatShading />
          </mesh>
          {nieve ? (
            <mesh position={[0, h - h * 0.14, 0]}>
              <coneGeometry args={[r * 0.29, h * 0.29, 7]} />
              <meshStandardMaterial color="#F4F6FA" roughness={0.9} flatShading />
            </mesh>
          ) : null}
        </group>
      );
    })}
  </group>
);

export { M_ACERO, M_ORO };
