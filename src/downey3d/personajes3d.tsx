import React from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import type { V3 } from "./motor";

/* ============================================================
 * Personaje 3D articulado. El origen está entre los pies, en el
 * suelo (y = 0) y mira hacia +z (a cámara). "izq"/"der" son los
 * lados de la PANTALLA: izq = -x, der = +x.
 * Medidas (m): cadera 0.93, hombros 1.42, cabeza 1.65 → 1.78 alto.
 * Brazo 0.28 + antebrazo 0.25 (la mano cae a media altura del muslo).
 * ============================================================ */

export const CADERA_Y = 0.93;
export const HOMBRO_Y = 1.42;
export const HOMBRO_X = 0.215;
export const L_BRAZO = 0.28;
export const L_ANTEBRAZO = 0.25;
export const L_MUSLO = 0.45;
export const L_ESPINILLA = 0.43;
/** Altura del asiento para que, sentado, los pies apoyen en el suelo. */
export const ASIENTO_Y = 0.43 + 0.0575;
/** Metros que avanza el cuerpo por cada radián del ciclo de paso (pies sin patinar). */
export const AVANCE = (2 * (0.45 + 0.43) * Math.sin(0.42)) / Math.PI;

export type Brazo3D = { frente: number; abre: number; codo: number; giro?: number };
export type Pierna3D = { frente: number; rodilla: number };
export const REPOSO: Brazo3D = { frente: 0.05, abre: 0.08, codo: 0.12 };
export const PIERNA_REPOSO: Pierna3D = { frente: 0, rodilla: 0 };

export type Ropa3D = "traje" | "preso" | "casual" | "taller" | "esmoquin" | "nino" | "epoca" | "armadura" | "silueta";

type Paleta = { torso: string; manga: string; pantalon: string; zapato: string; camisa?: string; corbata?: string };
const ROPAS: Record<Exclude<Ropa3D, "armadura">, Paleta> = {
  traje: { torso: "#1E2A44", manga: "#1E2A44", pantalon: "#1C2640", zapato: "#151515", camisa: "#8FB3E0", corbata: "#22336B" },
  preso: { torso: "#4A72A8", manga: "#4A72A8", pantalon: "#41679A", zapato: "#2A2A2A" },
  casual: { torso: "#3B4A5E", manga: "#3B4A5E", pantalon: "#2F4A6E", zapato: "#3A2C22", camisa: "#E6E1D6" },
  taller: { torso: "#6E7378", manga: "#6E7378", pantalon: "#2F4A6E", zapato: "#2A2420" },
  esmoquin: { torso: "#121318", manga: "#121318", pantalon: "#101116", zapato: "#0A0A0C", camisa: "#F4F4F4", corbata: "#0A0A0A" },
  nino: { torso: "#D9733A", manga: "#D9733A", pantalon: "#3A5A8A", zapato: "#3A2C22" },
  epoca: { torso: "#2B2B30", manga: "#2B2B30", pantalon: "#3A3A40", zapato: "#18181A", camisa: "#EDEDED", corbata: "#111" },
  silueta: { torso: "#14181E", manga: "#14181E", pantalon: "#14181E", zapato: "#14181E" },
};

const PIEL = "#C58A64";
const PIEL_SOMBRA = "#A06A4C";
const PELO = "#2E2019";

/* ---------- materiales de la armadura ---------- */
export const M_ROJO = new THREE.MeshStandardMaterial({ color: "#A0161F", metalness: 0.82, roughness: 0.26 });
export const M_ROJO_OSC = new THREE.MeshStandardMaterial({ color: "#6A0E14", metalness: 0.8, roughness: 0.32 });
export const M_ORO = new THREE.MeshStandardMaterial({ color: "#D7A23E", metalness: 1, roughness: 0.22 });
export const M_ACERO = new THREE.MeshStandardMaterial({ color: "#A9B2BB", metalness: 1, roughness: 0.3 });
export const M_ACERO_OSC = new THREE.MeshStandardMaterial({ color: "#6B747E", metalness: 1, roughness: 0.38 });

const tela = (color: string, rug = 0.85) => <meshStandardMaterial color={color} roughness={rug} metalness={0} />;

