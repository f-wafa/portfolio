"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

export type HeroPointer = {
  x: number;
  y: number;
  active: boolean;
};

type HeroSceneProps = {
  active: boolean;
  ink: string;
  accent: string;
  pointer: { readonly current: HeroPointer };
};

function hexagon(radius: number, z: number) {
  return Array.from({ length: 6 }, (_, index) => {
    const angle = (Math.PI / 3) * index + Math.PI / 6;
    return [Math.cos(angle) * radius, Math.sin(angle) * radius, z] as [number, number, number];
  });
}

function Lattice({
  ink,
  accent,
  pointer,
}: {
  ink: string;
  accent: string;
  pointer: { readonly current: HeroPointer };
}) {
  const group = useRef<THREE.Group>(null);
  const orbit = useRef<THREE.Group>(null);

  const { edges, points } = useMemo(() => {
    const positions: number[] = [];
    const outerA = hexagon(2.2, -0.75);
    const outerB = hexagon(2.2, 0.75);
    const innerA = hexagon(1.25, -0.5);
    const innerB = hexagon(1.25, 0.5);

    function edge(a: [number, number, number], b: [number, number, number]) {
      positions.push(...a, ...b);
    }

    for (let index = 0; index < 6; index += 1) {
      const next = (index + 1) % 6;
      edge(outerA[index], outerA[next]);
      edge(outerB[index], outerB[next]);
      edge(innerA[index], innerA[next]);
      edge(innerB[index], innerB[next]);
      edge(outerA[index], outerB[index]);
      edge(innerA[index], innerB[index]);
      edge(outerA[index], innerA[index]);
      edge(outerB[index], innerB[index]);
      edge(innerA[index], [0, 0, -0.5]);
      edge(innerB[index], [0, 0, 0.5]);
    }

    const pointPositions = [...outerA, ...outerB, ...innerA.flat(), ...innerB.flat()];

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));

    const pointGeometry = new THREE.BufferGeometry();
    pointGeometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(pointPositions.flat(), 3),
    );

    return { edges: geometry, points: pointGeometry };
  }, []);

  // A slow orbit and a small pointer lean keep the diagram alive without competing with the headline.
  // The card tracks the pointer across its whole surface, so the lattice leans even over the labels.
  useFrame((_, delta) => {
    const step = Math.min(delta, 0.05);
    const cardPointer = pointer.current;
    const targetX = cardPointer.active ? cardPointer.x : 0;
    const targetY = cardPointer.active ? cardPointer.y : 0;
    if (group.current) {
      group.current.rotation.y += step * 0.08;
      group.current.rotation.x = THREE.MathUtils.lerp(
        group.current.rotation.x,
        targetY * 0.18,
        0.05,
      );
      group.current.rotation.z = THREE.MathUtils.lerp(
        group.current.rotation.z,
        targetX * 0.12,
        0.05,
      );
    }
    if (orbit.current) {
      orbit.current.rotation.z += step * 0.16;
    }
  });

  return (
    <group ref={group} rotation={[0.08, 0.2, 0.04]}>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color={ink} transparent opacity={0.38} />
      </lineSegments>
      <points geometry={points}>
        <pointsMaterial color={ink} size={0.055} transparent opacity={0.65} sizeAttenuation />
      </points>

      <mesh>
        <icosahedronGeometry args={[0.62, 0]} />
        <meshBasicMaterial color={accent} transparent opacity={0.16} />
      </mesh>
      <mesh>
        <icosahedronGeometry args={[0.62, 0]} />
        <meshBasicMaterial color={accent} wireframe transparent opacity={0.6} />
      </mesh>

      <group rotation={[Math.PI / 2.15, 0.35, 0.5]}>
        <mesh>
          <torusGeometry args={[2.55, 0.008, 6, 180]} />
          <meshBasicMaterial color={accent} transparent opacity={0.9} />
        </mesh>
        <group ref={orbit}>
          <mesh position={[2.55, 0, 0]}>
            <sphereGeometry args={[0.05, 16, 16]} />
            <meshBasicMaterial color={accent} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

export default function HeroScene({ active, ink, accent, pointer }: HeroSceneProps) {
  return (
    <Canvas
      camera={{ position: [0, 0, 7.8], fov: 42 }}
      dpr={[1, 1.6]}
      frameloop={active ? "always" : "never"}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      style={{ width: "100%", height: "100%" }}
    >
      <Lattice ink={ink} accent={accent} pointer={pointer} />
    </Canvas>
  );
}
