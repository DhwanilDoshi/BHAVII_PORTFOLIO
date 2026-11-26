"use client";

import { Component, Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, useAnimations, useGLTF } from "@react-three/drei";
import StandInFigure, { type FigureRig } from "./StandInFigure";
import { director, type Pose } from "./director";
import { figure as figureConfig } from "@/content/site";

const FOV = 30;
const CAM_Z = 6;
const FIGURE_HEIGHT = 1.75; // plinth to top of head
const damp = THREE.MathUtils.damp;

function glowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(128, 128, 60, 128, 128, 128);
  grd.addColorStop(0, "rgba(235,117,10,0)");
  grd.addColorStop(0.62, "rgba(235,117,10,0.55)");
  grd.addColorStop(0.72, "rgba(255,170,90,0.35)");
  grd.addColorStop(1, "rgba(235,117,10,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function Halo({ glow }: { glow: React.RefObject<number> }) {
  const ringMat = useRef<THREE.MeshBasicMaterial>(null);
  const glowMat = useRef<THREE.MeshBasicMaterial>(null);
  const tex = useMemo(() => glowTexture(), []);
  useFrame(() => {
    const k = glow.current ?? 0;
    if (ringMat.current) ringMat.current.opacity = 0.35 + 0.65 * k;
    if (glowMat.current) glowMat.current.opacity = 0.15 + 0.85 * k * (0.5 + director.dark * 0.5);
  });
  return (
    <group position={[0, 1.18, -0.32]}>
      <mesh>
        <torusGeometry args={[0.78, 0.011, 16, 160]} />
        <meshBasicMaterial ref={ringMat} color="#ff8a1f" transparent toneMapped={false} />
      </mesh>
      <mesh scale={2.3}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial ref={glowMat} map={tex} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
    </group>
  );
}

/**
 * The real Blender-built figure (GLB with Draco mesh compression, rigged, with "idle", "hip" and "wave" clips).
 * Idle loops; hip and wave are blended in by the pose weights; the head bone follows the cursor.
 */
function RealModel({ url, pose }: { url: string; pose: React.RefObject<Pose> }) {
  const root = useRef<THREE.Group>(null);
  const { scene, animations } = useGLTF(url, "/draco/");
  const { actions } = useAnimations(animations, root);
  const head = useMemo(() => scene.getObjectByName("head") ?? null, [scene]);
  const headRest = useMemo(() => head?.quaternion.clone() ?? null, [head]);
  const offset = useMemo(() => new THREE.Quaternion(), []);
  const euler = useMemo(() => new THREE.Euler(), []);
  const look = useRef({ y: 0, x: 0 });

  useEffect(() => {
    scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        m.frustumCulled = false; // skinned bounds can be stale after posing
        const mat = m.material as THREE.MeshStandardMaterial;
        if (mat && "envMapIntensity" in mat) mat.envMapIntensity = 0.9;
      }
    });
    actions.idle?.reset().setLoop(THREE.LoopRepeat, Infinity).play();
    // hip: hold the final frame and blend it in by weight
    const hip = actions.hip;
    if (hip) {
      // three.js AnimationActions are mutable objects by design; configuring them here is intended
      Object.assign(hip.setLoop(THREE.LoopOnce, 1).play(), { clampWhenFinished: true, paused: true });
      hip.time = hip.getClip().duration; // eslint-disable-line react-hooks/immutability
      hip.setEffectiveWeight(0);
    }
    actions.wave?.setLoop(THREE.LoopRepeat, Infinity).play().setEffectiveWeight(0);
  }, [actions, scene]);

  useFrame((_, dt) => {
    const p = pose.current;
    if (!p) return;
    actions.hip?.setEffectiveWeight(p.hip);
    actions.wave?.setEffectiveWeight(p.wave);
    if (head && headRest) {
      // her head and hair are one surface, so keep the turn gentle (±0.38 rad)
      const turn = THREE.MathUtils.clamp(p.head * 0.6 + director.pointer.x * 0.28, -0.38, 0.38);
      look.current.y = damp(look.current.y, turn, 4, dt);
      look.current.x = damp(look.current.x, -director.pointer.y * 0.1, 4, dt);
      offset.setFromEuler(euler.set(look.current.x, look.current.y, 0));
      head.quaternion.copy(headRest).multiply(offset);
    }
  });

  return (
    <group ref={root}>
      <primitive object={scene} />
    </group>
  );
}