/* ---------- cinemática directa (misma geometría que el dibujo) ---------- */
const eul = new THREE.Euler();
const v = new THREE.Vector3();
export const manoLocal = (lado: -1 | 1, b: Brazo3D): V3 => {
  const S = new THREE.Vector3(lado * HOMBRO_X, HOMBRO_Y, 0);
  eul.set(-b.frente, 0, lado * b.abre, "XYZ");
  const q1 = new THREE.Quaternion().setFromEuler(eul);
  const E = S.clone().add(v.set(0, -L_BRAZO, 0).applyQuaternion(q1));
  const q2 = q1.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-b.codo, 0, 0)));
  const H = E.clone().add(new THREE.Vector3(0, -L_ANTEBRAZO, 0).applyQuaternion(q2));
  return [H.x, H.y, H.z];
};

/**
 * Cinemática inversa numérica: busca la postura más natural cuya mano llega a `t`
 * (coordenadas locales del personaje). Si no alcanza, se queda lo más cerca posible.
 */
export const alcanzar = (lado: -1 | 1, t: V3, semilla: Brazo3D = { frente: 0.6, abre: 0.3, codo: 0.8 }): Brazo3D => {
  let b = { ...semilla };
  const err = (x: Brazo3D) => {
    const h = manoLocal(lado, x);
    const d = Math.hypot(h[0] - t[0], h[1] - t[1], h[2] - t[2]);
    // pequeña preferencia por posturas relajadas (codo hacia abajo, poca apertura)
    return d + 0.002 * (Math.abs(x.abre) + Math.abs(x.codo));
  };
  let paso = 0.4;
  let e = err(b);
  for (let it = 0; it < 260 && paso > 0.0005; it++) {
    let mejor = false;
    for (const k of ["frente", "abre", "codo"] as const) {
      for (const s of [1, -1]) {
        const c = { ...b, [k]: b[k] + s * paso };
        c.codo = Math.min(2.7, Math.max(0, c.codo));
        c.abre = Math.min(2.9, Math.max(-0.35, c.abre));
        c.frente = Math.min(3.1, Math.max(-1.2, c.frente));
        const ec = err(c);
        if (ec < e) {
          b = c;
          e = ec;
          mejor = true;
        }
      }
    }
    if (!mejor) paso *= 0.5;
  }
  return b;
};
export const mezclaB = (a: Brazo3D, b: Brazo3D, t: number): Brazo3D => ({
  frente: a.frente + (b.frente - a.frente) * t,
  abre: a.abre + (b.abre - a.abre) * t,
  codo: a.codo + (b.codo - a.codo) * t,
});

/* ---------- piezas ---------- */
const Segmento: React.FC<{ largo: number; r: number; children?: React.ReactNode; mat: React.ReactNode | THREE.Material }> = ({ largo, r, mat }) => (
  <mesh position={[0, -largo / 2, 0]} castShadow receiveShadow material={mat instanceof THREE.Material ? mat : undefined}>
    <capsuleGeometry args={[r, Math.max(0.001, largo - 2 * r * 0.6), 6, 14]} />
    {mat instanceof THREE.Material ? null : mat}
  </mesh>
);

type PropsPersona = {
  pos?: V3;
  rotY?: number;
  escala?: number;
  ropa?: Ropa3D;
  brazoIzq?: Brazo3D;
  brazoDer?: Brazo3D;
  piernaIzq?: Pierna3D;
  piernaDer?: Pierna3D;
  /** ciclo de paso (radianes); si se da, sobreescribe piernas y brazos con un paso natural */
  paso?: number;
  cabeza?: { giro?: number; inclina?: number };
  expresion?: "neutral" | "serio" | "sonrisa" | "triste";
  gafas?: boolean;
  perilla?: boolean;
  bombin?: boolean;
  gorra?: boolean;
  policia?: boolean;
  pelo?: boolean;
  casco?: number; // 0..1 baja el casco
  brillo?: number; // 0..1 luces de la armadura
  repulsorIzq?: number;
  repulsorDer?: number;
  danada?: boolean;
  sentado?: boolean;
  suelo?: boolean; // sentado en el suelo con piernas cruzadas
  nino?: boolean;
  enManoDer?: React.ReactNode; // objeto en la mano (origen = palma)
  enManoIzq?: React.ReactNode;
  mujer?: boolean;
  colorSilueta?: string;
};

