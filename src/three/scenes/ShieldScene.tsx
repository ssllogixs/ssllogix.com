"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { motionClock } from "../clock";

export function ShieldScene() {
  const outerRef = useRef<THREE.Mesh>(null);
  const innerRef = useRef<THREE.Mesh>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = motionClock.elapsed;

    if (outerRef.current) {
      outerRef.current.rotation.y += dt * 0.25;
      outerRef.current.rotation.x = motionClock.pointerY * 0.2;
    }
    if (innerRef.current) {
      innerRef.current.rotation.y -= dt * 0.45;
      innerRef.current.rotation.z = Math.sin(t * 0.9) * 0.25;
    }
    if (ringARef.current) {
      ringARef.current.rotation.z += dt * 0.5;
      ringARef.current.rotation.x = 0.9 + Math.sin(t * 0.5) * 0.15;
    }
    if (ringBRef.current) {
      ringBRef.current.rotation.z -= dt * 0.35;
      ringBRef.current.rotation.y = 0.6 + motionClock.pointerX * 0.25;
    }
  });

  return (
    <group position={[2.1, 0.05, -1.5]}>
      {/* Outer faceted security lattice */}
      <mesh ref={outerRef}>
        <dodecahedronGeometry args={[1.65, 1]} />
        <meshStandardMaterial
          color="#00D4FF"
          emissive="#006BFF"
          emissiveIntensity={1.25}
          wireframe
          transparent
          opacity={0.55}
        />
      </mesh>

      {/* Armored inner core */}
      <mesh ref={innerRef}>
        <octahedronGeometry args={[0.92, 0]} />
        <meshStandardMaterial
          color="#0B1A42"
          metalness={0.92}
          roughness={0.14}
          emissive="#0033A8"
          emissiveIntensity={0.6}
        />
      </mesh>

      {/* Cryptographic halo rings */}
      <mesh ref={ringARef}>
        <torusGeometry args={[2.05, 0.024, 16, 80]} />
        <meshStandardMaterial
          color="#00D4FF"
          emissive="#00D4FF"
          emissiveIntensity={2.0}
          toneMapped={false}
        />
      </mesh>
      <mesh ref={ringBRef}>
        <torusGeometry args={[2.38, 0.015, 16, 80]} />
        <meshStandardMaterial
          color="#FFA800"
          emissive="#FF5A00"
          emissiveIntensity={1.6}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}
