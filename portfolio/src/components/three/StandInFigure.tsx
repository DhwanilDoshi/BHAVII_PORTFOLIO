"use client";

import { forwardRef, useImperativeHandle, useRef } from "react";
import * as THREE from "three";
import { RoundedBox } from "@react-three/drei";

// A stylised stand-in for Bhavi, built from primitives so the scroll choreography can be built and reviewed
// before the real Blender model exists. Proportions roughly match a 1.65m figure on a plinth (units = metres).

export type FigureRig = {
  head: THREE.Group | null;
  torso: THREE.Group | null;
  shoulderL: THREE.Group | null;
  elbowL: THREE.Group | null;
  shoulderR: THREE.Group | null;
  elbowR: THREE.Group | null;
};

const SKIN = "#b97a57";
const TOP = "#141212";
const DENIM = "#24345e";
const HAIR = "#17100c";
const SHOE = "#f1eee6";

const lathe = (pts: [number, number][]) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 48);

const topGeo = lathe([
  [0.125, 1.04],
  [0.122, 1.12],
  [0.135, 1.22],
  [0.148, 1.29],
  [0.146, 1.335],
]);
const chestGeo = lathe([
  [0.146, 1.333],
  [0.152, 1.37],
  [0.14, 1.41],
  [0.1, 1.45],
  [0.05, 1.47],
  [0.001, 1.475],
]);
const waistGeo = lathe([
  [0.165, 0.9],
  [0.158, 0.98],
  [0.138, 1.05],
]);

function Arm({ side, shoulderRef, elbowRef }: { side: 1 | -1; shoulderRef: React.Ref<THREE.Group>; elbowRef: React.Ref<THREE.Group> }) {
  return (
    <group ref={shoulderRef} position={[0.19 * side, 1.385, 0]} rotation={[0, 0, 0.12 * side]}>
      <mesh position={[0, -0.13, 0]} castShadow>
        <capsuleGeometry args={[0.036, 0.2, 8, 16]} />
        <meshStandardMaterial color={SKIN} roughness={0.55} />
      </mesh>
      <group ref={elbowRef} position={[0, -0.27, 0]}>
        <mesh position={[0, -0.12, 0]} castShadow>
          <capsuleGeometry args={[0.031, 0.19, 8, 16]} />
          <meshStandardMaterial color={SKIN} roughness={0.55} />
        </mesh>
        <mesh position={[0, -0.26, 0.005]} scale={[0.8, 1.15, 0.55]}>
          <sphereGeometry args={[0.045, 20, 16]} />
          <meshStandardMaterial color={SKIN} roughness={0.55} />
        </mesh>
        {side === 1 && (
          <mesh position={[0, -0.205, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.034, 0.006, 8, 24]} />
            <meshStandardMaterial color="#d8d4cc" metalness={0.9} roughness={0.25} />
          </mesh>
        )}
      </group>
    </group>
  );
}