export const Persona: React.FC<PropsPersona> = (p) => {
  const f = useCurrentFrame();
  const {
    pos = [0, 0, 0],
    rotY = 0,
    escala = 1,
    ropa = "traje",
    expresion = "neutral",
    gafas = false,
    perilla = true,
    casco = 0,
    brillo = 0,
    repulsorIzq = 0,
    repulsorDer = 0,
  } = p;
  const arm = ropa === "armadura";
  const sil = ropa === "silueta";
  const R = arm ? null : { ...ROPAS[ropa as Exclude<Ropa3D, "armadura">], ...(sil && p.colorSilueta ? { torso: p.colorSilueta, manga: p.colorSilueta, pantalon: p.colorSilueta, zapato: p.colorSilueta } : {}) };
  const respira = Math.sin(f / 18) * 0.004;

  // paso natural: piernas opuestas, brazos opuestos a las piernas, balanceo de cadera
  let bI = p.brazoIzq ?? REPOSO;
  let bD = p.brazoDer ?? REPOSO;
  let pI = p.piernaIzq ?? PIERNA_REPOSO;
  let pD = p.piernaDer ?? PIERNA_REPOSO;
  let bob = 0;
  if (p.paso !== undefined) {
    const s = Math.sin(p.paso);
    pI = { frente: 0.42 * s, rodilla: Math.max(0, -Math.cos(p.paso)) * 0.7 + 0.05 };
    pD = { frente: -0.42 * s, rodilla: Math.max(0, Math.cos(p.paso)) * 0.7 + 0.05 };
    if (!p.brazoIzq) bI = { frente: -0.35 * s, abre: 0.08, codo: 0.25 };
    if (!p.brazoDer) bD = { frente: 0.35 * s, abre: 0.08, codo: 0.25 };
    bob = -Math.abs(Math.cos(p.paso)) * 0.025 + 0.012;
  }
  if (p.sentado) {
    pI = { frente: 1.57, rodilla: 1.57 };
    pD = { frente: 1.57, rodilla: 1.57 };
  }

  const matTorso = arm ? M_ROJO : undefined;
  // sentado: con pos.y = 0 los pies tocan el suelo si el asiento está a ASIENTO_Y
  const yCad = p.sentado ? ASIENTO_Y : p.suelo ? 0.12 : CADERA_Y;

  const pierna = (lado: -1 | 1, pp: Pierna3D) => {
    if (p.suelo) {
      // piernas cruzadas en el suelo: muslos hacia fuera, espinillas cruzadas delante
      return (
        <group position={[lado * 0.1, yCad - CADERA_Y + CADERA_Y, 0]}>
          <group rotation={[-1.45, 0, lado * 0.95]}>
            {arm ? <Segmento largo={L_MUSLO} r={0.08} mat={M_ROJO} /> : <Segmento largo={L_MUSLO} r={0.075} mat={tela(R!.pantalon)} />}
            <group position={[0, -L_MUSLO, 0]} rotation={[0, 0, -lado * 2.35]}>
              <Segmento largo={L_ESPINILLA * 0.95} r={0.065} mat={tela(R!.pantalon)} />
              <mesh position={[0, -L_ESPINILLA * 0.95, 0.02]} castShadow>
                <boxGeometry args={[0.09, 0.07, 0.2]} />
                {tela(R!.zapato, 0.5)}
              </mesh>
            </group>
          </group>
        </group>
      );
    }
    return (
      <group position={[lado * 0.1, yCad + bob, 0]} rotation={[-pp.frente, 0, 0]}>
        {arm ? <Segmento largo={L_MUSLO} r={0.085} mat={M_ROJO} /> : <Segmento largo={L_MUSLO} r={0.078} mat={tela(R!.pantalon)} />}
        {arm ? (
          <mesh position={[0, -L_MUSLO, 0.05]} material={M_ORO} castShadow>
            <sphereGeometry args={[0.07, 16, 12]} />
          </mesh>
        ) : null}
        <group position={[0, -L_MUSLO, 0]} rotation={[pp.rodilla, 0, 0]}>
          {arm ? <Segmento largo={L_ESPINILLA} r={0.075} mat={M_ROJO} /> : <Segmento largo={L_ESPINILLA} r={0.066} mat={tela(R!.pantalon)} />}
          {/* pie: siempre paralelo al suelo (compensa los giros) */}
          <group position={[0, -L_ESPINILLA, 0]} rotation={[pp.frente - pp.rodilla, 0, 0]}>
            <mesh position={[0, -0.02, 0.05]} castShadow receiveShadow material={arm ? M_ROJO_OSC : undefined}>
              <boxGeometry args={[0.1, 0.075, 0.27]} />
              {arm ? null : <meshStandardMaterial color={R!.zapato} roughness={0.45} />}
            </mesh>
          </group>
        </group>
      </group>
    );
  };

  const brazo = (lado: -1 | 1, b: Brazo3D, repulsor: number, enMano?: React.ReactNode) => (
    <group position={[lado * HOMBRO_X, HOMBRO_Y - CADERA_Y + yCad + bob, 0]} rotation={[-b.frente, 0, lado * b.abre]}>
      {arm ? (
        <mesh material={M_ROJO} castShadow position={[lado * 0.02, 0.02, 0]}>
          <sphereGeometry args={[0.078, 18, 14]} />
        </mesh>
      ) : null}
      {arm ? <Segmento largo={L_BRAZO} r={0.066} mat={M_ORO} /> : <Segmento largo={L_BRAZO} r={0.06} mat={tela(R!.manga)} />}
      <group position={[0, -L_BRAZO, 0]} rotation={[-b.codo, 0, 0]}>
        {arm ? <Segmento largo={L_ANTEBRAZO} r={0.062} mat={M_ROJO} /> : <Segmento largo={L_ANTEBRAZO} r={0.052} mat={tela(R!.manga)} />}
        {/* mano */}
        <group position={[0, -L_ANTEBRAZO, 0]}>
          <mesh castShadow position={[0, -0.04, 0]} scale={[0.85, 1.15, 0.6]} material={arm ? M_ROJO_OSC : undefined}>
            <sphereGeometry args={[0.052, 16, 12]} />
            {arm ? null : sil ? <meshStandardMaterial color={R!.torso} roughness={0.9} /> : <meshStandardMaterial color={PIEL} roughness={0.65} />}
          </mesh>
          {repulsor > 0 ? (
            <group position={[0, -0.05, 0.035]}>
              <mesh>
                <circleGeometry args={[0.03, 20]} />
                <meshStandardMaterial color="#DFF6FF" emissive="#9FE6FF" emissiveIntensity={6 * repulsor} />
              </mesh>
              <pointLight color="#8FDcff" intensity={4 * repulsor} distance={3} />
              <mesh>
                <sphereGeometry args={[0.12 * repulsor, 16, 12]} />
                <meshBasicMaterial color="#BFEFFF" transparent opacity={0.35 * repulsor} depthWrite={false} />
              </mesh>
            </group>
          ) : null}
          {enMano ? <group position={[0, -0.06, 0.03]}>{enMano}</group> : null}
        </group>
      </group>
    </group>
  );

  const yT = yCad + bob; // base del torso
  const largoChaqueta = ropa === "traje" || ropa === "esmoquin" || ropa === "epoca" || ropa === "casual" ? 0.14 : 0.05;

  const cabezaY = 1.655 - CADERA_Y + yT;
  const cabeza = (
    <group position={[0, cabezaY, 0.01]} rotation={[p.cabeza?.inclina ?? 0, p.cabeza?.giro ?? 0, 0]}>
      {/* cráneo */}
      <mesh castShadow scale={[0.93, 1.12, 1]}>
        <sphereGeometry args={[0.112, 32, 24]} />
        {sil ? <meshStandardMaterial color={R!.torso} roughness={0.9} /> : <meshStandardMaterial color={PIEL} roughness={0.6} />}
      </mesh>
      {!sil && casco < 1 ? (
        <>
          {/* orejas */}
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.103, -0.005, -0.005]} scale={[0.4, 1, 0.7]}>
              <sphereGeometry args={[0.03, 12, 10]} />
              <meshStandardMaterial color={PIEL_SOMBRA} roughness={0.7} />
            </mesh>
          ))}
          {/* pelo peinado hacia atrás con volumen arriba */}
          {p.pelo !== false ? (
            <>
              <mesh position={[0, 0.04, -0.012]} scale={[0.98, 0.8, 1.05]}>
                <sphereGeometry args={[0.115, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
                <meshStandardMaterial color={PELO} roughness={0.75} />
              </mesh>
              <mesh position={[0, 0.088, 0.03]} scale={[0.85, 0.42, 0.9]}>
                <sphereGeometry args={[0.1, 24, 14]} />
                <meshStandardMaterial color={PELO} roughness={0.75} />
              </mesh>
            </>
          ) : null}
          {/* ojos */}
          {[-1, 1].map((s) => (
            <group key={s} position={[s * 0.038, 0.012, 0.098]}>
              <mesh scale={[1.15, 0.72, 0.45]}>
                <sphereGeometry args={[0.02, 16, 12]} />
                <meshStandardMaterial color="#F3EEE8" roughness={0.3} />
              </mesh>
              <mesh position={[0, 0, 0.008]}>
                <sphereGeometry args={[0.0105, 12, 10]} />
                <meshStandardMaterial color="#2A1A10" roughness={0.15} />
              </mesh>
              {/* ceja */}
              <mesh position={[0, 0.03, 0.002]} rotation={[0, 0, expresion === "triste" ? s * 0.25 : expresion === "serio" ? -s * 0.22 : -s * 0.08]}>
                <boxGeometry args={[0.046, 0.013, 0.014]} />
                <meshStandardMaterial color={PELO} roughness={0.8} />
              </mesh>
            </group>
          ))}
          {/* nariz */}
          <mesh position={[0, -0.018, 0.108]} scale={[0.7, 1.3, 1]}>
            <sphereGeometry args={[0.016, 12, 10]} />
            <meshStandardMaterial color={PIEL_SOMBRA} roughness={0.6} />
          </mesh>
          {/* boca */}
          <mesh position={[0, -0.055, 0.1]} rotation={[0, 0, expresion === "sonrisa" ? Math.PI : 0]}>
            <torusGeometry args={[0.022, 0.0045, 8, 16, expresion === "sonrisa" || expresion === "triste" ? Math.PI : 0.01]} />
            <meshStandardMaterial color="#7A3A30" roughness={0.6} />
          </mesh>
          {expresion !== "sonrisa" && expresion !== "triste" ? (
            <mesh position={[0, -0.055, 0.103]}>
              <boxGeometry args={[0.036, 0.006, 0.006]} />
              <meshStandardMaterial color="#7A3A30" roughness={0.6} />
            </mesh>
          ) : null}
          {/* perilla en forma de ancla y bigote */}
          {perilla && !p.nino ? (
            <group>
              <mesh position={[0, -0.04, 0.104]}>
                <boxGeometry args={[0.05, 0.009, 0.01]} />
                <meshStandardMaterial color={PELO} roughness={0.85} />
              </mesh>
              <mesh position={[0, -0.083, 0.094]} rotation={[0.25, 0, Math.PI]}>
                <torusGeometry args={[0.03, 0.008, 8, 18, Math.PI]} />
                <meshStandardMaterial color={PELO} roughness={0.85} />
              </mesh>
              <mesh position={[0, -0.097, 0.09]} scale={[1, 1.3, 0.8]}>
                <sphereGeometry args={[0.014, 10, 8]} />
                <meshStandardMaterial color={PELO} roughness={0.85} />
              </mesh>
            </group>
          ) : null}
          {gafas ? (
            <group position={[0, 0.012, 0.112]}>
              {[-1, 1].map((s) => (
                <mesh key={s} position={[s * 0.039, 0, 0]}>
                  <boxGeometry args={[0.052, 0.034, 0.006]} />
                  <meshStandardMaterial color="#B0652A" transparent opacity={0.6} roughness={0.1} metalness={0.3} />
                </mesh>
              ))}
              <mesh>
                <boxGeometry args={[0.13, 0.006, 0.006]} />
                <meshStandardMaterial color="#2A2220" metalness={0.6} roughness={0.3} />
              </mesh>
            </group>
          ) : null}
        </>
      ) : null}
      {p.bombin ? (
        <group position={[0, 0.1, -0.005]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.16, 0.16, 0.012, 32]} />
            <meshStandardMaterial color="#141418" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.05, 0]} scale={[1, 0.9, 1]}>
            <sphereGeometry args={[0.105, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#141418" roughness={0.5} />
          </mesh>
        </group>
      ) : null}
      {p.gorra || p.policia ? (
        <group position={[0, 0.07, 0]}>
          <mesh>
            <sphereGeometry args={[0.118, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color={p.policia ? "#141A26" : R!.torso} roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.005, 0.11]} rotation={[0.2, 0, 0]}>
            <boxGeometry args={[0.16, 0.01, 0.09]} />
            <meshStandardMaterial color={p.policia ? "#0E121A" : R!.torso} roughness={0.7} />
          </mesh>
        </group>
      ) : null}
      {/* casco: baja desde arriba y se cierra */}
      {arm && casco > 0 ? (
        <group position={[0, 0.12 * (1 - casco), 0]}>
          <mesh material={M_ROJO} castShadow scale={[1.02, 1.12, 1.06]}>
            <sphereGeometry args={[0.128, 36, 28]} />
          </mesh>
          {/* placa facial dorada */}
          <mesh material={M_ORO} scale={[1.04, 1.14, 1.1]}>
            <sphereGeometry args={[0.129, 36, 28, Math.PI / 2 - 0.8, 1.6, 0.75, 1.55]} />
          </mesh>
          {/* ojos luminosos */}
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.042, 0.018, 0.138]} rotation={[0, s * 0.25, s * -0.12]}>
              <boxGeometry args={[0.046, 0.011, 0.005]} />
              <meshStandardMaterial color="#EFFBFF" emissive="#B8F0FF" emissiveIntensity={0.5 + 5 * brillo} />
            </mesh>
          ))}
          {/* boca y juntas */}
          <mesh position={[0, -0.075, 0.13]}>
            <boxGeometry args={[0.05, 0.004, 0.004]} />
            <meshStandardMaterial color="#5A3A10" />
          </mesh>
        </group>
      ) : null}
      {p.nino ? null : null}
    </group>
  );

  // torso
  const torso = (
    <group position={[0, yT, 0]}>
      {/* cintura/cadera */}
      <mesh position={[0, 0.02, 0]} castShadow receiveShadow material={arm ? M_ROJO_OSC : undefined}>
        <boxGeometry args={[0.32, 0.14, 0.2]} />
        {arm ? null : tela(R!.pantalon)}
      </mesh>
      {/* tronco */}
      <mesh position={[0, 0.27 + respira, 0]} castShadow receiveShadow material={matTorso} scale={[1, 1, 0.62]}>
        <capsuleGeometry args={[0.19, 0.3, 8, 20]} />
        {arm ? null : tela(R!.torso)}
      </mesh>
      {/* faldón de la chaqueta (tapa la cadera) */}
      {!arm && largoChaqueta > 0.1 ? (
        <mesh position={[0, 0.06, 0]} castShadow scale={[1, 1, 0.6]}>
          <cylinderGeometry args={[0.2, 0.215, largoChaqueta + 0.06, 24]} />
          {tela(R!.torso)}
        </mesh>
      ) : null}
      {/* camisa y corbata */}
      {!arm && !sil && R!.camisa ? (
        <mesh position={[0, 0.43, 0.105]} rotation={[0.1, 0, 0]}>
          <coneGeometry args={[0.07, 0.16, 3]} />
          <meshStandardMaterial color={R!.camisa} roughness={0.7} />
        </mesh>
      ) : null}
      {!arm && !sil && R!.corbata ? (
        <mesh position={[0, 0.34, 0.12]}>
          <boxGeometry args={[0.03, 0.18, 0.01]} />
          <meshStandardMaterial color={R!.corbata} roughness={0.6} />
        </mesh>
      ) : null}
      {ropa === "preso" ? (
        <mesh position={[0.08, 0.38, 0.118]}>
          <boxGeometry args={[0.07, 0.04, 0.005]} />
          <meshStandardMaterial color="#EEEAE0" />
        </mesh>
      ) : null}
      {ropa === "nino"
        ? [0.2, 0.3, 0.4].map((y) => (
            <mesh key={y} position={[0, y, 0]} scale={[1, 1, 0.63]}>
              <cylinderGeometry args={[0.193, 0.193, 0.03, 24]} />
              <meshStandardMaterial color="#F0D9A8" roughness={0.85} />
            </mesh>
          ))
        : null}
      {/* armadura: pectorales, abdominales dorados y reactor */}
      {arm ? (
        <group>
          <mesh position={[0, 0.39, 0.055]} material={M_ROJO} scale={[0.95, 0.42, 0.3]}>
            <sphereGeometry args={[0.19, 24, 16]} />
          </mesh>
          {[0.14, 0.21, 0.28].map((y) =>
            [-1, 1].map((s) => (
              <mesh key={`${y}${s}`} position={[s * 0.045, y, 0.105]} material={M_ORO} castShadow>
                <boxGeometry args={[0.075, 0.055, 0.03]} />
              </mesh>
            )),
          )}
          <mesh position={[0, 0.03, 0.1]} material={M_ORO}>
            <boxGeometry args={[0.2, 0.05, 0.03]} />
          </mesh>
          <group position={[0, 0.4, 0.15]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.042, 0.042, 0.02, 32]} />
              <meshStandardMaterial color="#3A3F46" metalness={0.8} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0, 0.012]}>
              <circleGeometry args={[0.03, 32]} />
              <meshStandardMaterial color="#E8FBFF" emissive="#9FE6FF" emissiveIntensity={2 + 4 * brillo} />
            </mesh>
            <pointLight color="#9FE6FF" intensity={0.6 + 1.5 * brillo} distance={1.5} />
          </group>
          {p.danada ? (
            <>
              {[[-0.08, 0.3], [0.1, 0.18], [0.02, 0.45]].map(([x, y], i) => (
                <mesh key={i} position={[x, y, 0.115]} rotation={[0, 0, i]}>
                  <boxGeometry args={[0.06, 0.008, 0.004]} />
                  <meshStandardMaterial color="#2A1A1A" />
                </mesh>
              ))}
            </>
          ) : null}
        </group>
      ) : null}
      {/* cuello */}
      <mesh position={[0, 0.58, 0]} castShadow material={arm ? M_ROJO_OSC : undefined}>
        <cylinderGeometry args={[0.05, 0.055, 0.1, 16]} />
        {arm ? null : sil ? <meshStandardMaterial color={R!.torso} /> : <meshStandardMaterial color={PIEL_SOMBRA} roughness={0.7} />}
      </mesh>

    </group>
  );

  return (
    <group position={pos} rotation={[0, rotY, 0]} scale={escala * (p.nino ? 0.62 : 1)}>
      {p.mujer ? null : (
        <>
          {pierna(-1, pI)}
          {pierna(1, pD)}
        </>
      )}
      {p.mujer ? (
        // piernas bajo la falda larga hasta el suelo
        <group position={[0, 0, 0]}>
          <mesh position={[0, 0.5, 0]} castShadow scale={[1, 1, 0.8]}>
            <cylinderGeometry args={[0.19, 0.33, 1.0, 28]} />
            {tela(R!.torso)}
          </mesh>
        </group>
      ) : null}
      {torso}
      {brazo(-1, bI, repulsorIzq, p.enManoIzq)}
      {brazo(1, bD, repulsorDer, p.enManoDer)}
      <group scale={p.nino ? 1.3 : 1} position={p.nino ? [0, -0.5, 0] : [0, 0, 0]}>
        {cabeza}
      </group>
    </group>
  );
};