/** If the model file is missing or fails to decode, fall back to the stand-in instead of a blank canvas. */
class ModelBoundary extends Component<{ fallback: React.ReactNode; children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(err: unknown) {
    console.warn("[figure] model failed to load, using stand-in", err);
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function Figure() {
  const group = useRef<THREE.Group>(null);
  const rig = useRef<FigureRig>(null);
  const cur = useRef<Pose>({ ...director.target });
  const glow = useRef(0);
  const { viewport, camera } = useThree();

  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    const tgt = director.target;
    const c = cur.current;
    const k = director.mobile ? 3.2 : 2.6;
    (Object.keys(c) as (keyof Pose)[]).forEach((key) => {
      c[key] = damp(c[key], tgt[key], k, dt);
    });
    glow.current = c.ring;

    // Frame the figure: zoom > 0 pushes in on the upper body, < 0 shrinks her.
    const vp = viewport.getCurrentViewport(camera, [0, 0, 0]);
    const s0 = (0.8 * vp.height) / FIGURE_HEIGHT;
    const s = c.zoom >= 0 ? s0 * (1 + 0.9 * c.zoom) : s0 * (1 + 0.55 * c.zoom);
    const focus = 0.88 + Math.max(0, c.zoom) * 0.37;
    g.scale.setScalar(s);
    g.position.x = c.x * vp.width;
    g.position.y = -s * focus + c.y * vp.height - (1 - c.show) * vp.height * 1.1;

    // Gentle idle sway + pointer parallax
    g.rotation.y = c.yaw + Math.sin(t * 0.4) * 0.03 + director.pointer.x * 0.12;

    const r = rig.current;
    if (!r) return;
    if (r.torso) r.torso.scale.y = 1 + Math.sin(t * 1.7) * 0.006;
    if (r.head) {
      r.head.rotation.y = damp(r.head.rotation.y, c.head + director.pointer.x * 0.45, 4, dt);
      r.head.rotation.x = damp(r.head.rotation.x, -director.pointer.y * 0.18, 4, dt);
      r.head.rotation.z = Math.sin(t * 0.9) * 0.02;
    }
    // Left hand on hip
    if (r.shoulderL && r.elbowL) {
      r.shoulderL.rotation.z = 0.12 + c.hip * 0.62;
      r.shoulderL.rotation.x = -c.hip * 0.25;
      r.elbowL.rotation.z = -c.hip * 1.95;
    }
    // Right arm wave
    if (r.shoulderR && r.elbowR) {
      r.shoulderR.rotation.z = -0.12 - c.wave * 2.55;
      r.shoulderR.rotation.x = -c.wave * 0.2;
      r.elbowR.rotation.z = c.wave * (0.55 + Math.sin(t * 7) * 0.4);
    }
  });

  return (
    <group ref={group}>
      <Halo glow={glow} />
      {figureConfig.modelUrl ? (
        <ModelBoundary fallback={<StandInFigure ref={rig} />}>
          <RealModel url={figureConfig.modelUrl} pose={cur} />
        </ModelBoundary>
      ) : (
        <StandInFigure ref={rig} />
      )}
    </group>
  );
}

function Lights() {
  const hemi = useRef<THREE.HemisphereLight>(null);
  const key = useRef<THREE.DirectionalLight>(null);
  const rim = useRef<THREE.PointLight>(null);
  useFrame((_, dt) => {
    const d = director.dark;
    if (hemi.current) hemi.current.intensity = damp(hemi.current.intensity, 1.1 - d * 0.75, 3, dt);
    if (key.current) key.current.intensity = damp(key.current.intensity, 2.4 - d * 1.1, 3, dt);
    if (rim.current) rim.current.intensity = damp(rim.current.intensity, 4 + d * 22, 3, dt);
  });
  return (
    <>
      <hemisphereLight ref={hemi} args={["#fff6e0", "#3a2a1c", 1.1]} />
      <directionalLight ref={key} position={[-3, 4, 5]} intensity={2.4} color="#fff3e2" />
      <pointLight ref={rim} position={[1.6, 2.6, -2]} intensity={4} distance={12} color="#ff8a1f" />
      <Environment resolution={128}>
        <Lightformer intensity={1.6} position={[0, 4, 3]} scale={[6, 2, 1]} color="#fff4e3" />
        <Lightformer intensity={0.8} position={[-4, 1, 1]} rotation-y={Math.PI / 2} scale={[4, 3, 1]} color="#ffe2c4" />
        <Lightformer intensity={1.2} position={[4, 1, -2]} rotation-y={-Math.PI / 2} scale={[3, 3, 1]} color="#ff9a3c" />
      </Environment>
    </>
  );
}

function Pointer() {
  useFrame(({ pointer }) => {
    director.pointer.x = pointer.x;
    director.pointer.y = pointer.y;
  });
  return null;
}

function Ready({ onReady }: { onReady?: () => void }) {
  useEffect(() => {
    onReady?.();
  }, [onReady]);
  return null;
}

export default function Scene({ onReady }: { onReady?: () => void }) {
  return (
    <Canvas
      camera={{ fov: FOV, position: [0, 0, CAM_Z], near: 0.1, far: 50 }}
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      eventSource={typeof document !== "undefined" ? document.body : undefined}
      eventPrefix="client"
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
      }}
    >
      <Lights />
      <Pointer />
      <Suspense fallback={null}>
        <Figure />
        {/* renders only once the figure (and its model file) has finished loading */}
        <Ready onReady={onReady} />
      </Suspense>
    </Canvas>
  );
}
