"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { motionClock } from "../clock";

export function GrowthScene() {
  const rootRef = useRef<THREE.Group>(null);
  const barsRef = useRef<Array<THREE.Mesh | null>>([]);

  const bars = useMemo(
    () => [
      { x: -1.4, h: 0.9, color: "#0033A8", emissive: "#006BFF" },
      { x: -0.7, h: 1.45, color: "#006BFF", emissive: "#006BFF" },
      { x: 0.0, h: 2.05, color: "#00D4FF", emissive: "#00D4FF" },
      { x: 0.7, h: 2.65, color: "#FF5A00", emissive: "#FF5A00" },
      { x: 1.4, h: 3.3, color: "#FFA800", emissive: "#FF5A00" },
    ],
    []
  );

  const curveGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.7, -0.7, 0.4),
      new THREE.Vector3(-0.7, 0.1, 0.55),
      new THREE.Vector3(0.2, 0.85, 0.4),
      new THREE.Vector3(1.1, 1.85, 0.25),
      new THREE.Vector3(1.85, 2.55, 0.0),
    ]);
    return new THREE.TubeGeometry(curve, 64, 0.045, 12, false);
  }, []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = motionClock.elapsed;
    if (rootRef.current) {
      rootRef.current.rotation.y = -0.35 + motionClock.pointerX * 0.25 + Math.sin(t * 0.4) * 0.12;
      rootRef.current.rotation.x = 0.12 + motionClock.pointerY * 0.12;
      rootRef.current.position.y = -0.6 - motionClock.scrollProgress * 0.8 + Math.sin(t * 0.8) * 0.1;
    }
    barsRef.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const targetScale = 1 + Math.sin(t * 1.6 + idx * 0.55) * 0.08;
      mesh.scale.y = THREE.MathUtils.lerp(mesh.scale.y, targetScale, dt * 4);
    });
  });

  return (
    <group ref={rootRef} position={[2.1, -0.6, -1.6]}>
      {/* Architectural crystal columns */}
      {bars.map((b, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            barsRef.current[idx] = el;
          }}
          position={[b.x, b.h / 2 - 1.1, 0]}
        >
          <boxGeometry args={[0.42, b.h, 0.42]} />
          <meshStandardMaterial
            color={b.color}
            emissive={b.emissive}
            emissiveIntensity={idx >= 3 ? 1.5 : 0.9}
            metalness={0.75}
            roughness={0.18}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* Ascending luxury trajectory ribbon */}
      <mesh geometry={curveGeo}>
        <meshStandardMaterial
          color="#FFA800"
          emissive="#FF5A00"
          emissiveIntensity={2.2}
          toneMapped={false}
        />
      </mesh>

      {/* Base grid plane ring */}
      <mesh position={[0, -1.15, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.95, 2.02, 64]} />
        <meshBasicMaterial color="#00D4FF" transparent opacity={0.45} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}
