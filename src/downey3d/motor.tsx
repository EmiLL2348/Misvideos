import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { continueRender, delayRender, useCurrentFrame, useVideoConfig } from "remotion";

/* ============================================================
 * Motor 3D común: lienzo con tono cinematográfico, reflejos
 * (entorno de estudio procedural, sin archivos externos),
 * niebla y cámara animable. Unidades: metros; el suelo es y = 0.
 * ============================================================ */

export type V3 = [number, number, number];

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const lerp3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const suave = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
/** Progreso 0..1 suavizado entre el fotograma `desde` y `desde + dur`. */
export const p3 = (f: number, desde: number, dur: number) => suave((f - desde) / Math.max(1, dur));
export const azar = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Entorno para reflejos de metal (estudio procedural). */
const Entorno: React.FC<{ intensidad: number }> = ({ intensidad }) => {
  const { gl, scene, invalidate } = useThree();
  useLayoutEffect(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = intensidad;
    invalidate();
    return () => {
      env.dispose();
      pm.dispose();
    };
  }, [gl, scene, intensidad, invalidate]);
  return null;
};

/** Cámara: posición y punto de mira (se recalcula en cada fotograma). */
export const Camara: React.FC<{ pos: V3; mira: V3; fov?: number }> = ({ pos, mira, fov = 35 }) => {
  const { camera } = useThree();
  useLayoutEffect(() => {
    const c = camera as THREE.PerspectiveCamera;
    c.position.set(...pos);
    c.fov = fov;
    c.near = 0.05;
    c.far = 400;
    c.lookAt(...mira);
    c.updateProjectionMatrix();
  });
  return null;
};

export const Lienzo3D: React.FC<{
  children: React.ReactNode;
  fondo?: string;
  niebla?: [string, number, number];
  exposicion?: number;
  entorno?: number;
}> = ({ children, fondo = "#101418", niebla, exposicion = 1.05, entorno = 0.9 }) => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas
      width={width}
      height={height}
      shadows
      camera={{ fov: 35, position: [0, 1.6, 6] }}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: exposicion, preserveDrawingBuffer: true }}
      style={{ background: fondo }}
    >
      <color attach="background" args={[fondo]} />
      {niebla ? <fog attach="fog" args={niebla} /> : null}
      <Entorno intensidad={entorno} />
      {children}
    </ThreeCanvas>
  );
};

/** Luz principal con sombras suaves + relleno de cielo/suelo. */
export const Luces: React.FC<{
  sol?: V3;
  color?: string;
  intensidad?: number;
  cielo?: string;
  suelo?: string;
  relleno?: number;
  area?: number;
}> = ({ sol = [4, 8, 5], color = "#FFF4E2", intensidad = 2.4, cielo = "#BFD4FF", suelo = "#3A3026", relleno = 0.7, area = 8 }) => (
  <>
    <hemisphereLight args={[cielo, suelo, relleno]} />
    <directionalLight
      position={sol}
      intensity={intensidad}
      color={color}
      castShadow
      shadow-mapSize={[2048, 2048]}
      shadow-bias={-0.0004}
      shadow-normalBias={0.02}
      shadow-camera-left={-area}
      shadow-camera-right={area}
      shadow-camera-top={area}
      shadow-camera-bottom={-area}
      shadow-camera-near={0.5}
      shadow-camera-far={60}
    />
  </>
);

/** Suelo que recibe sombras. */
export const Suelo: React.FC<{ color?: string; tam?: number; rugosidad?: number; metal?: number; y?: number }> = ({ color = "#5A5E66", tam = 200, rugosidad = 0.9, metal = 0, y = 0 }) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]} receiveShadow>
    <planeGeometry args={[tam, tam]} />
    <meshStandardMaterial color={color} roughness={rugosidad} metalness={metal} />
  </mesh>
);

/** Caja simple con sombras. */
export const Caja: React.FC<{ pos: V3; tam: V3; color: string; rot?: V3; rug?: number; metal?: number; emisivo?: string; intEmisivo?: number }> = ({ pos, tam, color, rot = [0, 0, 0], rug = 0.7, metal = 0, emisivo, intEmisivo = 1 }) => (
  <mesh position={pos} rotation={rot} castShadow receiveShadow>
    <boxGeometry args={tam} />
    <meshStandardMaterial color={color} roughness={rug} metalness={metal} emissive={emisivo ?? "#000000"} emissiveIntensity={emisivo ? intEmisivo : 0} />
  </mesh>
);

/** Textura de texto/dibujo generada en un canvas (carteles, periódicos, rótulos). */
export const useTexturaCanvas = (ancho: number, alto: number, dibujar: (c: CanvasRenderingContext2D) => void, deps: unknown[]) => {
  // redibuja cuando las fuentes web ya están cargadas (si no, el texto saldría con otra fuente)
  const [listo, setListo] = useState(false);
  useEffect(() => {
    if (listo) return;
    const h = delayRender("fuentes para texturas");
    document.fonts.ready.then(() => {
      setListo(true);
      continueRender(h);
    });
  }, [listo]);
  return useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = ancho;
    cv.height = alto;
    const ctx = cv.getContext("2d")!;
    dibujar(ctx);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, listo]);
};

/** Textura de bocanada suave (humo, fuego, resplandor) para sprites. */
export const useTexturaBocanada = () =>
  useTexturaCanvas(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.45, "rgba(255,255,255,0.75)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  }, []);

/** Fotograma actual (atajo). */
export const useF = () => useCurrentFrame();