const StandInFigure = forwardRef<FigureRig>(function StandInFigure(_, ref) {
  const head = useRef<THREE.Group>(null);
  const torso = useRef<THREE.Group>(null);
  const shoulderL = useRef<THREE.Group>(null);
  const elbowL = useRef<THREE.Group>(null);
  const shoulderR = useRef<THREE.Group>(null);
  const elbowR = useRef<THREE.Group>(null);

  useImperativeHandle(ref, () => ({
    head: head.current,
    torso: torso.current,
    shoulderL: shoulderL.current,
    elbowL: elbowL.current,
    shoulderR: shoulderR.current,
    elbowR: elbowR.current,
  }));

  return (
    <group>
      {/* plinth */}
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <cylinderGeometry args={[0.42, 0.45, 0.08, 64]} />
        <meshStandardMaterial color="#121010" metalness={0.35} roughness={0.25} />
      </mesh>

      {/* shoes */}
      {[1, -1].map((s) => (
        <RoundedBox key={s} args={[0.095, 0.07, 0.24]} radius={0.03} position={[0.095 * s, 0.115, 0.04]}>
          <meshStandardMaterial color={SHOE} roughness={0.6} />
        </RoundedBox>
      ))}

      {/* wide-leg jeans */}
      {[1, -1].map((s) => (
        <mesh key={s} position={[0.093 * s, 0.55, 0]} castShadow>
          <cylinderGeometry args={[0.088, 0.112, 0.8, 32]} />
          <meshStandardMaterial color={DENIM} roughness={0.85} />
        </mesh>
      ))}
      <mesh geometry={waistGeo} scale={[1, 1, 0.74]}>
        <meshStandardMaterial color={DENIM} roughness={0.85} side={THREE.DoubleSide} />
      </mesh>

      <group ref={torso}>
        {/* strapless top */}
        <mesh geometry={topGeo} scale={[1, 1, 0.72]} castShadow>
          <meshStandardMaterial color={TOP} roughness={0.7} side={THREE.DoubleSide} />
        </mesh>
        {/* chest + shoulders */}
        <mesh geometry={chestGeo} scale={[1.22, 1, 0.7]}>
          <meshStandardMaterial color={SKIN} roughness={0.55} />
        </mesh>
        <mesh position={[0, 1.39, -0.005]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.8]}>
          <capsuleGeometry args={[0.05, 0.3, 8, 16]} />
          <meshStandardMaterial color={SKIN} roughness={0.55} />
        </mesh>
        {/* necklace */}
        <mesh position={[0, 1.425, 0.035]} rotation={[1.25, 0, 0]}>
          <torusGeometry args={[0.065, 0.0025, 6, 48]} />
          <meshStandardMaterial color="#e6d7b0" metalness={1} roughness={0.2} />
        </mesh>
        <mesh position={[0, 1.37, 0.098]}>
          <octahedronGeometry args={[0.008]} />
          <meshStandardMaterial color="#f3ead2" metalness={1} roughness={0.15} />
        </mesh>
        {/* neck */}
        <mesh position={[0, 1.495, 0]}>
          <cylinderGeometry args={[0.042, 0.047, 0.1, 24]} />
          <meshStandardMaterial color={SKIN} roughness={0.55} />
        </mesh>

        {/* long hair falling down the back */}
        <mesh position={[0, 1.41, -0.075]} scale={[1, 1, 0.42]}>
          <capsuleGeometry args={[0.105, 0.26, 8, 24]} />
          <meshStandardMaterial color={HAIR} roughness={0.45} />
        </mesh>

        <group ref={head} position={[0, 1.54, 0]}>
          <mesh position={[0, 0.07, 0.005]} scale={[0.9, 1.12, 1]} castShadow>
            <sphereGeometry args={[0.1, 40, 32]} />
            <meshStandardMaterial color={SKIN} roughness={0.5} />
          </mesh>
          {/* hair cap + side strands framing the face */}
          <mesh position={[0, 0.095, -0.012]} scale={[0.98, 1.1, 1.06]}>
            <sphereGeometry args={[0.104, 40, 32, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
            <meshStandardMaterial color={HAIR} roughness={0.45} side={THREE.DoubleSide} />
          </mesh>
          {[1, -1].map((s) => (
            <mesh key={s} position={[0.083 * s, -0.02, 0.012]} rotation={[0.05, 0, 0.08 * s]} scale={[0.55, 1, 0.8]}>
              <capsuleGeometry args={[0.04, 0.2, 8, 16]} />
              <meshStandardMaterial color={HAIR} roughness={0.45} />
            </mesh>
          ))}
        </group>
      </group>

      <Arm side={1} shoulderRef={shoulderL} elbowRef={elbowL} />
      <Arm side={-1} shoulderRef={shoulderR} elbowRef={elbowR} />
    </group>
  );
});

export default StandInFigure;