/* ============================================================
 * Villano encapuchado con máscara de acero (verde y acero).
 * ============================================================ */
export const Encapuchado3D: React.FC<{ pos?: V3; rotY?: number; ojos?: number; mano?: number; escala?: number }> = ({ pos = [0, 0, 0], rotY = 0, ojos = 1, mano = 0, escala = 1 }) => {
  const f = useCurrentFrame();
  const latido = 0.75 + 0.25 * Math.sin(f / 6);
  const verde = "#2B5A32";
  const verdeOsc = "#1C3D22";
  const brazoDer = { frente: 0.4 + 2.2 * mano, abre: 0.2 + 0.25 * mano, codo: 0.3 + 0.3 * mano };
  const H = manoLocal(1, brazoDer);
  return (
    <group position={pos} rotation={[0, rotY, 0]} scale={escala}>
      {/* capa abierta */}
      <mesh position={[0, 0.78, -0.08]} castShadow>
        <cylinderGeometry args={[0.24, 0.62, 1.56, 32, 1, true, Math.PI * 0.18, Math.PI * 1.64]} />
        <meshStandardMaterial color={verdeOsc} roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
      {/* piernas de acero */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 0.1, 0.45, 0]} material={M_ACERO} castShadow>
            <capsuleGeometry args={[0.075, 0.72, 6, 14]} />
          </mesh>
          <mesh position={[s * 0.1, 0.04, 0.04]} material={M_ACERO_OSC} castShadow>
            <boxGeometry args={[0.12, 0.08, 0.28]} />
          </mesh>
        </group>
      ))}
      {/* túnica verde y cinturón */}
      <mesh position={[0, 1.08, 0]} castShadow scale={[1, 1, 0.62]}>
        <cylinderGeometry args={[0.21, 0.27, 0.72, 28]} />
        <meshStandardMaterial color={verde} roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.95, 0]} scale={[1, 1, 0.64]}>
        <cylinderGeometry args={[0.24, 0.24, 0.06, 28]} />
        <meshStandardMaterial color="#25282C" roughness={0.6} metalness={0.4} />
      </mesh>
      <mesh position={[0, 0.95, 0.155]} rotation={[Math.PI / 2, 0, 0]} material={M_ACERO}>
        <cylinderGeometry args={[0.045, 0.045, 0.02, 24]} />
      </mesh>
      {/* pecho y hombreras de acero */}
      <mesh position={[0, 1.36, 0.02]} material={M_ACERO} scale={[1, 0.7, 0.62]} castShadow>
        <sphereGeometry args={[0.24, 28, 20]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.25, 1.44, 0]} material={M_ACERO} castShadow scale={[1.1, 0.75, 1]}>
          <sphereGeometry args={[0.11, 20, 14]} />
        </mesh>
      ))}
      {/* brazo izquierdo en reposo */}
      <group position={[-HOMBRO_X - 0.03, HOMBRO_Y, 0]} rotation={[-0.1, 0, -0.18]}>
        <mesh position={[0, -0.27, 0]} material={M_ACERO} castShadow>
          <capsuleGeometry args={[0.06, 0.45, 6, 12]} />
        </mesh>
      </group>
      {/* brazo derecho: se levanta y detiene el rayo */}
      <group position={[HOMBRO_X, HOMBRO_Y, 0]} rotation={[-brazoDer.frente, 0, brazoDer.abre]}>
        <Segmento largo={L_BRAZO} r={0.07} mat={<meshStandardMaterial color={verdeOsc} roughness={0.9} />} />
        <group position={[0, -L_BRAZO, 0]} rotation={[-brazoDer.codo, 0, 0]}>
          <Segmento largo={L_ANTEBRAZO} r={0.06} mat={M_ACERO} />
          <mesh position={[0, -L_ANTEBRAZO - 0.03, 0]} material={M_ACERO_OSC} castShadow>
            <sphereGeometry args={[0.06, 16, 12]} />
          </mesh>
        </group>
      </group>
      {mano > 0 ? (
        <group position={[H[0], H[1], H[2]]}>
          <pointLight color="#7CFFB0" intensity={6 * mano} distance={4} />
          <mesh>
            <sphereGeometry args={[0.09 * mano, 16, 12]} />
            <meshStandardMaterial color="#DFFFEA" emissive="#7CFFB0" emissiveIntensity={6} />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.25 * mano, 16, 12]} />
            <meshBasicMaterial color="#7CFFB0" transparent opacity={0.25} depthWrite={false} />
          </mesh>
        </group>
      ) : null}
      {/* capucha */}
      <mesh position={[0, 1.68, -0.02]} castShadow scale={[1, 1.12, 1.05]}>
        <sphereGeometry args={[0.17, 32, 24, Math.PI * 0.85, Math.PI * 1.3]} />
        <meshStandardMaterial color={verde} roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
      {/* máscara de acero con remaches, cejas marcadas y boca en rendija */}
      <group position={[0, 1.66, 0.03]}>
        <mesh material={M_ACERO} scale={[0.9, 1.15, 0.95]}>
          <sphereGeometry args={[0.12, 32, 24, Math.PI / 2 - 1, 2, 0.35, 2.3]} />
        </mesh>
        <mesh position={[0, 0.045, 0.105]} material={M_ACERO_OSC}>
          <boxGeometry args={[0.17, 0.022, 0.02]} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.042, 0.015, 0.11]}>
            <boxGeometry args={[0.05, 0.016, 0.01]} />
            <meshStandardMaterial color="#071008" emissive="#7CFFB0" emissiveIntensity={4 * ojos * latido} />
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
    </group>
  );
};
