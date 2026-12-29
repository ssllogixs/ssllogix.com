"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { motionClock } from "../clock";

export function PrismScene() {
  const monolithRef = useRef<THREE.Mesh>(null);
  const shardsRef = useRef<THREE.Group>(null);

  const shards = useMemo(
    () =>
      Array.from({ length: 8 }, (_, i) => {
        const angle = (i / 8) * Math.PI * 2;
        return {
          x: Math.cos(angle) * 2.0,
          y: Math.sin(angle * 2) * 0.75,
          z: Math.sin(angle) * 1.4,
          accent: i % 2 === 0,
        };
      }),
    []
  );

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = motionClock.elapsed;

    if (monolithRef.current) {
      monolithRef.current.rotation.y += dt * 0.32;
      monolithRef.current.rotation.x = 0.25 + motionClock.pointerY * 0.2;
      monolithRef.current.rotation.z = motionClock.pointerX * 0.16;
      monolithRef.current.position.y = Math.sin(t * 1.0) * 0.22 - motionClock.scrollProgress * 0.8;
    }
    if (shardsRef.current) {
      shardsRef.current.rotation.y -= dt * 0.2;
      shardsRef.current.rotation.z = Math.sin(t * 0.4) * 0.12;
    }
  });

  return (
    <group position={[2.1, 0, -1.5]}>
      {/* Central luxury refractive prism */}
      <mesh ref={monolithRef}>
        <cylinderGeometry args={[0.95, 0.95, 2.5, 3]} />
        <meshPhysicalMaterial
          color="#006BFF"
          emissive="#0033A8"
          emissiveIntensity={0.45}
          metalness={0.2}
          roughness={0.08}
          transmission={0.62}
          thickness={1.4}
          ior={1.6}
          clearcoat={1}
        />
      </mesh>

      {/* Orbiting prism shards */}
      <group ref={shardsRef}>
        {shards.map((s, idx) => (
          <mesh key={idx} position={[s.x, s.y, s.z]} rotation={[idx, idx * 0.7, 0]}>
            <tetrahedronGeometry args={[0.22, 0]} />
            <meshStandardMaterial
              color={s.accent ? "#00D4FF" : "#FFA800"}
              emissive={s.accent ? "#00D4FF" : "#FF5A00"}
              emissiveIntensity={1.9}
              metalness={0.6}
              roughness={0.2}
              toneMapped={false}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}
